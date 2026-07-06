import CampaignCard from "../layout/campaign/CampaignCard";
import type { Campaign } from "../layout/campaign/CampaignCard";

type CampaignGridProps = {
  campaigns: Campaign[];
  onSuccess?: () => void;
};

function CampaignGrid({ campaigns, onSuccess }: CampaignGridProps) {
  if (campaigns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-slate-900 p-6 border border-slate-800 text-slate-500 mb-6">
          <svg
            className="h-12 w-12"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">No campaigns found</h3>
        <p className="text-slate-400 max-w-md">
          We couldn't find any campaigns matching your search or filters. Try adjusting your search criteria!
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 w-full animate-fade-in">
      {campaigns.map((campaign, index) => (
        <CampaignCard 
          key={campaign.id || index} 
          campaign={campaign} 
          onSuccess={onSuccess}
        />
      ))}
    </div>
  );
}

export default CampaignGrid;
