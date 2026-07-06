import { useState, useEffect } from "react";
import { getAllCampaigns } from "../../lib/stellar";

function Stats() {
  const [totalRaised, setTotalRaised] = useState(0);
  const [campaignsCount, setCampaignsCount] = useState(0);
  const [creatorsCount, setCreatorsCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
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
    fetchStats();
  }, []);

  const stats = [
    {
      title: "Total Raised",
      value: `${totalRaised.toLocaleString()} XLM`,
    },
    {
      title: "Active Campaigns",
      value: campaignsCount.toString(),
    },
    {
      title: "Unique Creators",
      value: creatorsCount.toString(),
    },
    {
      title: "Supported Assets",
      value: "XLM Only",
    },
  ];

  return (
    <section className="bg-slate-950 py-20">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center"
          >
            <h2 className="text-4xl font-bold text-purple-500">
              {item.value}
            </h2>

            <p className="mt-3 text-slate-400">
              {item.title}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Stats;