import type { Project } from "../content/types.ts";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article>
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
      <p>{project.year}</p>
      <ul>
        {project.tags.map((tag, index) => (
          <li key={`${tag}-${index}`}>{tag}</li>
        ))}
      </ul>
      {project.url && <a href={project.url}>See {project.title}</a>}
    </article>
  );
}
