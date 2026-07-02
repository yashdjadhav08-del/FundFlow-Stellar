function Navbar() {
  return (
    <nav className="w-full border-b border-gray-800 bg-black">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <h1 className="text-2xl font-bold text-purple-500">
          FundFlow
        </h1>

        <button className="rounded-lg bg-purple-600 px-5 py-2 font-semibold text-white hover:bg-purple-700">
          Connect Wallet
        </button>
      </div>
    </nav>
  );
}

export default Navbar;