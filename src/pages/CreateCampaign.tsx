import { useState } from "react";
import type { FormEvent } from "react";
import Navbar from "../components/layout/Navbar";
import { Sparkles, Calendar, Target, Image as ImageIcon, Tag, FileText, Wallet, Loader2 } from "lucide-react";
import { useWallet } from "../context/walletContext";
import { createCampaign } from "../lib/stellar";

function CreateCampaign() {
  const { isConnected, walletAddress, connect, refreshBalance } = useWallet();

  const [formData, setFormData] = useState({
    title: "",
    category: "Environment",
    goal: "",
    duration: "30",
    description: "",
    imageUrl: "",
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !walletAddress) {
      setErrorMsg("Please connect your Freighter wallet first.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setIsSuccess(false);

    try {
      await createCampaign(
        walletAddress,
        formData.title,
        formData.description,
        formData.category,
        formData.imageUrl,
        formData.goal,
        formData.duration
      );

      setIsSuccess(true);
      await refreshBalance();
      
      setFormData({
        title: "",
        category: "Environment",
        goal: "",
        duration: "30",
        description: "",
        imageUrl: "",
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to submit transaction to Stellar Testnet.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <Navbar />

      {/* Background Glow */}
      <div className="absolute left-1/2 top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px] pointer-events-none" />

      <main className="relative mx-auto max-w-3xl px-6 pt-16">
        <div className="flex flex-col items-center text-center mb-12">
          <div className="mb-4 flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5">
            <Sparkles size={16} className="text-purple-400 animate-pulse" />
            <span className="text-xs font-semibold tracking-wider text-purple-300 uppercase">
              Start a project
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-purple-400">
            Create a Campaign
          </h1>
          <p className="mt-4 max-w-xl text-slate-400">
            Fill out the form below to launch your decentralized crowdfunding campaign on Stellar.
          </p>
        </div>

        {isSuccess ? (
          <div className="rounded-2xl border border-purple-500/20 bg-slate-900/50 p-8 text-center backdrop-blur-md animate-fade-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-600/20 text-purple-400 mb-6">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Campaign Created Successfully!</h2>
            <p className="text-slate-400 mb-6">
              Your campaign has been successfully submitted and initialized on the Stellar testnet.
            </p>
            <button
              onClick={() => setIsSuccess(false)}
              className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-700"
            >
              Launch Another Campaign
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-8 backdrop-blur-md">
            
            {errorMsg && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <Sparkles size={16} className="text-purple-400" /> Campaign Title
              </label>
              <input
                type="text"
                required
                disabled={isSubmitting}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Reforesting the Amazon Rainforest"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300 disabled:opacity-50"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                  <Tag size={16} className="text-purple-400" /> Category
                </label>
                <select
                  value={formData.category}
                  disabled={isSubmitting}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300 disabled:opacity-50"
                >
                  <option value="Environment">Environment</option>
                  <option value="Education">Education</option>
                  <option value="Medical">Medical</option>
                  <option value="Technology">Technology</option>
                  <option value="Creative">Creative</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                  <Target size={16} className="text-purple-400" /> Goal (XLM)
                </label>
                <input
                  type="number"
                  required
                  min="0.0000001"
                  step="0.0000001"
                  disabled={isSubmitting}
                  value={formData.goal}
                  onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                  placeholder="e.g. 5000"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                  <Calendar size={16} className="text-purple-400" /> Duration (Days)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="120"
                  disabled={isSubmitting}
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                  <ImageIcon size={16} className="text-purple-400" /> Image URL
                </label>
                <input
                  type="url"
                  required
                  disabled={isSubmitting}
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300 disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
                <FileText size={16} className="text-purple-400" /> Description
              </label>
              <textarea
                required
                rows={4}
                disabled={isSubmitting}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your campaign objectives, milestones, and how the funds will be used..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300 resize-none disabled:opacity-50"
              />
            </div>

            {!isConnected ? (
              <button
                type="button"
                onClick={connect}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-600 py-4 font-bold text-white transition hover:bg-purple-700"
              >
                <Wallet size={18} />
                Connect Wallet to Launch Campaign
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-600 py-4 font-bold text-white transition hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Submitting to Stellar Testnet...
                  </>
                ) : (
                  "Launch Campaign"
                )}
              </button>
            )}
          </form>
        )}
      </main>
    </div>
  );
}

export default CreateCampaign;