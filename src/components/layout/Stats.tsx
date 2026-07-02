function Stats() {
const stats = [
  {
    title: "Total Raised",
    value: "--",
  },
  {
    title: "Campaigns",
    value: "--",
  },
  {
    title: "Donors",
    value: "--",
  },
  {
    title: "Countries",
    value: "--",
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