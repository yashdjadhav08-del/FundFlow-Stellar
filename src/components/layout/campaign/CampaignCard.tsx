function CampaignCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:border-purple-500 hover:shadow-xl">
      <img
        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
        alt="Campaign"
        className="h-56 w-full object-cover"
      />

      <div className="p-5">
        <h2 className="text-xl font-bold text-white">
          Help Students Learn
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Raising funds to provide laptops and educational resources to
          underprivileged students.
        </p>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-sm">
            <span>650 XLM</span>
            <span>1000 XLM</span>
          </div>

          <div className="h-2 rounded-full bg-slate-700">
            <div className="h-2 w-[65%] rounded-full bg-purple-500"></div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-slate-400">
            12 Days Left
          </span>

          <button className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold hover:bg-purple-700">
            Donate
          </button>
        </div>
      </div>
    </div>
  );
}

export default CampaignCard;