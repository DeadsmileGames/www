import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Reveal } from "../components/ui/Reveal";
import "../styles/about.css";

export function About() {
  const { t } = useLanguage();

  return (
    <div className="studio-about">
      <header className="studio-about__intro">
        <div className="container studio-about__intro-inner">
          <Reveal>
            <p className="studio-about__eyebrow">{t("Independent game studio")}</p>
            <h1>{t("Create Worlds. Explore beyond.")}</h1>
            <p className="studio-about__lead">
              {t(
                "Deadsmile Games was founded by Lucas Eduardo Duarte Pereira with a simple idea: build games that become part of people's lives, not just something they finish and forget.",
              )}
            </p>
          </Reveal>

          <div className="studio-about__wordmark">
            <img
              src="/assets/branding/fullLogo.svg"
              alt="Deadsmile Games"
              width="420"
              height="140"
            />
          </div>
        </div>
      </header>

      <section className="studio-about__work" aria-labelledby="studio-about-work-title">
        <div className="container">
          <Reveal>
            <div className="studio-about__section-head">
              <p className="studio-about__eyebrow">{t("Our games")}</p>
              <h2 id="studio-about-work-title">
                {t("Different worlds. One point of view.")}
              </h2>
            </div>
          </Reveal>

          <Reveal>
            <article className="studio-about__project studio-about__project--averna">
              <Link
                className="studio-about__project-image studio-about__project-image--primary"
                to="/games"
                aria-label={t("Discover Averna")}
              >
                <img
                  src="/assets/games/screenshots/abbys-restless-heart/1.png"
                  alt={t("Averna — a scene from the game")}
                  width="1080"
                  height="1080"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </Link>

              <div className="studio-about__project-copy">
                <h3>Averna</h3>
                <p>
                  {t(
                    "A labyrinth of ancient ruins and deadly traps, built around exploration, precision and discovery.",
                  )}
                </p>
                <Link className="studio-about__link" to="/games">
                  {t("Discover Averna")} <span aria-hidden="true">↗</span>
                </Link>
              </div>

              <div className="studio-about__project-image studio-about__project-image--secondary">
                <img
                  src="/assets/games/screenshots/abbys-restless-heart/2.png"
                  alt={t("A second glimpse into Averna")}
                  width="1080"
                  height="1080"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          </Reveal>

          <Reveal>
            <article className="studio-about__project studio-about__project--reverse studio-about__project--light">
              <Link
                className="studio-about__project-image studio-about__project-image--primary"
                to="/games"
                aria-label={t("Discover Light")}
              >
                <img
                  src="/assets/games/screenshots/light/1.png"
                  alt={t("Light — a scene from the game")}
                  width="935"
                  height="628"
                  loading="lazy"
                  decoding="async"
                />
              </Link>

              <div className="studio-about__project-copy">
                <p className="studio-about__eyebrow">
                  {t("A different kind of journey")}
                </p>
                <h3>Light</h3>
                <p>
                  {t(
                    "A compact PICO-8 adventure shaped by atmosphere, experimentation and the feeling of finding your way.",
                  )}
                </p>
                <Link className="studio-about__link" to="/games">
                  {t("Discover Light")} <span aria-hidden="true">↗</span>
                </Link>
              </div>

              <div className="studio-about__project-image studio-about__project-image--secondary">
                <img
                  src="/assets/games/screenshots/light/2.png"
                  alt={t("A second glimpse into Light")}
                  width="935"
                  height="628"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="studio-about__story" aria-labelledby="studio-about-story-title">
        <div className="container studio-about__story-inner">
          <Reveal>
            <p className="studio-about__eyebrow">{t("Why we create")}</p>
            <h2 id="studio-about-story-title">
              {t("A small studio, driven by curiosity and care.")}
            </h2>
          </Reveal>

          <Reveal>
            <div className="studio-about__story-copy">
              <p>
                {t(
                  "What started as a personal vision became a studio focused on worlds with feeling, challenge and memory. Deadsmile exists to create games that players carry with them: stories they talk about, mechanics they learn deeply, and moments that feel personal.",
                )}
              </p>
              <p>
                {t(
                  "The studio is led by people: the fans, players and community around each project. Their feedback, patience, theories and love for the games shape what Deadsmile becomes next.",
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="studio-about__contact" aria-labelledby="studio-about-contact-title">
        <div className="container">
          <Reveal>
            <p className="studio-about__eyebrow">{t("Stay in touch")}</p>
            <h2 id="studio-about-contact-title">
              {t("The next story is still being written.")}
            </h2>
            <p className="studio-about__contact-lead">
              {t(
                "Follow our work, explore our games or get in touch. We'd love to hear from you.",
              )}
            </p>
          </Reveal>

          <div className="studio-about__contact-grid">
            <div>
              <h3>{t("General enquiries")}</h3>
              <a className="studio-about__link" href="mailto:somiarigames@gmail.com">
                somiarigames@gmail.com
              </a>
            </div>

            <div>
              <h3>{t("Player support")}</h3>
              <Link className="studio-about__link" to="/support">
                {t("Visit support")} <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div>
              <h3>{t("Follow our work")}</h3>
              <div className="studio-about__socials">
                <a
                  href="https://instagram.com/deadsmilegames"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="https://deadsml.itch.io"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  itch.io <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="https://github.com/deadsmilegames"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
