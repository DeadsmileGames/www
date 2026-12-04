import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, friendlyErrorMessage } from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const UPDATE_CATEGORY_LABELS = {
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  security: "Security",
  announcement: "Announcement",
};

function formatDate(value, language) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(date);
}

export function SiteUpdates() {
  const { t, language } = useLanguage();
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/site-updates")
      .then((result) => { if (active) setUpdates(Array.isArray(result) ? result : []); })
      .catch((err) => { if (active) setError(friendlyErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="news-page container">
      <Link to="/" className="back-link">{t("Back")}</Link>
      <header className="news-page__heading">
        <p className="news-detail__eyebrow">Deadsmile Games</p>
        <h1>{t("What’s new")}</h1>
        <p>{t("The latest updates, improvements and announcements from the studio.")}</p>
      </header>
      {loading ? <p role="status">{t("Loading updates…")}</p> : error ? (
        <p className="auth-page__error" role="alert">{error}</p>
      ) : updates.length === 0 ? (
        <section className="support-card"><h2>{t("No updates published yet")}</h2><p>{t("New website and studio updates will appear here.")}</p></section>
      ) : (
        <div className="news-page__grid">
          {updates.map((item) => (
            <article className="news-tile" key={item.id}>
              <p className="news-detail__eyebrow">{item.version ? `v${item.version} · ` : ""}{formatDate(item.published_at, language)} · {t(UPDATE_CATEGORY_LABELS[item.category] || item.category)}</p>
              <h2>{item.title}</h2>
              {item.summary && <p>{item.summary}</p>}
              <div className="news-detail__body">
                {String(item.body || "").split(/\n{2,}/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
