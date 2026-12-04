import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, friendlyErrorMessage } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { safeImageUrl } from "../utils/urls";
import { ErrorState } from "../components/ui/ErrorState";
import { SkeletonNews } from "../components/ui/Skeleton";
import { Reveal } from "../components/ui/Reveal";

const CATEGORY_LABELS = {
  added: "Added", changed: "Changed", fixed: "Fixed",
  security: "Security", announcement: "Announcement",
};

function formatDate(value, language) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(date);
}

export function SiteUpdateVersion() {
  const { version } = useParams();
  const { t, language } = useLanguage();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setError("");
    api.get(`/site-updates/release/${encodeURIComponent(version)}`)
      .then((result) => Array.isArray(result) && result.length ? result : api.get(`/site-updates/${encodeURIComponent(version)}`).then((item) => item ? [item] : []))
      .catch((err) => {
        if (err?.status !== 404) throw err;
        return api.get(`/site-updates/${encodeURIComponent(version)}`).then((item) => item ? [item] : []);
      })
      .then((result) => {
        if (!active) return;
        setItems(Array.isArray(result) ? result : []);
        setStatus("success");
      })
      .catch((err) => {
        if (!active) return;
        setError(friendlyErrorMessage(err));
        setStatus("error");
      });
    return () => { active = false; };
  }, [version]);

  if (status === "loading") return <main className="news-detail container whats-new-version"><SkeletonNews detail /></main>;
  if (status === "error" || !items.length) {
    return (
      <main className="news-detail container whats-new-version">
        <Link to="/whatsnew" className="back-link">{t("Back to What’s new")}</Link>
        <ErrorState message={error || t("Release not found.")} />
      </main>
    );
  }

  const latestDate = items.map((item) => item.published_at).filter(Boolean).sort().at(-1);
  return (
    <main className="news-detail container whats-new-version" aria-labelledby="release-title">
      <Link to="/whatsnew" className="back-link">{t("Back to What’s new")}</Link>
      <Reveal>
        <header className="news-detail__header whats-new-version__header">
          <p className="news-detail__eyebrow">{t("Release notes")}</p>
          <h1 id="release-title">{items[0].version ? `v${items[0].version}` : items[0].title}</h1>
          {latestDate && <time dateTime={latestDate}>{formatDate(latestDate, language)}</time>}
          {items[0].summary && <p className="news-detail__lead">{items[0].summary}</p>}
        </header>
      </Reveal>
      <div className="whats-new-version__entries">
        {items.map((item) => (
          <Reveal key={item.id}>
            <article className="whats-new-version__entry">
              <p className="whats-new-entry__category">{t(CATEGORY_LABELS[item.category] || item.category)}</p>
              <h2>{item.title}</h2>
              {item.summary && <p className="whats-new-version__summary">{item.summary}</p>}
              <div className="whats-new-version__body">
                {String(item.body || "").split(/\n{2,}/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </div>
              {Array.isArray(item.images) && item.images.length > 0 && (
                <div className="whats-new-gallery">
                  {item.images.map((image, index) => {
                    const src = safeImageUrl(image.url);
                    if (!src) return null;
                    return (
                      <figure className="whats-new-gallery__item" key={image.url + index}>
                        <img src={src} alt={image.alt || ""} loading="lazy" />
                        {image.caption && <figcaption>{image.caption}</figcaption>}
                      </figure>
                    );
                  })}
                </div>
              )}
            </article>
          </Reveal>
        ))}
      </div>
      <div className="whats-new-version__footer">
        <Link to="/whatsnew" className="btn btn--secondary">{t("Back to What’s new")}</Link>
      </div>
    </main>
  );
}
