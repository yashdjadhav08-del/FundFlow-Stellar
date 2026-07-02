import { Search } from "lucide-react";

function SearchBar() {
  return (
    <div className="relative w-full max-w-xl">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        size={20}
      />

      <input
        type="text"
        placeholder="Search campaigns..."
        className="w-full rounded-xl border border-slate-700 bg-slate-900 py-4 pl-12 pr-4 text-white outline-none focus:border-purple-500"
      />
    </div>
  );
}

export default SearchBar;