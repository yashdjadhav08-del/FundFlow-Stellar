#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, contracterror, Address, Env, String, Vec, symbol_short, Symbol, token::TokenClient
};

#[cfg(test)]
mod test;

// Campaign Structure
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Campaign {
    pub id: u64,
    pub creator: Address,
    pub title: String,
    pub description: String,
    pub category: String,
    pub image_url: String,
    pub goal: i128,
    pub deadline: u64,
    pub raised: i128,
    pub claimed: bool,
}

// Storage Keys
#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    TokenAddress,
    CampaignsCount,
    Campaign(u64),
    DonorDonation(u64, Address),
}

// Contract Errors
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    NotInitialized = 1,
    AlreadyInitialized = 2,
    InvalidGoal = 3,
    InvalidDuration = 4,
    CampaignNotFound = 5,
    CampaignExpired = 6,
    CampaignNotExpired = 7,
    GoalNotMet = 8,
    AlreadyClaimed = 9,
    Unauthorized = 10,
    NoDonationFound = 11,
    InvalidAmount = 12,
}

#[contract]
pub struct FundFlow;

#[contractimpl]
impl FundFlow {
    // Initialize the contract with admin and the native/funding token address
    pub fn initialize(env: Env, admin: Address, token_address: Address) -> Result<(), Error> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(Error::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::TokenAddress, &token_address);
        env.storage().instance().set(&DataKey::CampaignsCount, &0u64);

        // Extend contract instance TTL to prevent archival
        env.storage().instance().extend_ttl(10000, 100000);

        Ok(())
    }

    // Get the token address being used
    pub fn get_token_address(env: Env) -> Result<Address, Error> {
        Self::check_initialized(&env)?;
        Ok(env.storage().instance().get(&DataKey::TokenAddress).unwrap())
    }

    // Create a new campaign
    pub fn create_campaign(
        env: Env,
        creator: Address,
        title: String,
        description: String,
        category: String,
        image_url: String,
        goal: i128,
        duration_seconds: u64,
    ) -> Result<u64, Error> {
        Self::check_initialized(&env)?;
        creator.require_auth();

        if goal <= 0 {
            return Err(Error::InvalidGoal);
        }
        if duration_seconds <= 0 {
            return Err(Error::InvalidDuration);
        }

        let mut count: u64 = env.storage().instance().get(&DataKey::CampaignsCount).unwrap_or(0);
        count += 1;

        let deadline = env.ledger().timestamp() + duration_seconds;

        let campaign = Campaign {
            id: count,
            creator: creator.clone(),
            title,
            description,
            category,
            image_url,
            goal,
            deadline,
            raised: 0,
            claimed: false,
        };

        // Write campaign and update count
        let campaign_key = DataKey::Campaign(count);
        env.storage().persistent().set(&campaign_key, &campaign);
        env.storage().instance().set(&DataKey::CampaignsCount, &count);

        // Extend persistent storage TTL
        env.storage().persistent().extend_ttl(&campaign_key, 10000, 100000);
        env.storage().instance().extend_ttl(10000, 100000);

        // Emit CampaignCreated event
        env.events().publish(
            (symbol_short!("created"), count, creator),
            (goal, deadline),
        );

        Ok(count)
    }

    // Fetch a single campaign by ID
    pub fn get_campaign(env: Env, id: u64) -> Result<Campaign, Error> {
        Self::check_initialized(&env)?;
        let key = DataKey::Campaign(id);
        if !env.storage().persistent().has(&key) {
            return Err(Error::CampaignNotFound);
        }

        // Extend TTL on read
        env.storage().persistent().extend_ttl(&key, 10000, 100000);

        Ok(env.storage().persistent().get(&key).unwrap())
    }

    // Fetch all campaigns in the contract
    pub fn get_all_campaigns(env: Env) -> Result<Vec<Campaign>, Error> {
        Self::check_initialized(&env)?;
        let count: u64 = env.storage().instance().get(&DataKey::CampaignsCount).unwrap_or(0);
        let mut list = Vec::new(&env);

        for i in 1..=count {
            let key = DataKey::Campaign(i);
            if env.storage().persistent().has(&key) {
                let camp: Campaign = env.storage().persistent().get(&key).unwrap();
                list.push_back(camp);
            }
        }
        Ok(list)
    }

    // Donate to an active campaign
    pub fn donate(env: Env, donor: Address, id: u64, amount: i128) -> Result<(), Error> {
        Self::check_initialized(&env)?;
        donor.require_auth();

        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        let key = DataKey::Campaign(id);
        if !env.storage().persistent().has(&key) {
            return Err(Error::CampaignNotFound);
        }

        let mut campaign: Campaign = env.storage().persistent().get(&key).unwrap();
        let now = env.ledger().timestamp();

        if now >= campaign.deadline {
            return Err(Error::CampaignExpired);
        }

        // Transfer funds from donor to the contract
        let token_address: Address = env.storage().instance().get(&DataKey::TokenAddress).unwrap();
        let token_client = TokenClient::new(&env, &token_address);
        token_client.transfer(&donor, &env.current_contract_address(), &amount);

        // Update campaign raised amount
        campaign.raised += amount;
        env.storage().persistent().set(&key, &campaign);
        env.storage().persistent().extend_ttl(&key, 10000, 100000);

        // Update donor donation tracking
        let donation_key = DataKey::DonorDonation(id, donor.clone());
        let current_donation: i128 = env.storage().persistent().get(&donation_key).unwrap_or(0);
        env.storage().persistent().set(&donation_key, &(current_donation + amount));
        env.storage().persistent().extend_ttl(&donation_key, 10000, 100000);

        // Emit DonationReceived event
        env.events().publish(
            (symbol_short!("donate"), id, donor),
            amount,
        );

        Ok(())
    }

    // Retrieve the amount donated by a specific address to a campaign
    pub fn get_donation(env: Env, id: u64, donor: Address) -> Result<i128, Error> {
        Self::check_initialized(&env)?;
        let key = DataKey::Campaign(id);
        if !env.storage().persistent().has(&key) {
            return Err(Error::CampaignNotFound);
        }

        let donation_key = DataKey::DonorDonation(id, donor);
        Ok(env.storage().persistent().get(&donation_key).unwrap_or(0))
    }

    // Withdraw funds from a campaign
    // - If deadline passed & goal met: Creator can claim the entire raised amount.
    // - If deadline passed & goal not met: Donors can claim a refund of their donation.
    pub fn withdraw(env: Env, caller: Address, id: u64) -> Result<(), Error> {
        Self::check_initialized(&env)?;
        caller.require_auth();

        let key = DataKey::Campaign(id);
        if !env.storage().persistent().has(&key) {
            return Err(Error::CampaignNotFound);
        }

        let mut campaign: Campaign = env.storage().persistent().get(&key).unwrap();
        let now = env.ledger().timestamp();

        if now < campaign.deadline && campaign.raised < campaign.goal {
            return Err(Error::CampaignNotExpired);
        }

        let token_address: Address = env.storage().instance().get(&DataKey::TokenAddress).unwrap();
        let token_client = TokenClient::new(&env, &token_address);

        if campaign.raised >= campaign.goal {
            // Campaign succeeded -> Creator claims funds
            if caller != campaign.creator {
                return Err(Error::Unauthorized);
            }
            if campaign.claimed {
                return Err(Error::AlreadyClaimed);
            }

            campaign.claimed = true;
            env.storage().persistent().set(&key, &campaign);

            // Transfer all raised funds to the creator
            token_client.transfer(&env.current_contract_address(), &campaign.creator, &campaign.raised);

            // Emit WithdrawalClaimed event
            env.events().publish(
                (symbol_short!("claim"), id, caller),
                campaign.raised,
            );
        } else {
            // Campaign failed -> Donors get refund
            let donation_key = DataKey::DonorDonation(id, caller.clone());
            if !env.storage().persistent().has(&donation_key) {
                return Err(Error::NoDonationFound);
            }

            let donation: i128 = env.storage().persistent().get(&donation_key).unwrap();
            if donation <= 0 {
                return Err(Error::NoDonationFound);
            }

            // Clear donation record
            env.storage().persistent().remove(&donation_key);

            // Reduce campaign raised counter to reflect refunds
            campaign.raised -= donation;
            env.storage().persistent().set(&key, &campaign);

            // Refund the donor
            token_client.transfer(&env.current_contract_address(), &caller, &donation);

            // Emit DonationRefunded event
            env.events().publish(
                (symbol_short!("refund"), id, caller),
                donation,
            );
        }

        Ok(())
    }

    // Helper: Check if initialized
    fn check_initialized(env: &Env) -> Result<(), Error> {
        if !env.storage().instance().has(&DataKey::Admin) {
            return Err(Error::NotInitialized);
        }
        Ok(())
    }
}
