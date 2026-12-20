import ProjectCard from "@/components/ProjectCard";
import { getContent, publishedProjects } from "@/lib/store";

export default async function WorkPage() {
  const projects = publishedProjects(await getContent(), "work");
  return (
    <div className="work-grid">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}
