import { useState } from "react";
import { profile } from "./content.ts";
import { Contact } from "./components/Contact.tsx";
import { Projects } from "./components/Projects.tsx";
import { useTheme } from "./hooks/useTheme.ts";

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isDark, toggleDarkMode } = useTheme();

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-slate-900 dark:focus:bg-slate-800 dark:focus:text-slate-100"
      >
        Skip to content
      </a>
      <header>
        <h1>{profile.name}</h1>
        <p>{profile.role}</p>
        <button type="button" aria-pressed={isDark} onClick={toggleDarkMode}>
          Dark mode
        </button>
        <nav aria-label="Main">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="md:hidden"
          >
            Menu
          </button>
          <ul
            className={`${menuOpen ? "flex" : "hidden"} flex-col gap-2 md:flex md:flex-row md:gap-4`}
          >
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#projects">Projects</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>
      </header>
      <main id="content">
        <section id="about" aria-labelledby="about-title">
          <h2 id="about-title">About</h2>
          <img src={profile.photo} alt={`Portrait of ${profile.name}`} />
          {profile.bio.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {profile.links.length > 0 && (
            <ul>
              {profile.links.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <a href={link.url}>{link.label}</a>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Projects />
        <Contact email={profile.email} />
      </main>
    </div>
  );
}
