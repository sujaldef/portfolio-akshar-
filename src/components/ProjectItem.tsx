import { useEffect, useRef, useState } from "react";

const ProjectItem = ({ item }: { item: any }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            obs.disconnect();
          }
        });
      },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMouseEnter = () => {
    if (item.type === "video" && videoRef.current) {
      if (!shouldLoad) setShouldLoad(true);
      try {
        videoRef.current.play();
      } catch (e) {}
    }
  };

  const handleMouseLeave = () => {
    if (item.type === "video" && videoRef.current) {
      videoRef.current.pause();
      try {
        videoRef.current.currentTime = 0;
      } catch (e) {}
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative group overflow-hidden cursor-pointer break-inside-avoid"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {item.type === "video" ? (
        <video
          ref={videoRef}
          poster={item.poster}
          muted
          loop
          playsInline
          preload={shouldLoad ? "metadata" : "none"}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          // set src only when we want to load to avoid heavy requests
          {...(shouldLoad ? { src: item.src } : {})}
        />
      ) : (
        <img
          src={item.src}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          alt={item.title}
        />
      )}

      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-end p-4">
        <div>
          <h4 className="text-white text-lg">{item.title}</h4>
          <p className="text-xs text-neutral-300 uppercase tracking-widest">{item.category}</p>
        </div>
      </div>
    </div>
  );
};

export default ProjectItem;
