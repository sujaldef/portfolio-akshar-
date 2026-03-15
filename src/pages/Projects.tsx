import Navbar from "@/components/Navbar";
import ProjectsGallery from "@/components/ProjectsGallery";

const Projects = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24">
        <ProjectsGallery />
      </main>
    </div>
  );
};

export default Projects;
