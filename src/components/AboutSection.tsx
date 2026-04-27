import { getCloudinaryUrlByFileName } from '@/utils/cloudinary-urls';

const heroBg = getCloudinaryUrlByFileName('hero_ak.png') ?? '';

const AboutSection = () => {
  return (
    <section id="about" className="py-24 md:py-32 px-6 md:px-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
        <div>
          <p className="section-label mb-3">About</p>
          <div className="gold-line w-16 mb-10" />

          <h2 className="heading-display text-3xl md:text-5xl text-foreground mb-8 leading-tight">
            Visual stories
            <br />
            that resonate
          </h2>

          <div className="space-y-5 text-muted-foreground text-sm leading-relaxed max-w-lg">
            <p>
              With over a decade behind the lens, I specialize in crafting
              cinematic narratives that bridge emotion and artistry. From short
              films to music videos and commercial projects, every frame is
              intentional.
            </p>
            <p>
              My work has screened at Sundance, TIFF, and SXSW. I believe in the
              power of visual storytelling to move audiences and shift
              perspectives.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-8">
            {[
              { num: '50+', label: 'Projects' },
              { num: '12', label: 'Awards' },
              { num: '8', label: 'Years' },
            ].map((stat) => (
              <div key={stat.label}>
                <span className="font-display text-2xl md:text-3xl text-primary">
                  {stat.num}
                </span>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative aspect-[3/4] overflow-hidden">
          <img
            src={heroBg}
            alt="About the filmmaker"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-background/20" />
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
