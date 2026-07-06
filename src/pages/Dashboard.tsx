import { useState, useEffect } from "react";
import { useWallet } from "../context/walletContext";
import Navbar from "../components/layout/Navbar";
import { getAllCampaigns, getDonationAmount, withdrawFromCampaign } from "../lib/stellar";
import type { Campaign } from "../components/layout/campaign/CampaignCard";
import {
  Wallet,
  Sparkles,
  TrendingUp,
  Heart,
  CheckCircle2,
  Loader2
} from "lucide-react";

interface UserContribution {
  campaign: Campaign;
  amount: number;
}

function Dashboard() {
  const {
    connect,
    disconnect,
    walletAddress,
    walletBalance,
    isConnected,
    refreshBalance
  } = useWallet();

  const [createdCampaigns, setCreatedCampaigns] = useState<Campaign[]>([]);
  const [contributions, setContributions] = useState<UserContribution[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchDashboardData = async () => {
    if (!isConnected || !walletAddress) {
      setCreatedCampaigns([]);
      setContributions([]);
      return;
    }

    setIsLoading(true);
    setErrorMsg("");
    try {
      const all = await getAllCampaigns();
      
      // Filter created campaigns
      const mine = all.filter(c => c.creator.toLowerCase() === walletAddress.toLowerCase());
      setCreatedCampaigns(mine);

      // Check contributions
      const donationList: UserContribution[] = [];
      for (const camp of all) {
        // Query contract for donation amount
        const amount = await getDonationAmount(camp.id, walletAddress);
        if (amount > 0) {
          donationList.push({ campaign: camp, amount });
        }
      }
      setContributions(donationList);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to load dashboard data from Stellar blockchain.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [isConnected, walletAddress]);

  const handleClaimFunds = async (campaignId: number) => {
    if (!walletAddress) return;
    setActionLoadingId(campaignId);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await withdrawFromCampaign(walletAddress, campaignId);
      setSuccessMsg("Funds claimed successfully!");
      await refreshBalance();
      await fetchDashboardData();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to claim funds.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRefund = async (campaignId: number) => {
    if (!walletAddress) return;
    setActionLoadingId(campaignId);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await withdrawFromCampaign(walletAddress, campaignId);
      setSuccessMsg("Refund claimed successfully!");
      await refreshBalance();
      await fetchDashboardData();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to claim refund.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Computations
  const totalDonated = contributions.reduce((sum, item) => sum + item.amount, 0);
  const activeCampaignsCount = createdCampaigns.filter(c => c.daysLeft > 0).length;

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <Navbar />

      <div className="absolute left-1/2 top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px] pointer-events-none" />

      <main className="relative mx-auto max-w-7xl px-6 pt-16">
        
        {/* Alerts */}
        {successMsg && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-green-400">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-purple-400">
              Dashboard
            </h1>
            <p className="mt-2 text-slate-400">
              Manage your campaigns, track contributions, and process claims.
            </p>
          </div>

          {!isConnected ? (
            <button
              onClick={connect}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3.5 font-bold hover:bg-purple-700"
            >
              <Wallet size={18} />
              Connect Freighter Wallet
            </button>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-3 text-purple-300">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              <span className="font-semibold">
                Connected: {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
              </span>
              <button
                onClick={disconnect}
                className="text-xs underline text-purple-400 hover:text-white"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-3 mb-12">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="flex justify-between mb-4 text-slate-400">
              <span>Wallet Balance</span>
              <Wallet className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold">
              {isConnected ? `${parseFloat(walletBalance).toLocaleString()} XLM` : "-- XLM"}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="flex justify-between mb-4 text-slate-400">
              <span>Total Donated</span>
              <Heart className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold">
              {isConnected ? `${totalDonated.toLocaleString()} XLM` : "-- XLM"}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="flex justify-between mb-4 text-slate-400">
              <span>Active Campaigns</span>
              <TrendingUp className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold">
              {isConnected ? activeCampaignsCount : "--"}
            </h2>
          </div>
        </div>

        {!isConnected ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-12 text-center text-slate-400 backdrop-blur-md">
            Please connect your Freighter wallet to view your campaigns and donations.
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-10 w-10 animate-spin text-purple-500 mb-4" />
            <p>Syncing dashboard data with Stellar network...</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* My Campaigns */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
              <h2 className="text-2xl font-bold flex items-center gap-2 mb-6">
                <Sparkles className="text-purple-400" />
                My Campaigns
              </h2>

              {createdCampaigns.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  No campaigns created yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {createdCampaigns.map((camp) => {
                    const isSuccess = camp.raised >= camp.goal;
                    const isExpired = camp.daysLeft <= 0;
                    
                    return (
                      <div key={camp.id} className="rounded-xl border border-slate-850 bg-slate-950 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="font-bold text-white text-lg">{camp.title}</h3>
                          <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
                            <span>Goal: {camp.goal.toLocaleString()} XLM</span>
                            <span>Raised: {camp.raised.toLocaleString()} XLM</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {camp.claimed ? (
                            <span className="rounded-lg bg-green-500/20 px-3 py-1 text-xs text-green-400 font-semibold">
                              Claimed
                            </span>
                          ) : isSuccess ? (
                            <button
                              onClick={() => handleClaimFunds(camp.id)}
                              disabled={actionLoadingId !== null}
                              className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700 disabled:opacity-50"
                            >
                              {actionLoadingId === camp.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                "Claim Funds"
                              )}
                            </button>
                          ) : isExpired && !isSuccess ? (
                            <span className="rounded-lg bg-red-500/20 px-3 py-1 text-xs text-red-400 font-semibold">
                              Goal Not Met
                            </span>
                          ) : (
                            <span className="rounded-lg bg-blue-500/20 px-3 py-1 text-xs text-blue-400 font-semibold">
                              Active ({camp.daysLeft}d left)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Donations / Contributions */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
              <h2 className="text-2xl font-bold flex items-center gap-2 mb-6">
                <CheckCircle2 className="text-purple-400" />
                My Contributions
              </h2>

              {contributions.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  No contributions made yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {contributions.map(({ campaign, amount }) => {
                    const isSuccess = campaign.raised >= campaign.goal;
                    const isExpired = campaign.daysLeft <= 0;
                    
                    return (
                      <div key={campaign.id} className="rounded-xl border border-slate-850 bg-slate-950 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="font-bold text-white text-lg">{campaign.title}</h3>
                          <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
                            <span>You Donated: {amount.toLocaleString()} XLM</span>
                            <span>Total Raised: {campaign.raised.toLocaleString()} XLM</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {isExpired && !isSuccess ? (
                            amount > 0 ? (
                              <button
                                onClick={() => handleRefund(campaign.id)}
                                disabled={actionLoadingId !== null}
                                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-750 disabled:opacity-50"
                              >
                                {actionLoadingId === campaign.id ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  "Claim Refund"
                                )}
                              </button>
                            ) : (
                              <span className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-400 font-semibold">
                                Refunded
                              </span>
                            )
                          ) : campaign.claimed ? (
                            <span className="rounded-lg bg-green-500/20 px-3 py-1 text-xs text-green-400 font-semibold">
                              Claimed
                            </span>
                          ) : isSuccess ? (
                            <span className="rounded-lg bg-green-500/20 px-3 py-1 text-xs text-green-400 font-semibold">
                              Succeeded
                            </span>
                          ) : (
                            <span className="rounded-lg bg-blue-500/20 px-3 py-1 text-xs text-blue-400 font-semibold">
                              Ongoing
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;