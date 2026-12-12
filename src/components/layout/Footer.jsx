import { CURRENT_NEWSLETTER_CONSENT_VERSION } from "../../constants/legal";
import { useLanguage } from "../../context/LanguageContext";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faItchIo, faInstagram, faGithub } from "@fortawesome/free-brands-svg-icons";
import { Wheelchair } from "@phosphor-icons/react";
import { api, friendlyErrorMessage } from "../../services/api";

export function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [newsletterConsent, setNewsletterConsent] = useState(false);

  async function subscribe(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await api.post("/newsletter", {
        email: email.trim(),
        consentAccepted: newsletterConsent,
        consentTextVersion: CURRENT_NEWSLETTER_CONSENT_VERSION,
      });
      setMessage("Request received. Check your inbox to confirm your subscription.");
      setEmail("");
      setNewsletterConsent(false);
    } catch (error) {
      setMessage(friendlyErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="MC_globalFooterA studio-footer">
      <section className="MC_globalFooterA_socialStripe">
        <h2>{t("Follow Deadsmile Games")}</h2>
        <ul className="MC_globalFooterA_socialStripe-list" aria-label={t("Social links")}>
          <li><a className="dsFooterSocialLink" href="https://instagram.com/deadsmilegames" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faInstagram} size="lg" /></a></li>
          <li><a className="dsFooterSocialLink" href="https://deadsml.itch.io" aria-label="itch.io" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faItchIo} size="lg" /></a></li>
          <li><a className="dsFooterSocialLink" href="https://github.com/deadsmilegames" aria-label="GitHub" target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faGithub} size="lg" /></a></li>
        </ul>
      </section>

      <div className="MC_globalFooterA_nav-container">
        <div className="MC_globalFooterA_brandinfo">
          <div className="MC_globalFooterA_logo-container">
            <Link to="/" aria-label="Deadsmile Games">
              <img className="MC_globalFooterA_dsBrand" src="/assets/branding/deadsmile-pixel-wordmark.svg" alt="Deadsmile Games" loading="lazy" />
            </Link>
          </div>
          <p className="MC_globalFooterA_copyright">© {new Date().getFullYear()} Deadsmile Games.</p>
          <div className="MC_globalFooterA_newsletter">
            <h2>{t("Stay in the loop")}</h2>
            <p>{t("New games, studio news and the occasional surprise.")}</p>
            <form onSubmit={subscribe}>
              <label htmlFor="newsletter-email">{t("Your email address")}</label>
              <label className="newsletter-consent">
                <input
                  type="checkbox"
                  required
                  checked={newsletterConsent}
                  onChange={(event) => setNewsletterConsent(event.target.checked)}
                  disabled={busy}
                />
                <span>{t("I agree to receive email updates from Deadsmile Games. I can unsubscribe at any time.")}</span>
              </label>
              <div className="newsletter-input">
                <input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <button className="MC_Button MC_Button_Primary MC_Style_Green_5" disabled={busy || !newsletterConsent}>
                  {busy ? t("Sending…") : t("Join us")}
                </button>
              </div>
              <p role="status" aria-live="polite">{t(message)}</p>
              <small>{t("Confirm by email. Unsubscribe whenever you want.")}{" "}<Link to="/privacy">{t("Privacy policy")}</Link></small>
            </form>
          </div>
        </div>

        <div className="MC_globalFooterA_navlists">
          <div className="MC_globalFooterA_navlists-column">
            <section className="MC_globalFooterA_navlists-block">
              <h2>{t("Games")}</h2>
              <ul className="MC_globalFooterA_navlists-list">
                <li><Link to="/games">{t("All games")}</Link></li>
                <li><Link to="/launcher">{t("Launcher")}</Link></li>
                <li><Link to="/library">{t("Your library")}</Link></li>
                <li><Link to="/wishlist">{t("Wishlist")}</Link></li>
              </ul>
            </section>
            <section className="MC_globalFooterA_navlists-block">
              <h2>{t("Community")}</h2>
              <ul className="MC_globalFooterA_navlists-list">
                <li><Link to="/newswire">{t("News")}</Link></li>
                <li><Link to="/videos">{t("Videos")}</Link></li>
                <li><Link to="/soundtracks">{t("Soundtracks")}</Link></li>
                <li><Link to="/about">{t("About Deadsmile Games")}</Link></li>
              </ul>
            </section>
          </div>
          <div className="MC_globalFooterA_navlists-column">
            <section className="MC_globalFooterA_navlists-block">
              <h2>{t("Support")}</h2>
              <ul className="MC_globalFooterA_navlists-list">
                <li><Link to="/support">{t("Support center")}</Link></li>
                <li><a href="mailto:somiarigames@gmail.com">{t("Contact us")}</a></li>
                <li><Link to="/accessibility">{t("Accessibility")}</Link></li>
              </ul>
            </section>
            <section className="MC_globalFooterA_navlists-block">
              <h2>{t("Account")}</h2>
              <ul className="MC_globalFooterA_navlists-list">
                <li><Link to="/login">{t("Sign in")}</Link></li>
                <li><Link to="/register">{t("Create account")}</Link></li>
                <li><Link to="/specialthanks">{t("Special Thanks")}</Link></li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      <div className="MC_globalFooterA_dsBottom">
        <span>© {new Date().getFullYear()} Deadsmile Games</span>
        <nav aria-label={t("Legal")}>
          <Link to="/privacy">{t("Privacy")}</Link>{" · "}
          <Link to="/terms">{t("Terms")}</Link>{" · "}
          <Link to="/cookies">{t("Cookie Policy")}</Link>
        </nav>
        <Link to="/accessibility" className="footer-accessibility-link">
          <Wheelchair size={18} weight="bold" aria-hidden="true" />
          {t("Accessibility")}
        </Link>
      </div>
    </footer>
  );
}
