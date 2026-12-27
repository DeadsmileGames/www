import { useLanguage } from "../context/LanguageContext";
import { Reveal } from "../components/ui/Reveal";
import { Link } from "react-router-dom";

export function About() {
  const { t } = useLanguage();

  return (
    <div className="about-editorial">
      <header className="about-editorial__intro">
        <div className="container">
          <Reveal>
            <p className="about-editorial__eyebrow">{t("Independent game studio")}</p>
            <img
              className="about-editorial__logo"
              src="/assets/branding/fullLogo.svg"
              alt="Deadsmile Games"
              width="420"
              height="140"
            />
            <h1>{t("We make games that leave a mark.")}</h1>
            <p className="about-editorial__lead">
              {t("Deadsmile Games is an independent studio creating distinctive worlds, thoughtful challenges and experiences worth remembering.")}
            </p>
          </Reveal>
        </div>
      </header>

      <main className="about-editorial__main">
        <section className="about-editorial__work" aria-labelledby="about-work-title">
          <div className="container">
            <Reveal>
              <div className="about-editorial__section-heading">
                <p className="about-editorial__eyebrow">{t("A look inside our worlds")}</p>
                <h2 id="about-work-title">{t("Different worlds. One point of view.")}</h2>
              </div>
            </Reveal>

            <Reveal>
              <article className="about-project about-project--averna">
                <Link className="about-project__image-link" to="/games/averna" aria-label={t("Discover Averna")}>
                  <img
                    src="/assets/games/screenshots/abbys-restless-heart/1.png"
                    alt={t("Averna — a scene from the game")}
                    loading="lazy"
                    width="1280"
                    height="720"
                  />
                </Link>
                <div className="about-project__copy">
                  <p className="about-editorial__eyebrow">{t("Our games")}</p>
                  <h3>Averna</h3>
                  <p>{t("A labyrinth of ancient ruins and deadly traps, built around exploration, precision and discovery.")}</p>
                  <Link className="about-editorial__text-link" to="/games/averna">
                    {t("Discover Averna")} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            </Reveal>

            <Reveal>
              <article className="about-project about-project--light">
                <Link className="about-project__image-link" to="/games/light" aria-label={t("Discover Light")}>
                  <img
                    src="/assets/games/screenshots/light/1.png"
                    alt={t("Light — a scene from the game")}
                    loading="lazy"
                    width="1280"
                    height="720"
                  />
                </Link>
                <div className="about-project__copy">
                  <p className="about-editorial__eyebrow">{t("A different kind of journey")}</p>
                  <h3>Light</h3>
                  <p>{t("A compact PICO-8 adventure shaped by atmosphere, experimentation and the feeling of finding your way.")}</p>
                  <Link className="about-editorial__text-link" to="/games/light">
                    {t("Discover Light")} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>
        </section>

        <section className="about-editorial__story">
          <div className="container about-editorial__story-inner">
            <Reveal>
              <p className="about-editorial__eyebrow">{t("Why we create")}</p>
              <h2>{t("A small studio, driven by curiosity and care.")}</h2>
            </Reveal>
            <Reveal>
              <div className="about-editorial__story-copy">
                <p>{t("Deadsmile Games began with a personal desire to make games independently and give each project its own identity. We start with a feeling, then shape the mechanics, characters and places around it.")}</p>
                <p>{t("We believe a game can be more than a moment of distraction. It can challenge you, surprise you and stay in your memory long after you put the controller down.")}</p>
                <p>{t("As an independent studio, we keep learning with every release. Player feedback and the community around our games help us see what can be better and what deserves to grow.")}</p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="about-editorial__contact">
          <div className="container">
            <Reveal>
              <p className="about-editorial__eyebrow">{t("Stay in touch")}</p>
              <h2>{t("The next story is still being written.")}</h2>
              <p>{t("Follow our work, explore our games or get in touch. We'd love to hear from you.")}</p>
              <div className="about-editorial__actions">
                <Link className="btn btn--primary" to="/games">{t("Explore our games")}</Link>
                <a className="about-editorial__text-link" href="mailto:deadsmilegames@gmail.com">
                  {t("Contact the studio")} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
    </div>
  );
}
