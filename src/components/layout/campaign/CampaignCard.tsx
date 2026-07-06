import { useState } from "react";
import { createPortal } from "react-dom";
import { useWallet } from "../../../context/walletContext";
import { donateToCampaign, withdrawFromCampaign } from "../../../lib/stellar";
import { Wallet, Loader2, X } from "lucide-react";

export type Campaign = {
  id: number;
  creator: string;
  title: string;
  description: string;
  category: string;
  image: string;
  goal: number;
  raised: number;
  daysLeft: number;
  deadline: number;
  claimed: boolean;
};

type Props = {
  campaign: Campaign;
  onSuccess?: () => void;
};

function CampaignCard({ campaign, onSuccess }: Props) {
  const { isConnected, walletAddress, connect, refreshBalance } = useWallet();
  
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [donateAmount, setDonateAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isGoalCompleted = campaign.raised >= campaign.goal;
  const isCreator = isConnected && walletAddress !== null && walletAddress.toLowerCase() === campaign.creator.toLowerCase();

  const handleDelete = async () => {
    if (!walletAddress) return;
    setIsDeleting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await withdrawFromCampaign(walletAddress, campaign.id);
      setSuccessMsg("Campaign deleted and funds claimed!");
      await refreshBalance();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to delete campaign.");
    } finally {
      setIsDeleting(false);
    }
  };

  const progress = Math.min(100, (campaign.raised / campaign.goal) * 100);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !walletAddress) {
      setErrorMsg("Please connect your wallet first.");
      return;
    }

    const amountNum = parseFloat(donateAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setErrorMsg("Please enter a valid amount.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await donateToCampaign(walletAddress, campaign.id, donateAmount);
      setSuccessMsg(`Successfully donated ${donateAmount} XLM!`);
      setDonateAmount("");
      await refreshBalance();
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setIsDonateOpen(false);
        setSuccessMsg("");
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to submit donation transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-2 hover:border-purple-500">
      <img
        src={campaign.image}
        alt={campaign.title}
        className="h-56 w-full object-cover"
      />

      <div className="p-6">
        <span className="rounded-full bg-purple-600/20 px-3 py-1 text-sm text-purple-300">
          {campaign.category}
        </span>

        <h2 className="mt-4 text-2xl font-bold text-white">
          {campaign.title}
        </h2>
        
        <p className="mt-2 text-sm text-slate-400 line-clamp-2">
          {campaign.description}
        </p>

        <div className="mt-5 h-3 rounded-full bg-slate-800">
          <div
            className="h-3 rounded-full bg-purple-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-4 flex justify-between text-slate-400">
          <span>{campaign.raised.toLocaleString()} XLM raised</span>
          <span>{campaign.goal.toLocaleString()} XLM goal</span>
        </div>

        <div className="mt-2 text-sm text-slate-500">
          {campaign.daysLeft > 0 ? `${campaign.daysLeft} Days Left` : "Ended"}
        </div>

        {errorMsg && !isDonateOpen && (
          <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {errorMsg}
          </div>
        )}

        {successMsg && !isDonateOpen && (
          <div className="mt-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
            {successMsg}
          </div>
        )}

        {campaign.claimed ? (
          <div className="mt-6 w-full text-center rounded-xl border border-green-500/20 bg-green-500/10 py-3 font-semibold text-green-400">
            Goal Met & Claimed
          </div>
        ) : isGoalCompleted ? (
          isCreator ? (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="mt-6 w-full rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Deleting & Claiming...
                </>
              ) : (
                "Delete"
              )}
            </button>
          ) : (
            <button
              disabled
              className="mt-6 w-full rounded-xl bg-green-600/20 border border-green-500/30 py-3 font-semibold text-green-400 cursor-not-allowed text-center"
            >
              Completed
            </button>
          )
        ) : (
          <button
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setIsDonateOpen(true);
            }}
            disabled={campaign.daysLeft <= 0}
            className="mt-6 w-full rounded-xl bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {campaign.daysLeft <= 0 ? "Campaign Ended" : "Donate Now"}
          </button>
        )}
      </div>

      {/* Donation Modal */}
      {isDonateOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <button
              onClick={() => setIsDonateOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <h3 className="text-xl font-bold text-white mb-2">Donate to Campaign</h3>
            <p className="text-sm text-slate-400 mb-6">
              You are donating to: <span className="text-purple-400 font-semibold">{campaign.title}</span>
            </p>

            {!isConnected ? (
              <div className="text-center py-6">
                <p className="text-slate-300 mb-4">You need to connect your wallet to donate.</p>
                <button
                  onClick={connect}
                  className="flex items-center gap-2 mx-auto rounded-xl bg-purple-600 px-6 py-3 font-bold hover:bg-purple-700"
                >
                  <Wallet size={18} />
                  Connect Wallet
                </button>
              </div>
            ) : (
              <form onSubmit={handleDonate} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    Amount (XLM)
                  </label>
                  <input
                    type="number"
                    step="0.0000001"
                    min="0.0000001"
                    required
                    value={donateAmount}
                    onChange={(e) => setDonateAmount(e.target.value)}
                    placeholder="e.g. 50"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none focus:border-purple-500 transition duration-300"
                  />
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
                    {successMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-600 py-3.5 font-bold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Submitting to Stellar...
                    </>
                  ) : (
                    "Confirm Donation"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default CampaignCard;