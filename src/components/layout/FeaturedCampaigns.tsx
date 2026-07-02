import CampaignCard from "./campaign/CampaignCard";
import { campaigns } from "../../data/campaigns";

function FeaturedCampaigns() {
  return (
    <section className="bg-black px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-4xl font-bold text-white">
          Featured Campaigns
        </h2>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedCampaigns;