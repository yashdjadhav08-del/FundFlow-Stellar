import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getAllCampaigns } from "../../lib/stellar";

function Hero() {
  const navigate = useNavigate();
  const [totalRaised, setTotalRaised] = useState(0);
  const [campaignsCount, setCampaignsCount] = useState(0);
  const [creatorsCount, setCreatorsCount] = useState(0);

  useEffect(() => {
    const fetchHeroStats = async () => {
      try {
        const all = await getAllCampaigns();
        const total = all.reduce((sum, c) => sum + c.raised, 0);
        const uniqueCreators = new Set(all.map(c => c.creator.toLowerCase())).size;

        setTotalRaised(total);
        setCampaignsCount(all.length);
        setCreatorsCount(uniqueCreators);
      } catch (err) {
        console.error(err);
      }
    };
    fetchHeroStats();
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-black">
      {/* Background Glow */}
      <div className="absolute left-1/2 top-20 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-700/30 blur-[150px] pointer-events-none" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 text-center">

        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6 flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-5 py-2"
        >
          <Sparkles size={18} className="text-purple-400" />
          <span className="text-sm font-semibold tracking-widest text-purple-300">
            BUILT ON STELLAR BLOCKCHAIN
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl text-6xl font-black leading-tight text-white md:text-8xl"
        >
          Fund the Future.
          <br />
          Empower Every Dream.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 max-w-3xl text-xl leading-8 text-slate-400"
        >
          Launch transparent crowdfunding campaigns on the Stellar blockchain.
          Fast, secure, decentralized and trusted worldwide.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 flex flex-wrap justify-center gap-5"
        >
          <button
            onClick={() => navigate("/explore")}
            className="flex items-center gap-2 rounded-xl bg-purple-600 px-8 py-4 text-lg font-bold transition hover:scale-105 hover:bg-purple-700 cursor-pointer"
          >
            Explore Campaigns
            <ArrowRight size={20} />
          </button>

          <button
            onClick={() => navigate("/create")}
            className="rounded-xl border border-slate-700 px-8 py-4 text-lg font-bold text-white transition hover:border-purple-500 hover:bg-slate-900 cursor-pointer"
          >
            Create Campaign
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-20 grid w-full max-w-5xl gap-6 md:grid-cols-3"
        >
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-md">
            <h2 className="text-4xl font-bold text-purple-400">
              {totalRaised.toLocaleString()} XLM
            </h2>
            <p className="mt-2 text-slate-400">Total Raised</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-md">
            <h2 className="text-4xl font-bold text-purple-400">
              {campaignsCount}
            </h2>
            <p className="mt-2 text-slate-400">Campaigns</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-md">
            <h2 className="text-4xl font-bold text-purple-400">
              {creatorsCount}
            </h2>
            <p className="mt-2 text-slate-400">Unique Creators</p>
          </div>
        </motion.div>

      </div>
    </section>
  );
}

export default Hero;