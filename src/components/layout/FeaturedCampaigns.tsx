import CampaignCard from "./campaign/CampaignCard";

function FeaturedCampaigns() {
  return (
    <section className="bg-black px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-4xl font-bold text-white">
          Featured Campaigns
        </h2>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <CampaignCard />
          <CampaignCard />
          <CampaignCard />
        </div>
      </div>
    </section>
  );
}

export default FeaturedCampaigns;