function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Connect Wallet",
      description:
        "Connect your Freighter wallet securely to access FundFlow.",
    },
    {
      number: "02",
      title: "Create Campaign",
      description:
        "Launch your fundraising campaign in just a few minutes.",
    },
    {
      number: "03",
      title: "Receive Donations",
      description:
        "Supporters donate directly using XLM through the Stellar blockchain.",
    },
    {
      number: "04",
      title: "Withdraw Funds",
      description:
        "When your goal is reached, withdraw funds securely.",
    },
  ];

  return (
    <section className="bg-black py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="mb-4 text-center text-5xl font-bold text-white">
          How FundFlow Works
        </h2>

        <p className="mb-16 text-center text-slate-400">
          Crowdfunding made simple with Stellar blockchain.
        </p>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-8 transition hover:border-purple-500"
            >
              <span className="text-4xl font-bold text-purple-500">
                {step.number}
              </span>

              <h3 className="mt-5 text-2xl font-semibold">
                {step.title}
              </h3>

              <p className="mt-3 text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;