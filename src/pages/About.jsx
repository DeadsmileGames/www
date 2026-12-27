import "./About.css";
import { useLanguage } from "../context/LanguageContext";
import { Link } from "react-router-dom";

export function About() {
  const { t } = useLanguage();

  const projects = [
    {
      name: "Pale Luna",
      kind: "Interactive fiction",
      description: "A text-led mystery built around choices, atmosphere and a slow reveal.",
      href: "https://deadsmilegames.itch.io/pale-luna",
    },
    {
      name: "LIGHT",
      kind: "Terminal horror",
      description: "Keep an isolated relay bunker running. The terminal is your interface; the dark is never far away.",
      href: "https://deadsmilegames.itch.io/light",
    },
    {
      name: "Averna",
      kind: "PICO-8 platformer",
      description: "A compact labyrinth of deadly traps and ancient ruins, built around precise movement.",
      href: "https://deadsmilegames.itch.io/averna",
    },
  ];

  return (
    <div className="studio-page about-page">
      <header className="about-page__masthead">
        <div className="container about-page__masthead-inner">
          <div className="about-page__mark">
            <img
              src="https://raw.githubusercontent.com/DeadsmileGames/Gallery/main/kaefbijhkewbjkligfwirebgaaaa.png"
              alt="Deadsmile Games"
              width="850"
            />
            <p>{t("Founded by Lucas Eduardo Duarte Pereira.")}</p>
          </div>
          <div className="about-page__intro">
            <h1>{t("Independent games, built one project at a time.")}</h1>
            <p className="about-page__lead">
              {t("Deadsmile Games is an independent game studio founded by Lucas Eduardo Duarte Pereira. It began with a small project and grew through releases, player feedback and the work of making each next version better.")}
            </p>
          </div>
        </div>
      </header>

      <main className="about-page__content">
        <section className="container about-page__statement">
          <p>
            {t("From Pale Luna's interactive fiction to LIGHT's terminal horror and Averna's PICO-8 platforming, each game starts somewhere different. The common thread is hands-on development: writing the rules, building the systems, shaping the atmosphere and revisiting the details after players get their hands on it.")}
          </p>
        </section>

        <section className="about-page__projects">
          <div className="container">
            <div className="about-page__section-heading">
              <h2>{t("The games")}</h2>
            </div>
            <div className="about-page__project-list">
              {projects.map((project) => (
                <article className="about-page__project" key={project.name}>
                  <div className="about-page__project-title">
                    <h3>{t(project.name)}</h3>
                    <span>{t(project.kind)}</span>
                  </div>
                  <p>{t(project.description)}</p>
                  <a href={project.href} target="_blank" rel="noreferrer">
                    {t("Visit on itch.io")}
                    <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container about-page__process">
          <div className="about-page__process-heading">
            <h2>{t("Development is part of the release.")}</h2>
          </div>
          <div className="about-page__process-copy">
            <p>
              {t("The devlogs show the work between versions: fixes, revised menus, new controls, platform support and the details that only become obvious once people start playing.")}
            </p>
            <a href="https://www.instagram.com/teamdeadsmile/" target="_blank" rel="noreferrer">
              {t("Follow the work on Instagram")}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <footer className="about-page__closing">
          <div className="container">
            <h2>{t("Start with a game.")}</h2>
            <Link className="btn btn--primary" to="/games">
              {t("Explore the games")}
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
