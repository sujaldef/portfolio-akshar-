import { getCloudinaryUrlByFileName } from '@/utils/cloudinary-urls';

const heroBg = getCloudinaryUrlByFileName('hero_ak.png') ?? '';
const userImgUrl =
  "https://res.cloudinary.com/dmng0pqkx/image/upload/v1777322495/DSC00421.JPG_enbvo3.jpg";

const AboutSection = () => {
  return (
  <section id="about" className="pt-0 pb-24 md:pb-32 px-6 md:px-16">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">
        {/* TEXT */}
        <div>
          <p className="section-label mb-3">About</p>
          <div className="gold-line w-16 mb-10" />

          <h2 className="heading-display text-3xl md:text-5xl text-foreground mb-8 leading-tight">
            Crafting frames
            <br />
            that connect
          </h2>
<div className="space-y-6 text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl">
            <p>
              With over five years behind the lens, I craft cinematic visuals
              that blend emotion with intention. Working as a Director of
              Photography and photographer, I focus on creating frames that feel
              as powerful as they look.
            </p>

            <p>
              My experience spans brand films and commercial projects, along
              with assisting as an AD on select productions—shaping my
              understanding of storytelling from both creative and execution
              perspectives.
            </p>

            <p>
              Alongside this, I bring strong experience in editing with Adobe
              Premiere Pro and After Effects, allowing me to carry a project
              seamlessly from concept to final output.
            </p>

            <p>
              I believe in visuals that don’t just capture attention, but hold
              it—stories that connect, communicate, and leave a lasting impact.
            </p>
          </div>
        </div>

        {/* IMAGE */}
        <div className="relative aspect-[5/8] w-full max-w-sm mx-auto overflow-hidden">
          <img
            src={userImgUrl}
            alt="Akshar Ananya"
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
