import "./About.css";
import { useLanguage } from "../context/LanguageContext";
import { Link } from "react-router-dom";

export function About() {
  const { t } = useLanguage();

  const projects = [
    {
      name: "Pale Luna",
      kind: "Interactive fiction",
      description: "A text adventure built around choices, strange messages and an unsettling mystery.",
      href: "https://deadsmilegames.itch.io/pale-luna",
    },
    {
      name: "LIGHT",
      kind: "Terminal horror",
      description: "As Operator 07, keep an isolated relay bunker online while The Fade closes in.",
      href: "https://deadsmilegames.itch.io/light",
    },
    {
      name: "Averna",
      kind: "PICO-8 platformer",
      description: "A PICO-8 platformer through ancient ruins, with wall-jumps, fireballs and deadly traps.",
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
          </div>
          <div className="about-page__intro">
            <h1>{t("Text, terminals, traps.")}</h1>
            <p className="about-page__lead">
              {t("Deadsmile Games is an independent studio founded by Lucas Eduardo Duarte Pereira. Its projects move between interactive fiction, terminal horror and PICO-8 platforming. Each one starts with a different idea, then grows through hands-on development, player feedback and revisions after release.")}
            </p>
          </div>
        </div>
      </header>

      <div className="about-page__content">
        <section className="container about-page__statement">
          <p>
            {t("A game changes when someone else gets their hands on it. The devlogs track those changes: a new tutorial, a better menu, control fixes, platform support and another pass at the atmosphere. That's the work, and we keep showing it.")}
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
            <h2>{t("The work between releases.")}</h2>
          </div>
          <div className="about-page__process-copy">
            <p>
              {t("The devlogs record what changes after a build reaches players: control fixes, revised menus, new tutorials, platform support and updates that check their own files before installing. We keep shipping those changes instead of treating a game as finished the moment it goes live.")}
            </p>
            <a href="https://www.instagram.com/teamdeadsmile/" target="_blank" rel="noreferrer">
              {t("Follow the work on Instagram")}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <footer className="about-page__closing">
          <div className="container">
            <h2>{t("Pick a game.")}</h2>
            <Link className="btn btn--primary" to="/games">
              {t("Explore the games")}
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
