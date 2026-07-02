import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import { Wallet, Sparkles, TrendingUp, Heart, CheckCircle2 } from "lucide-react";

function Dashboard() {
  const [isConnected, setIsConnected] = useState(false);
  const userAddress = "GDQW...3Z5X";
  
  const userCampaigns = [
    {
      id: 1,
      title: "Plant 10,000 Trees",
      category: "Environment",
      goal: 5000,
      raised: 1200,
      status: "Active",
      daysLeft: 18,
    }
  ];

  const userDonations = [
    {
      id: 2,
      campaignTitle: "Education For Everyone",
      amount: 150,
      date: "2026-06-28",
      txHash: "a1b2...c3d4",
    },
    {
      id: 3,
      campaignTitle: "Medical Emergency Fund",
      amount: 300,
      date: "2026-06-15",
      txHash: "e5f6...g7h8",
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <Navbar />

      {/* Background Glow */}
      <div className="absolute left-1/2 top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px] pointer-events-none" />

      <main className="relative mx-auto max-w-7xl px-6 pt-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-purple-400">
              Dashboard
            </h1>
            <p className="mt-2 text-slate-400">
              Manage your Stellar wallet connection, view your campaigns, and track contributions.
            </p>
          </div>

          {!isConnected ? (
            <button
              onClick={() => setIsConnected(true)}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3.5 font-bold hover:bg-purple-700 transition duration-300 self-start md:self-auto"
            >
              <Wallet size={18} />
              Connect Freighter Wallet
            </button>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-3 text-purple-300">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-ping" />
              <span className="font-semibold text-sm tracking-wide">Connected: {userAddress}</span>
              <button 
                onClick={() => setIsConnected(false)}
                className="text-xs text-purple-400 hover:text-purple-200 ml-4 underline"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-3 mb-12">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 font-semibold text-sm">Wallet Balance</span>
              <Wallet size={20} className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              {isConnected ? "4,250.00 XLM" : "-- XLM"}
            </h2>
            <p className="mt-2 text-xs text-slate-500">Stellar Native Asset (XLM)</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 font-semibold text-sm">Total Donated</span>
              <Heart size={20} className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              {isConnected ? "450.00 XLM" : "-- XLM"}
            </h2>
            <p className="mt-2 text-xs text-slate-500">Across 2 campaigns</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 font-semibold text-sm">Active Campaigns</span>
              <TrendingUp size={20} className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              {isConnected ? "1" : "0"}
            </h2>
            <p className="mt-2 text-xs text-slate-500">Launched on Stellar Network</p>
          </div>
        </div>

        {isConnected ? (
          <div className="grid gap-8 lg:grid-cols-2 animate-fade-in">
            {/* My Campaigns */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-purple-400" /> My Campaigns
              </h2>
              {userCampaigns.map((camp) => {
                const pct = (camp.raised / camp.goal) * 100;
                return (
                  <div key={camp.id} className="rounded-xl border border-slate-800 bg-slate-950 p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="rounded-full bg-purple-600/20 px-2.5 py-0.5 text-xs text-purple-300">
                          {camp.category}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-2">{camp.title}</h3>
                      </div>
                      <span className="rounded bg-green-500/10 px-2 py-1 text-xs font-semibold text-green-400">
                        {camp.status}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex justify-between text-sm text-slate-400 mb-1.5">
                        <span>{camp.raised} XLM raised</span>
                        <span>{camp.goal} XLM goal</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-purple-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className="mt-4 flex justify-between items-center text-xs text-slate-500">
                      <span>{camp.daysLeft} Days left</span>
                      <button className="text-purple-400 hover:text-purple-300 font-semibold">
                        Withdraw Funds
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* My Contributions */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <CheckCircle2 size={20} className="text-purple-400" /> Recent Donations
              </h2>
              <div className="space-y-4">
                {userDonations.map((don) => (
                  <div key={don.id} className="flex justify-between items-center rounded-xl border border-slate-800 bg-slate-950 p-4">
                    <div>
                      <h4 className="text-sm font-semibold text-white">{don.campaignTitle}</h4>
                      <p className="text-xs text-slate-500 mt-1">Tx: {don.txHash} • {don.date}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-purple-400">+{don.amount} XLM</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-slate-800 bg-slate-900/20">
            <Wallet size={48} className="text-slate-600 mb-4 animate-pulse" />
            <h3 className="text-xl font-bold text-white mb-2">Connect your wallet to get started</h3>
            <p className="text-slate-500 max-w-sm">
              Please connect your Freighter wallet to view your active campaigns, donation history, and account balances.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;