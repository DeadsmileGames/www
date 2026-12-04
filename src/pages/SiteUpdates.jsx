import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, friendlyErrorMessage } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import { safeImageUrl } from "../utils/urls";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { SkeletonNews } from "../components/ui/Skeleton";
import { Reveal } from "../components/ui/Reveal";
import { ArrowUpRight } from "@phosphor-icons/react";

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

function groupReleases(updates, language) {
  const groups = new Map();
  for (const item of updates) {
    const key = item.version || `date:${item.published_at || item.id}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key, version: item.version || "", date: item.published_at || "",
        dateLabel: formatDate(item.published_at, language), items: [],
      });
    }
    groups.get(key).items.push(item);
  }
  return [...groups.values()];
}

export function SiteUpdates() {
  const { t, language } = useLanguage();
  const [updates, setUpdates] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/site-updates")
      .then((result) => {
        if (!active) return;
        setUpdates(Array.isArray(result) ? result : []);
        setStatus("success");
      })
      .catch((err) => {
        if (!active) return;
        setError(friendlyErrorMessage(err));
        setStatus("error");
      });
    return () => { active = false; };
  }, []);

  const releases = useMemo(() => groupReleases(updates, language), [updates, language]);

  return (
    <main className="news-page container whats-new-page" aria-labelledby="whats-new-heading">
      <header className="news-page__heading whats-new-page__heading">
        <p className="news-detail__eyebrow">{t("Studio updates")}</p>
        <h1 id="whats-new-heading">{t("What’s new")}</h1>
        <p>{t("The latest updates, improvements and announcements from the studio.")}</p>
      </header>

      {status === "loading" && <SkeletonNews />}
      {status === "error" && <ErrorState message={error} />}
      {status === "success" && releases.length === 0 && (
        <EmptyState title={t("No release notes yet")} message={t("New releases and studio updates will appear here.")} />
      )}

      {status === "success" && releases.length > 0 && (
        <div className="whats-new-index">
          {releases.map((release, index) => {
            const lead = release.items[0];
            const hero = release.items.flatMap((item) => item.images || [])[0];
            const versionPath = release.version
              ? `/whatsnew/${encodeURIComponent(release.version)}`
              : `/whatsnew/${encodeURIComponent(lead.slug)}`;
            return (
              <Reveal key={release.key} className="whats-new-index__item">
                <article className="news-featured whats-new-release-card">
                  <Link to={versionPath} className="whats-new-release-card__visual" aria-label={t("Read release")}>
                    {hero?.url && safeImageUrl(hero.url) ? (
                      <img src={safeImageUrl(hero.url)} alt={hero.alt || ""} loading={index === 0 ? "eager" : "lazy"} />
                    ) : (
                      <div className="whats-new-release-card__placeholder" aria-hidden="true">
                        <span>{release.version ? `v${release.version}` : "DEADSMILE"}</span>
                      </div>
                    )}
                  </Link>
                  <div className="news-featured__meta">
                    <div className="news-page__date">
                      {release.dateLabel && <time dateTime={release.date}>{release.dateLabel}</time>}
                      <span>{release.items.length} {t(release.items.length === 1 ? "Update" : "Updates")}</span>
                    </div>
                    <h2><Link to={versionPath}>{release.version ? `v${release.version}` : lead.title}</Link></h2>
                    <p>{lead.summary || lead.title}</p>
                    <p className="whats-new-release-card__categories">
                      {[...new Set(release.items.map((item) => t(CATEGORY_LABELS[item.category] || item.category)))].join(" · ")}
                    </p>
                    <Link to={versionPath} className="btn btn--primary">
                      {t("Read release")} <ArrowUpRight weight="bold" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </main>
  );
}
