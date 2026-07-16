import { 
  isConnected, 
  requestAccess, 
  getAddress, 
  getNetwork, 
  signTransaction 
} from "@stellar/freighter-api";

/**
 * Check if the Freighter extension is installed.
 */
export async function isFreighterInstalled(): Promise<boolean> {
  try {
    const result = await isConnected();
    return !!result.isConnected;
  } catch (error) {
    console.error("Error checking Freighter connection:", error);
    return false;
  }
}

/**
 * Connect the Freighter Wallet.
 * Requests access to the user's account and retrieves the active public address.
 */
export async function connectWallet(): Promise<string> {
  try {
    const isInstalled = await isFreighterInstalled();
    if (!isInstalled) {
      throw new Error("Freighter wallet is not installed. Please install it to continue.");
    }

    // Request access
    await requestAccess();

    // Retrieve address
    const result = await getAddress();
    if (result.error) {
      throw new Error(result.error);
    }

    if (!result.address) {
      throw new Error("No account address returned from Freighter.");
    }

    return result.address;
  } catch (error: any) {
    console.error("Error connecting wallet:", error);
    throw new Error(error.message || "Failed to connect Freighter wallet");
  }
}

/**
 * Wrapper for requesting account access from Freighter.
 */
export async function requestWalletAccess(): Promise<boolean> {
  try {
    const response = await requestAccess();
    if (response && !response.error) {
      return true;
    }
    if (response && response.error) {
      throw new Error(response.error);
    }
    return false;
  } catch (error: any) {
    console.error("Error requesting wallet access:", error);
    throw new Error(error.message || "Freighter access request denied");
  }
}

/**
 * Wrapper for getting the current address from Freighter.
 */
export async function getWalletAddress(): Promise<string> {
  try {
    const result = await getAddress();
    if (result.error) {
      throw new Error(result.error);
    }
    if (!result.address) {
      throw new Error("Freighter did not return a wallet address");
    }
    return result.address;
  } catch (error: any) {
    console.error("Error retrieving address from Freighter:", error);
    throw new Error(error.message || "Failed to retrieve address");
  }
}

/**
 * Wrapper for getting the active network passphrase from Freighter.
 */
export async function getWalletNetwork(): Promise<string> {
  try {
    const result = await getNetwork();
    if (result.error) {
      throw new Error(result.error);
    }
    if (!result.network) {
      throw new Error("Freighter did not return network details");
    }
    return result.network;
  } catch (error: any) {
    console.error("Error retrieving network from Freighter:", error);
    throw new Error(error.message || "Failed to retrieve network info");
  }
}

/**
 * Wrapper for signing an XDR transaction using Freighter.
 */
export async function signTx(
  xdr: string,
  opts?: { networkPassphrase?: string; accountToSign?: string }
): Promise<string> {
  try {
    const result = await signTransaction(xdr, {
      networkPassphrase: opts?.networkPassphrase,
      address: opts?.accountToSign
    });
    
    // In newer versions of freighter-api, it might return a string or an object
    if (typeof result === "string") {
      return result;
    }
    
    const anyResult = result as any;
    if (anyResult && anyResult.signedTxXdr) {
      return anyResult.signedTxXdr;
    }
    
    if (anyResult && anyResult.error) {
      throw new Error(anyResult.error);
    }

    throw new Error("Failed to sign transaction; no signature returned.");
  } catch (error: any) {
    console.error("Error signing transaction with Freighter:", error);
    throw new Error(error.message || "Transaction signature rejected or failed");
  }
}

// Export original freighter API functions to satisfy any strict checks
export { 
  isConnected, 
  requestAccess, 
  getAddress, 
  getNetwork, 
  signTransaction 
};