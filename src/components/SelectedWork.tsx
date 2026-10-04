import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';

const VIDEO_STOP_EVENT = 'pause-all-videos';

interface WorkItem {
  id: number;
  title: string;
  category: string;
  year: string;
  video: string;
  cover: string;
}

const featured: WorkItem[] = [
  {
    id: 1,
    title: 'Muntazir',
    category: 'Fashion Shoot',
    year: '2026',
    video:
      'https://res.cloudinary.com/dmng0pqkx/video/upload/v1777306821/portfolio/portfolio/Muntazir.mp4',
    cover:
      'https://res.cloudinary.com/dmng0pqkx/image/upload/v1777306824/portfolio/portfolio/muntazir.png',
  },
  {
    id: 2,
    title: 'Manali',
    category: 'Travel',
    year: '2026',
    video:
      'https://res.cloudinary.com/dmng0pqkx/video/upload/v1791097158/manali_sc6xj8.mp4',
    cover:
      'https://res.cloudinary.com/dmng0pqkx/image/upload/v1791097285/Screenshot_2026-10-04_123103_n0y291.png',
  },
  {
    id: 3,
    title: 'bunglow no.6',
    category: 'cafe',
    year: '2026',
    video:
      'https://res.cloudinary.com/dmng0pqkx/video/upload/v1777567907/Cafe_Portfolio_gwqizd.mp4',
    cover:
      'https://res.cloudinary.com/dmng0pqkx/image/upload/v1777566647/DSC02418.jpg_ttwxox.jpg',
  },
];

const VideoCard = ({ item }: { item: WorkItem }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoad, setShouldLoad] = useState(false);

const preserveFullFrame =
  item.title === 'Muntazir' ||
  item.title === 'Manali' ||
  item.title === 'bunglow no.6';

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents triggering container's onClick (togglePlay)
    const v = videoRef.current;
    if (!v) return;

    if (v.requestFullscreen) {
      v.requestFullscreen();
    }
  };

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  // Lazy loading setup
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
      { rootMargin: '200px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (!shouldLoad) {
      setShouldLoad(true);
      return;
    }

    if (v.paused) {
      window.dispatchEvent(new Event(VIDEO_STOP_EVENT));
      v.muted = false;
      setIsMuted(false);

      v.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log(err));
    } else {
      v.pause();
      v.muted = true;
      setIsMuted(true);
      setIsPlaying(false);
    }
  };

  // Stop video when another video plays
  useEffect(() => {
    const handleStop = () => {
      const v = videoRef.current;
      if (!v) return;

      v.pause();
      v.muted = true;
      setIsMuted(true);
      setIsPlaying(false);
    };

    window.addEventListener(VIDEO_STOP_EVENT, handleStop);
    return () => window.removeEventListener(VIDEO_STOP_EVENT, handleStop);
  }, []);

  // IntersectionObserver for pausing when scrolled out of view
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = videoRef.current;
          if (!v) return;

          // Skip auto-pause if video is in full-screen mode
          if (document.fullscreenElement === v) return;

          if (entry.isIntersecting) {
            setShouldLoad(true);
          } else {
            v.pause();
            v.muted = true;
            setIsMuted(true);
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.4 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Sync state if playback changes via fullscreen native controls
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);

    return () => {
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
    };
  }, []);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents triggering container's onClick
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  return (
    <div
      ref={containerRef}
      onClick={togglePlay}
      className="project-card group relative mx-auto w-full max-w-6xl overflow-hidden cursor-pointer"
    >
      <video
        ref={videoRef}
        poster={item.cover}
        loop
        muted
        playsInline
        preload="none"
        className={`aspect-video w-full transition duration-300 ${
          preserveFullFrame ? 'bg-black object-contain' : 'object-cover'
        }`}
        onEnded={() => setIsPlaying(false)}
        {...(shouldLoad ? { src: item.video } : {})}
      />

      {/* Controls */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
        <button
          onClick={togglePlay}
          className="w-9 h-9 rounded-full bg-black/80 flex items-center justify-center"
        >
          {isPlaying ? (
            <Pause size={16} className="text-white fill-white" />
          ) : (
            <Play size={16} className="text-white fill-white ml-[2px]" />
          )}
        </button>

        <button
          onClick={toggleMute}
          className="w-8 h-8 rounded-full bg-black/80 flex items-center justify-center"
        >
          {isMuted ? (
            <VolumeX size={14} className="text-white" />
          ) : (
            <Volume2 size={14} className="text-white" />
          )}
        </button>

        <button
          onClick={toggleFullscreen}
          className="w-8 h-8 rounded-full bg-black/80 flex items-center justify-center"
        >
          <Maximize size={14} className="text-white" />
        </button>
      </div>

      <div className="project-info absolute bottom-0 left-0 w-full p-6 bg-black/40">
        <span className="text-xs text-white/70 uppercase tracking-widest">
          {item.category}
        </span>

        <h3 className="font-display text-2xl md:text-4xl text-white mt-2">
          {item.title}
        </h3>

        <span className="text-xs text-white/60 block mt-1">{item.year}</span>
      </div>
    </div>
  );
};

const SelectedWork = () => {
  return (
    <section id="work" className="py-24 md:py-32 px-6 md:px-16">
      <div className="mb-16 md:mb-24">
        <p className="section-label mb-3">Selected Work</p>
        <div className="gold-line w-16" />
      </div>

      <div className="space-y-8 md:space-y-12">
        {featured.map((item) => (
          <VideoCard key={item.id} item={item} />
        ))}
      </div>

      <div className="mt-12 md:mt-16 flex justify-center">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-8 py-3 border border-primary text-primary text-xs uppercase tracking-widest font-body hover:bg-primary/10 transition-all duration-300"
        >
          Show More
        </Link>
      </div>
    </section>
  );
};

export default SelectedWork;