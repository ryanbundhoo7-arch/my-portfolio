import type { Profile, Project } from "../content/types.ts";

export const profile: Profile = {
  name: "Ryan Bundhoo",
  role: "Frontend developer",
  bio: [
    "I'm Ryan, a frontend developer based in Mauritius. I got into web development because I wanted to understand how the interfaces I use every day are built, and I'm now studying at Holberton School, where I work with React, TypeScript and modern CSS.",
    "I like turning rough ideas into clear, accessible interfaces: layouts that hold up on small screens, interactions that feel obvious, and code that is easy for the next person to pick up. Lately I've been practising with TypeScript katas and rebuilding familiar products to learn the decisions behind them.",
  ],
  email: "ryanbundhoo994@gmail.com",
  photo: "/photo.svg",
  links: [{ label: "GitHub", url: "https://github.com/ryanbundhoo7-arch" }],
};

export const projects: Project[] = [
  {
    slug: "record-shop",
    title: "Record Shop",
    summary:
      "A browser storefront for browsing vinyl records, filtering by genre and building a cart.",
    year: 2026,
    tags: ["react", "e-commerce"],
  },
  {
    slug: "portfolio",
    title: "Portfolio",
    summary:
      "This responsive personal site, built with React, TypeScript, Vite and Tailwind CSS.",
    year: 2026,
    tags: ["react", "typescript"],
    url: "https://github.com/ryanbundhoo7-arch/my-portfolio",
  },
  {
    slug: "super-board",
    title: "Super Board",
    summary:
      "A Kanban task board for moving cards between To do, Doing and Done, with search and local storage.",
    year: 2026,
    tags: ["react", "typescript", "productivity"],
  },
  {
    slug: "typescript-katas",
    title: "TypeScript Katas",
    summary:
      "A collection of small TypeScript exercises covering types, generics and utility types.",
    year: 2026,
    tags: ["typescript", "learning"],
  },
];
