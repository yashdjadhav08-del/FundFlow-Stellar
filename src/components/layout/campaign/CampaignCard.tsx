export type Campaign = {
  id?: number;
  title: string;
  category: string;
  goal: number;
  raised: number;
  daysLeft: number;
  image: string;
};

type Props = {
  campaign: Campaign;
};

function CampaignCard({ campaign }: Props) {
  const progress = (campaign.raised / campaign.goal) * 100;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-2 hover:border-purple-500">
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

        <div className="mt-5 h-3 rounded-full bg-slate-800">
          <div
            className="h-3 rounded-full bg-purple-600"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-4 flex justify-between text-slate-400">
          <span>{campaign.raised} XLM</span>
          <span>{campaign.goal} XLM</span>
        </div>

        <div className="mt-2 text-sm text-slate-500">
          {campaign.daysLeft} Days Left
        </div>

        <button className="mt-6 w-full rounded-xl bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700">
          Donate Now
        </button>
      </div>
    </div>
  );
}

export default CampaignCard;