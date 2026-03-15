import { useMemo, useState } from "react";
import MediaCard from "@/components/MediaCard";
import MediaModal from "@/components/MediaModal";
import { loadPortfolioMedia, type PortfolioMediaItem } from "@/utils/loadPortfolioMedia";

const filters = ["All", "Photos", "Videos"] as const;

const ProjectsGallery = () => {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [category, setCategory] = useState("All");
  const [activeItem, setActiveItem] = useState<PortfolioMediaItem | null>(null);

  const mediaItems = useMemo(() => loadPortfolioMedia(), []);

  const categories = useMemo(() => {
    const discovered = new Set(mediaItems.map((item) => item.category));
    return ["All", ...Array.from(discovered).sort((a, b) => a.localeCompare(b))];
  }, [mediaItems]);

  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      const typeMatch =
        filter === "All" ? true : filter === "Photos" ? item.type === "photo" : item.type === "video";
      const categoryMatch = category === "All" ? true : item.category === category;
      return typeMatch && categoryMatch;
    });
  }, [mediaItems, filter, category]);

  return (
    <section className="px-6 pb-24 md:px-16">
      <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">All Projects</h2>
            <div className="mt-3 h-[2px] w-16 bg-yellow-400" />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.slice(1).map((folderCategory) => (
              <button
                key={folderCategory}
                type="button"
                onClick={() => setCategory(folderCategory)}
                className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-widest transition ${
                  category === folderCategory
                    ? "border-yellow-400 bg-yellow-400/10 text-yellow-300"
                    : "border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-neutral-200"
                }`}
              >
                {folderCategory}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`border px-4 py-2 text-xs uppercase tracking-widest transition ${
                  filter === f ? "border-yellow-400 text-yellow-400" : "border-neutral-700 text-neutral-400"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="border border-neutral-700 bg-black px-3 py-2 text-sm"
            aria-label="Filter by category"
          >
            {categories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
          {filteredItems.map((item) => (
            <MediaCard key={`${item.category}-${item.src}`} item={item} onOpen={setActiveItem} />
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-neutral-800 bg-neutral-900/30 p-8 text-center text-neutral-400">
          No media found for the selected filters.
        </div>
      )}

      <MediaModal item={activeItem} onClose={() => setActiveItem(null)} />
    </section>
  );
};

export default ProjectsGallery;
