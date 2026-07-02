import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import SearchBar from "../components/explore/SearchBar";
import CategoryFilter from "../components/explore/CategoryFilter";
import CampaignGrid from "../components/explore/CampaignGrid";
import { campaigns } from "../data/campaigns";

function Explore() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch = campaign.title.toLowerCase().includes(search.toLowerCase()) ||
      campaign.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || campaign.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <Navbar />
      
      {/* Background Glow */}
      <div className="absolute left-1/2 top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-700/10 blur-[150px] pointer-events-none" />

      <main className="relative mx-auto max-w-7xl px-6 pt-16">
        <div className="flex flex-col items-center text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-purple-400">
            Explore Campaigns
          </h1>
          <p className="mt-4 max-w-2xl text-slate-400 text-lg">
            Discover transparent crowdfunding campaigns and support causes that matter directly on the Stellar blockchain.
          </p>
        </div>

        <div className="flex flex-col items-center gap-6 mb-12">
          <SearchBar value={search} onChange={setSearch} />
          <CategoryFilter selectedCategory={category} onSelectCategory={setCategory} />
        </div>

        <CampaignGrid campaigns={filteredCampaigns} />
      </main>
    </div>
  );
}

export default Explore;