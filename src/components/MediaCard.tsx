import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Maximize2, Volume2, VolumeX } from 'lucide-react';
import type { PortfolioMediaItem } from '@/utils/loadPortfolioMedia';

interface MediaCardProps {
  item: PortfolioMediaItem;
  onOpen: (item: PortfolioMediaItem) => void;
}

const MediaCard = ({ item, onOpen }: MediaCardProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (item.type !== 'video' || !containerRef.current) return;

    const element = containerRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: '120px' },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [item.type]);

  const handleMouseEnter = async () => {
    if (item.type !== 'video' || !videoRef.current) return;

    if (!shouldLoad) {
      setShouldLoad(true);
      return;
    }

    try {
      await videoRef.current.play();
    } catch {
      // Ignore autoplay errors caused by browser policies.
    }
  };

  const handleMouseLeave = () => {
    if (item.type !== 'video' || !videoRef.current) return;

    videoRef.current.pause();
  };

  const toggleSound = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!videoRef.current) return;

    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const openFullscreen = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!videoRef.current) return;

    void videoRef.current.requestFullscreen?.();
  };

  return (
    <article
      ref={containerRef}
      className="group relative mb-4 cursor-pointer overflow-hidden rounded-md bg-black/30 break-inside-avoid"
      onClick={() => onOpen(item)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {item.type === 'video' ? (
        <>
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload={shouldLoad ? 'metadata' : 'none'}
            className="h-auto w-full object-cover"
            {...(shouldLoad ? { src: item.src } : {})}
          >
            Your browser does not support the video tag.
          </video>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute bottom-3 right-3 z-10 flex gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <button
              type="button"
              onClick={toggleSound}
              className="rounded-full bg-black/60 p-2 text-white transition hover:bg-black/75"
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={openFullscreen}
              className="rounded-full bg-black/60 p-2 text-white transition hover:bg-black/75"
              aria-label="Open fullscreen"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </>
      ) : (
        <img
          src={item.src}
          alt={item.title}
          loading="lazy"
          className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      )}

      <div className="absolute inset-x-0 bottom-0 z-[5] bg-gradient-to-t from-black/70 to-transparent p-3">
        <h3 className="truncate text-sm font-medium text-white">
          {item.title}
        </h3>
        <p className="text-[11px] uppercase tracking-widest text-white/70">
          {item.category}
        </p>
      </div>
    </article>
  );
};

export default MediaCard;
