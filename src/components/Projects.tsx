import { useState } from "react";
import { projects } from "../content.ts";
import { ProjectCard } from "../ProjectCard.tsx";

const tags = [...new Set(projects.flatMap((project) => project.tags))];

export function Projects() {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const visibleProjects =
    selectedTag === null
      ? projects
      : projects.filter((project) => project.tags.includes(selectedTag));

  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">Projects</h2>
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={selectedTag === null}
          onClick={() => setSelectedTag(null)}
          className="rounded-full border border-slate-300 px-3 py-1 text-sm aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
        >
          All
        </button>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={selectedTag === tag}
            onClick={() => setSelectedTag(tag)}
            className="rounded-full border border-slate-300 px-3 py-1 text-sm capitalize aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {tag}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project) => (
          <li key={project.slug}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}
