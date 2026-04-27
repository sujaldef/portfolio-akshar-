import { getCloudinaryUrlByFileName } from '@/utils/cloudinary-urls';

const heroBg = 'https://res.cloudinary.com/dmng0pqkx/image/upload/v1777307747/portfolio/portfolio/hero_ak.webp';

const HeroSection = () => {
  return (
    <section className="relative h-screen w-full overflow-hidden cinema-grain">
      <img
        src={heroBg}
        alt="Filmmaker at golden hour"
        className="absolute inset-0 w-full h-full object-cover object-[65%_center] md:object-center animate-fade-slow"
      />
      <div className="cinema-overlay absolute inset-0" />

      <div className="relative z-10 h-full flex flex-col justify-end px-6 md:px-16 pb-16 md:pb-24">
        <p className="section-label mb-4 animate-reveal-up">
          Filmmaker & Visual Storyteller
        </p>
        <h1 className="heading-display text-4xl md:text-7xl lg:text-8xl text-foreground leading-[0.95] animate-reveal-up-delay">
          Every frame
<br />
with intent
        </h1>
        <p className="mt-6 max-w-md text-muted-foreground text-sm md:text-base leading-relaxed animate-reveal-up-delay-2">
         Crafting cinematic narratives through lens and light.
<br className="hidden md:block" />
Director of Photography, Photographer & Editor with 5+ years of experience.
        </p>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-reveal-up-delay-2">
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Scroll
        </span>
        <div className="w-px h-8 bg-muted-foreground/30" />
      </div>
    </section>
  );
};

export default HeroSection;
