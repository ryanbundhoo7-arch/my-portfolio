# AGENTS.md

## Project

Personal portfolio site for Ryan Bundhoo (single-page React app).
Stack: React 19, TypeScript, Vite, Tailwind CSS v4.

## Commands

Run from the `portfolio/` repository root:

- Install dependencies: `npm install`
- Run the site (dev server): `npm run dev`
- Run tests: `npm run test`
- Lint: `npm run lint`
- Format check: `npm run format`
- Typecheck: `npm run typecheck`
- Production build: `npm run build`

Before committing, run these checks:

```bash
npm run lint
npm run format
npm run typecheck
npm run test
```

## Where things go

- Site text/content (profile, bio, email, links, project list): `src/content.ts`
- Content types: `content/types.ts`
- App entry/root component: `src/main.tsx`, `src/App.tsx`
- UI components: `src/components/` (e.g. `Projects.tsx`, `Contact.tsx`) and `src/ProjectCard.tsx`
- Hooks: `src/hooks/`
- Global styles: `src/index.css`
- Static/public assets: `public/` (referenced by path, e.g. `/photo.svg`)
- Course tests (Holberton): `tests_hbtn/` (do not treat as place for new student tests)

## Rules

- Keep changes small and consistent with existing code style and structure.
- Keep site copy/data in `src/content.ts`; do not hardcode personal/project text in components.
- `content/types.ts` defines fixed shapes (e.g. `Profile` fields are fixed). Never edit it; if you need new copy, add a new export in `src/content.ts` and render it without changing type definitions.
- Use TypeScript and existing React patterns (`.tsx` function components, typed props).
- Use Tailwind utility classes for styling; global CSS lives in `src/index.css`.
- Do not add ESLint disable comments (`eslint.config.js` disallows inline config).
- Use the npm scripts above; do not invent alternate commands in docs.
- Preserve accessibility behavior already present (labels, aria attributes, keyboard-friendly controls).

## Do not touch

These are course-owned files/folders provided by Holberton (`hbtn pull`):

- `.hbtn/` (course metadata)
- `tests_hbtn/` (course test suite)

Also do not touch:

- `content/types.ts` (fixed content schema; do not add/remove/rename fields)

Also avoid changing generated/dependency folders:

- `node_modules/`
