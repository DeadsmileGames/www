import { useEffect, useMemo, useState } from "react";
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
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(date);
}

function groupReleases(updates, language) {
  const groups = new Map();
  for (const item of updates) {
    const date = formatDate(item.published_at, language);
    const key = item.version ? `version:${item.version}` : `date:${item.published_at || item.id}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        version: item.version || "",
        date,
        dateTime: item.published_at || "",
        items: [],
      });
    }
    groups.get(key).items.push(item);
  }
  return [...groups.values()];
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

  const releases = useMemo(() => groupReleases(updates, language), [updates, language]);

  return (
    <main className="news-page container whats-new-page" aria-labelledby="whats-new-heading">
      <Link to="/" className="back-link" aria-label={t("Back to home")}>{t("Back")}</Link>
      <header className="news-page__heading whats-new-page__heading">
        <h1 id="whats-new-heading">{t("What’s new")}</h1>
        <p>{t("The latest updates, improvements and announcements from the studio.")}</p>
      </header>

      {loading ? <p role="status" aria-live="polite">{t("Loading updates…")}</p> : error ? (
        <p className="auth-page__error" role="alert">{error}</p>
      ) : releases.length === 0 ? (
        <section className="support-card support-faq-panel whats-new-page__empty">
          <h2>{t("No updates published yet")}</h2>
          <p>{t("New website and studio updates will appear here.")}</p>
        </section>
      ) : (
        <div className="whats-new-page__releases">
          {releases.map((release) => (
            <section className="whats-new-release" key={release.key} aria-label={release.version ? `Version ${release.version}` : release.date}>
              <header className="whats-new-release__header">
                <h2>{release.version ? `v${release.version}` : release.date}</h2>
                {release.date && (
                  <time dateTime={release.dateTime || undefined}>{release.date}</time>
                )}
              </header>
              <div className="whats-new-release__entries">
                {release.items.map((item) => (
                  <article className="whats-new-entry" key={item.id}>
                    <p className="whats-new-entry__category">
                      {t(UPDATE_CATEGORY_LABELS[item.category] || item.category)}
                    </p>
                    <div className="whats-new-entry__content">
                      <h3>{item.title}</h3>
                      {item.summary && <p className="whats-new-entry__summary">{item.summary}</p>}
                      {String(item.body || "").split(/\n{2,}/).filter(Boolean).map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
