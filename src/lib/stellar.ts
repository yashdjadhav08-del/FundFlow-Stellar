import { 
  rpc, 
  Contract, 
  TransactionBuilder, 
  BASE_FEE, 
  scValToNative, 
  nativeToScVal,
  Horizon,
  Account,
  Keypair
} from "@stellar/stellar-sdk";
import { signTransaction } from "@stellar/freighter-api";

export const CONTRACT_ID = "CCTZJ2ZGUK52WUYX36YMHP3EOCZ4UGDKYB2M5VEEI5OC47JQIJVO2QZT";
export const RPC_URL = "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE = "Test SDF Network ; September 2015";

const rpcServer = new rpc.Server(RPC_URL);
const horizonServer = new Horizon.Server("https://horizon-testnet.stellar.org");

export interface CampaignData {
  id: number;
  creator: string;
  title: string;
  description: string;
  category: string;
  image: string;
  goal: number; // in XLM
  raised: number; // in XLM
  deadline: number; // unix timestamp
  daysLeft: number;
  claimed: boolean;
}

// Convert stroops to XLM (1 XLM = 10,000,000 stroops)
const STROOPS_DECIMALS = 10_000_000;

function stroopsToXlm(stroops: bigint | number): number {
  return Number(stroops) / STROOPS_DECIMALS;
}

function xlmToStroops(xlm: number | string): bigint {
  return BigInt(Math.floor(Number(xlm) * STROOPS_DECIMALS));
}

// Helper to generate a valid public key address dynamically
function getValidDummyAddress(): string {
  return Keypair.random().publicKey();
}

// 1. Fetch balance of an account in XLM
export async function getWalletBalance(address: string): Promise<string> {
  try {
    const account = await horizonServer.loadAccount(address);
    const nativeBalance = account.balances.find(
      (balance) => balance.asset_type === "native"
    );
    return nativeBalance?.balance ?? "0";
  } catch (error) {
    console.error("Error fetching balance:", error);
    return "0";
  }
}

// Helper to poll transaction status
async function pollTransactionStatus(hash: string): Promise<any> {
  let attempts = 0;
  const maxAttempts = 30; // ~90 seconds max
  
  while (attempts < maxAttempts) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    try {
      const txResult = await rpcServer.getTransaction(hash);
      if (txResult.status === "SUCCESS") {
        return txResult;
      } else if (txResult.status === "FAILED") {
        throw new Error(`Transaction failed: ${JSON.stringify(txResult)}`);
      }
    } catch (err) {
      console.warn("Polling error (might be propagation lag):", err);
    }
    attempts++;
  }
  throw new Error("Transaction polling timed out.");
}

// 2. Fetch all campaigns from the contract
export async function getAllCampaigns(): Promise<CampaignData[]> {
  try {
    // Generate a mathematically valid dummy address to use for the source account in the simulation
    const dummyAddress = getValidDummyAddress();
    const sourceAccount = new Account(dummyAddress, "1");

    const contract = new Contract(CONTRACT_ID);
    const tx = new TransactionBuilder(sourceAccount, {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        contract.call("get_all_campaigns")
      )
      .setTimeout(30)
      .build();

    const simulation = await rpcServer.simulateTransaction(tx);
    
    if (rpc.Api.isSimulationError(simulation)) {
      throw new Error(`Simulation failed: ${simulation.error}`);
    }

    if (!rpc.Api.isSimulationSuccess(simulation) || !simulation.result || !simulation.result.retval) {
      return [];
    }

    const rawList = scValToNative(simulation.result.retval);
    const nowInSeconds = Math.floor(Date.now() / 1000);

    return rawList.map((item: any) => {
      const secondsLeft = Number(item.deadline) - nowInSeconds;
      const daysLeft = Math.max(0, Math.ceil(secondsLeft / (24 * 60 * 60)));
      
      return {
        id: Number(item.id),
        creator: item.creator,
        title: item.title,
        description: item.description,
        category: item.category,
        image: item.image_url,
        goal: stroopsToXlm(item.goal),
        raised: stroopsToXlm(item.raised),
        deadline: Number(item.deadline),
        daysLeft,
        claimed: item.claimed,
      };
    });
  } catch (error) {
    console.error("Error getting all campaigns:", error);
    return [];
  }
}

// 3. Create a campaign
export async function createCampaign(
  creatorAddress: string,
  title: string,
  description: string,
  category: string,
  imageUrl: string,
  goalXlm: string | number,
  durationDays: string | number
): Promise<number> {
  const creatorAccount = await rpcServer.getAccount(creatorAddress);
  const contract = new Contract(CONTRACT_ID);
  
  const goalStroops = xlmToStroops(goalXlm);
  const durationSeconds = BigInt(Number(durationDays) * 24 * 60 * 60);

  const tx = new TransactionBuilder(creatorAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "create_campaign",
        nativeToScVal(creatorAddress, { type: "address" }),
        nativeToScVal(title, { type: "string" }),
        nativeToScVal(description, { type: "string" }),
        nativeToScVal(category, { type: "string" }),
        nativeToScVal(imageUrl, { type: "string" }),
        nativeToScVal(goalStroops, { type: "i128" }),
        nativeToScVal(durationSeconds, { type: "u64" })
      )
    )
    .setTimeout(30)
    .build();

  // Simulate to populate footprint and fees
  const preparedTx = await rpcServer.prepareTransaction(tx);
  
  // Sign XDR with Freighter
  const signedResult = await signTransaction(preparedTx.toXDR(), {
    networkPassphrase: NETWORK_PASSPHRASE,
  });

  if (signedResult.error) {
    throw new Error(`Freighter signing rejected/failed: ${signedResult.error}`);
  }

  // Submit signed transaction
  const submitResult = await rpcServer.sendTransaction(
    TransactionBuilder.fromXDR(signedResult.signedTxXdr, NETWORK_PASSPHRASE)
  );

  if (submitResult.status === "ERROR") {
    throw new Error(`Failed to submit transaction: ${JSON.stringify(submitResult)}`);
  }

  // Wait for ledger confirmation
  await pollTransactionStatus(submitResult.hash);
  
  // Fetch all campaigns and return the latest ID
  const all = await getAllCampaigns();
  return all.length > 0 ? Math.max(...all.map(c => c.id)) : 1;
}

// 4. Donate to a campaign
export async function donateToCampaign(
  donorAddress: string,
  campaignId: number,
  amountXlm: string | number
): Promise<void> {
  const donorAccount = await rpcServer.getAccount(donorAddress);
  const contract = new Contract(CONTRACT_ID);
  
  const amountStroops = xlmToStroops(amountXlm);

  const tx = new TransactionBuilder(donorAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "donate",
        nativeToScVal(donorAddress, { type: "address" }),
        nativeToScVal(BigInt(campaignId), { type: "u64" }),
        nativeToScVal(amountStroops, { type: "i128" })
      )
    )
    .setTimeout(30)
    .build();

  const preparedTx = await rpcServer.prepareTransaction(tx);
  
  const signedResult = await signTransaction(preparedTx.toXDR(), {
    networkPassphrase: NETWORK_PASSPHRASE,
  });

  if (signedResult.error) {
    throw new Error(`Freighter signing rejected/failed: ${signedResult.error}`);
  }

  const submitResult = await rpcServer.sendTransaction(
    TransactionBuilder.fromXDR(signedResult.signedTxXdr, NETWORK_PASSPHRASE)
  );

  if (submitResult.status === "ERROR") {
    throw new Error(`Failed to submit transaction: ${JSON.stringify(submitResult)}`);
  }

  await pollTransactionStatus(submitResult.hash);
}

// 5. Withdraw / Claim / Refund from a campaign
export async function withdrawFromCampaign(
  callerAddress: string,
  campaignId: number
): Promise<void> {
  const callerAccount = await rpcServer.getAccount(callerAddress);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(callerAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        "withdraw",
        nativeToScVal(callerAddress, { type: "address" }),
        nativeToScVal(BigInt(campaignId), { type: "u64" })
      )
    )
    .setTimeout(30)
    .build();

  const preparedTx = await rpcServer.prepareTransaction(tx);
  
  const signedResult = await signTransaction(preparedTx.toXDR(), {
    networkPassphrase: NETWORK_PASSPHRASE,
  });

  if (signedResult.error) {
    throw new Error(`Freighter signing rejected/failed: ${signedResult.error}`);
  }

  const submitResult = await rpcServer.sendTransaction(
    TransactionBuilder.fromXDR(signedResult.signedTxXdr, NETWORK_PASSPHRASE)
  );

  if (submitResult.status === "ERROR") {
    throw new Error(`Failed to submit transaction: ${JSON.stringify(submitResult)}`);
  }

  await pollTransactionStatus(submitResult.hash);
}

// 6. Get amount donated by donor to a campaign in XLM
export async function getDonationAmount(
  campaignId: number,
  donorAddress: string
): Promise<number> {
  try {
    const dummyAddress = getValidDummyAddress();
    const sourceAccount = new Account(dummyAddress, "1");

    const contract = new Contract(CONTRACT_ID);
    const tx = new TransactionBuilder(sourceAccount, {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        contract.call(
          "get_donation",
          nativeToScVal(BigInt(campaignId), { type: "u64" }),
          nativeToScVal(donorAddress, { type: "address" })
        )
      )
      .setTimeout(30)
      .build();

    const simulation = await rpcServer.simulateTransaction(tx);
    
    if (rpc.Api.isSimulationError(simulation)) {
      return 0;
    }

    if (!rpc.Api.isSimulationSuccess(simulation) || !simulation.result || !simulation.result.retval) {
      return 0;
    }

    const stroops = scValToNative(simulation.result.retval);
    return stroopsToXlm(BigInt(stroops));
  } catch (error) {
    console.error("Error getting donor donation:", error);
    return 0;
  }
}

/**
 * Get all campaigns from the contract (alias of getAllCampaigns).
 */
export async function getCampaigns(): Promise<CampaignData[]> {
  return getAllCampaigns();
}