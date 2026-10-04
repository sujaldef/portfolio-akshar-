import { useEffect, useMemo, useState } from 'react';
import MediaCard from '@/components/MediaCard';
import MediaModal from '@/components/MediaModal';
import {
  loadPortfolioMedia,
  type PortfolioMediaItem,
} from '@/utils/loadPortfolioMedia';
const filters = ['All', 'Photos', 'Videos'] as const;
const INITIAL_BATCH_SIZE = 12;
const BATCH_SIZE = 9;
const canonicalOrder = ['Events', 'Fashion', 'Typography', 'Wildlife', 'Cafe','Commercials','Travel'];

const shuffleItems = <T,>(items: T[]) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const ProjectsGallery = () => {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [category, setCategory] = useState('All');
  const [activeItem, setActiveItem] = useState<PortfolioMediaItem | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const mediaItems = useMemo(() => shuffleItems(loadPortfolioMedia()), []);

  const categories = useMemo(() => {
    const categoriesForFilter = new Set(
      mediaItems
        .filter((item) => {
          if (filter === 'All') return true;
          if (filter === 'Photos') return item.type === 'photo';
          return item.type === 'video';
        })
        .map((item) => item.category),
    );

    return ['All', ...canonicalOrder.filter((c) => categoriesForFilter.has(c))];
  }, [mediaItems, filter]);

  useEffect(() => {
    if (category !== 'All' && !categories.includes(category)) {
      setCategory('All');
    }
  }, [category, categories]);
  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      const typeMatch =
        filter === 'All'
          ? true
          : filter === 'Photos'
            ? item.type === 'photo'
            : item.type === 'video';

      const categoryMatch =
        category === 'All' ? true : item.category === category;

      return typeMatch && categoryMatch;
    });
  }, [mediaItems, filter, category]);
  const visibleItems = useMemo(() => {
    return filteredItems.slice(0, visibleCount);
  }, [filteredItems, visibleCount]);

  const hasMoreItems = visibleCount < filteredItems.length;

  const updateFilter = (nextFilter: (typeof filters)[number]) => {
    setFilter(nextFilter);
    setVisibleCount(INITIAL_BATCH_SIZE);
  };

  const updateCategory = (nextCategory: string) => {
    setCategory(nextCategory);
    setVisibleCount(INITIAL_BATCH_SIZE);
  };

  return (
    <section className="px-6 pb-24  md:px-16">
      <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              All Projects
            </h2>
            <div className="mt-3 h-[2px] w-16 bg-yellow-400" />
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:gap-6">
  {/* LEFT LABEL */}
  <span className="text-xs uppercase font-bold tracking-widest text-white/80">
    Category :
  </span>

  {/* TABS */}
  <div className="flex flex-wrap gap-2 mt-2 md:mt-0">
    {categories.slice(1).map((folderCategory) => (
      <button
        key={folderCategory}
        type="button"
        onClick={() => updateCategory(folderCategory)}
        className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-widest transition ${
          category === folderCategory
            ? 'border-yellow-400 bg-yellow-400/10 text-yellow-300'
            : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-neutral-200'
        }`}
      >
        {folderCategory}
      </button>
    ))}
  </div>
</div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => updateFilter(f)}
                className={`border px-4 py-2 text-xs uppercase tracking-widest transition ${
                  filter === f
                    ? 'border-yellow-400 text-yellow-400'
                    : 'border-neutral-700 text-neutral-400'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="space-y-6">
          <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
            {visibleItems.map((item) => (
              <MediaCard
                key={`${item.category}-${item.src}`}
                item={item}
                onOpen={setActiveItem}
              />
            ))}
          </div>

          {hasMoreItems ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((current) => current + BATCH_SIZE)
                }
                className="border border-yellow-400 px-5 py-2 text-xs uppercase tracking-widest text-yellow-300 transition hover:bg-yellow-400/10"
              >
                Load More
              </button>
            </div>
          ) : null}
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
