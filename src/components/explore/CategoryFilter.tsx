type CategoryFilterProps = {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
};

const categories = ["All", "Environment", "Education", "Medical"];

function CategoryFilter({ selectedCategory, onSelectCategory }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelectCategory(category)}
          className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
            selectedCategory === category
              ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
              : "border border-slate-800 bg-slate-900/50 text-slate-400 hover:border-purple-500/50 hover:text-white"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
