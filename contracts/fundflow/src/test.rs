#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    token::{StellarAssetClient, TokenClient},
    Address, Env, String,
};

#[test]
fn test_fundflow_workflow() {
    let env = Env::default();
    env.mock_all_auths();

    // Setup accounts
    let admin = Address::generate(&env);
    let creator = Address::generate(&env);
    let donor_1 = Address::generate(&env);
    let donor_2 = Address::generate(&env);

    // Setup Token
    let token_admin = Address::generate(&env);
    let token_address = env.register_stellar_asset_contract(token_admin.clone());
    let token_admin_client = StellarAssetClient::new(&env, &token_address);
    let token_client = TokenClient::new(&env, &token_address);

    // Mint tokens to donors
    token_admin_client.mint(&donor_1, &10000i128);
    token_admin_client.mint(&donor_2, &10000i128);

    // Deploy and Initialize FundFlow contract
    let contract_id = env.register_contract(None, FundFlow);
    let client = FundFlowClient::new(&env, &contract_id);

    // Initialize
    client.initialize(&admin, &token_address);

    // Verify token address
    assert_eq!(client.get_token_address(), token_address);

    // Set initial timestamp
    env.ledger().set_timestamp(1000);

    // 1. Create a campaign
    let title = String::from_str(&env, "Save the Forests");
    let description = String::from_str(&env, "Planting trees around the world");
    let category = String::from_str(&env, "Environment");
    let image_url = String::from_str(&env, "https://example.com/image.jpg");
    let goal = 5000i128;
    let duration = 3600u64; // 1 hour

    let campaign_id = client.create_campaign(
        &creator,
        &title,
        &description,
        &category,
        &image_url,
        &goal,
        &duration,
    );

    assert_eq!(campaign_id, 1);

    // Verify campaign details
    let camp = client.get_campaign(&1);
    assert_eq!(camp.id, 1);
    assert_eq!(camp.creator, creator);
    assert_eq!(camp.title, title);
    assert_eq!(camp.goal, goal);
    assert_eq!(camp.deadline, 1000 + duration);
    assert_eq!(camp.raised, 0);
    assert_eq!(camp.claimed, false);

    // 2. Fetch all campaigns
    let all_campaigns = client.get_all_campaigns();
    assert_eq!(all_campaigns.len(), 1);
    assert_eq!(all_campaigns.get(0).unwrap().id, 1);

    // 3. Donate partial amount (goal not met yet)
    client.donate(&donor_1, &1, &2000i128);

    // Try withdrawing early before goal is met (should fail)
    let err_withdraw_too_early = client.try_withdraw(&creator, &1);
    assert!(err_withdraw_too_early.is_err());

    // Donate remaining amount to meet the goal
    client.donate(&donor_2, &1, &3500i128); // Total 5500 (Goal met)

    // Check balances
    assert_eq!(token_client.balance(&donor_1), 8000i128);
    assert_eq!(token_client.balance(&donor_2), 6500i128);
    assert_eq!(token_client.balance(&contract_id), 5500i128);

    // Check donation query
    assert_eq!(client.get_donation(&1, &donor_1), 2000i128);
    assert_eq!(client.get_donation(&1, &donor_2), 3500i128);

    let camp_after_donation = client.get_campaign(&1);
    assert_eq!(camp_after_donation.raised, 5500i128);

    // 4. Try withdrawing early now that the goal is met (should succeed)
    client.withdraw(&creator, &1);

    // Verify creator got the funds and contract is empty
    assert_eq!(token_client.balance(&creator), 5500i128);
    assert_eq!(token_client.balance(&contract_id), 0i128);

    let camp_final = client.get_campaign(&1);
    assert!(camp_final.claimed);
}

#[test]
fn test_fundflow_refund_workflow() {
    let env = Env::default();
    env.mock_all_auths();

    // Setup accounts
    let admin = Address::generate(&env);
    let creator = Address::generate(&env);
    let donor = Address::generate(&env);

    // Setup Token
    let token_admin = Address::generate(&env);
    let token_address = env.register_stellar_asset_contract(token_admin.clone());
    let token_admin_client = StellarAssetClient::new(&env, &token_address);
    let token_client = TokenClient::new(&env, &token_address);

    // Mint tokens to donor
    token_admin_client.mint(&donor, &10000i128);

    // Deploy and Initialize FundFlow contract
    let contract_id = env.register_contract(None, FundFlow);
    let client = FundFlowClient::new(&env, &contract_id);

    client.initialize(&admin, &token_address);

    // Set initial timestamp
    env.ledger().set_timestamp(1000);

    // Create campaign
    let goal = 5000i128;
    let duration = 3600u64;

    client.create_campaign(
        &creator,
        &String::from_str(&env, "Campaign 2"),
        &String::from_str(&env, "Description 2"),
        &String::from_str(&env, "Education"),
        &String::from_str(&env, "https://example.com/2.jpg"),
        &goal,
        &duration,
    );

    // Donate 3000 (Goal not met)
    client.donate(&donor, &1, &3000i128);

    // Expire campaign
    env.ledger().set_timestamp(1000 + duration + 1);

    // Creator tries to withdraw (should fail because goal was not met)
    let err_creator_withdraw = client.try_withdraw(&creator, &1);
    assert!(err_creator_withdraw.is_err());

    // Donor withdraws refund (should succeed)
    client.withdraw(&donor, &1);

    // Verify donor got their funds back
    assert_eq!(token_client.balance(&donor), 10000i128);
    assert_eq!(token_client.balance(&contract_id), 0i128);

    let camp = client.get_campaign(&1);
    assert_eq!(camp.raised, 0i128);
}
