import { useState } from 'react';
import { Play, X } from 'lucide-react';
import { featuredVideoSources } from '@/config/videoSources';

const projects = [
  {
    id: 1,
    title: 'Bandhavgarh Ad New',
    category: 'Photos',
    video: featuredVideoSources.bandhavgarh,
    image: 'https://via.placeholder.com/400x225?text=Bandhavgarh+Ad+New',
  },
  {
    id: 4,
    title: 'A6',
    category: 'Videos',
    video: featuredVideoSources.sports,
    image: 'https://via.placeholder.com/400x225?text=A6',
  },
];

const filters = ['All', 'Photos', 'Videos'];

const AllProjects = () => {
  const [filter, setFilter] = useState('All');
  const [activeProject, setActiveProject] = useState<number | null>(null);

  const filtered =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="py-24 md:py-32 px-6 md:px-16">
      <div className="mb-12 md:mb-20 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <p className="section-label mb-3">All Projects</p>
          <div className="gold-line w-16" />
        </div>
        <div className="flex flex-wrap gap-3">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs uppercase tracking-widest px-4 py-2 border transition-all duration-300 font-body ${
                filter === f
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="project-card group"
            onClick={() => setActiveProject(item.id)}
          >
            <img src={item.image} alt={item.title} loading="lazy" />
            <div className="project-info">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full border border-primary/50 flex items-center justify-center">
                  <Play size={10} className="text-primary ml-0.5" />
                </div>
              </div>
              <h4 className="font-display text-lg text-foreground">
                {item.title}
              </h4>
              <span className="text-[11px] text-muted-foreground uppercase tracking-widest">
                {item.category}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen modal */}
      {activeProject !== null && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center animate-fade-slow">
          <button
            onClick={() => setActiveProject(null)}
            className="absolute top-6 right-6 text-foreground hover:text-primary transition-colors"
            aria-label="Close"
          >
            <X size={28} />
          </button>
          <div className="w-full max-w-5xl aspect-video bg-secondary flex items-center justify-center">
            <div className="text-center">
              <Play size={48} className="text-primary mx-auto mb-4" />
              <p className="text-muted-foreground text-sm">
                {projects.find((p) => p.id === activeProject)?.title}
              </p>
              <p className="text-text-dim text-xs mt-1">
                Video player placeholder
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AllProjects;
