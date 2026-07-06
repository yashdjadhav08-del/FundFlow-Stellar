import { useState, useEffect } from "react";
import CampaignCard from "./campaign/CampaignCard";
import { getAllCampaigns } from "../../lib/stellar";
import type { Campaign } from "./campaign/CampaignCard";
import { Loader2 } from "lucide-react";

function FeaturedCampaigns() {
  const [featured, setFeatured] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeatured = async () => {
    setIsLoading(true);
    try {
      const all = await getAllCampaigns();
      // Show up to 3 active/featured campaigns (not expired and not claimed)
      const activeCampaigns = all.filter(c => c.daysLeft > 0 && !c.claimed);
      setFeatured(activeCampaigns.slice(0, 3));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatured();
  }, []);

  if (!isLoading && featured.length === 0) {
    return null; // Don't show the section if no campaigns exist
  }

  return (
    <section className="bg-black px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-4xl font-bold text-white">
          Featured Campaigns
        </h2>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500 mb-2" />
            <p className="text-sm">Loading featured campaigns...</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                onSuccess={fetchFeatured}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedCampaigns;