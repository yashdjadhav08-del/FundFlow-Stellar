import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { connectWallet } from "../lib/wallet";
import { getWalletBalance } from "../lib/stellar";

type WalletContextType = {
  walletAddress: string | null;
  walletBalance: string;
  balance: string;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  refreshBalance: () => Promise<void>;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState("0");

  async function connect() {
    try {
      const address = await connectWallet();
      setWalletAddress(address);

      const balance = await getWalletBalance(address);
      setWalletBalance(balance);
    } catch (error) {
      console.error(error);
    }
  }

  async function refreshBalance() {
    if (walletAddress) {
      try {
        const balance = await getWalletBalance(walletAddress);
        setWalletBalance(balance);
      } catch (error) {
        console.error(error);
      }
    }
  }

  function disconnect() {
    setWalletAddress(null);
    setWalletBalance("0");
  }

  return (
    <WalletContext.Provider
      value={{
        walletAddress,
        walletBalance,
        balance: walletBalance,
        isConnected: walletAddress !== null,
        connect,
        disconnect,
        refreshBalance,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error("useWallet must be used inside WalletProvider");
  }

  return context;
}