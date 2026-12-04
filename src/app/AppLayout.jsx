import { useLanguage } from "../context/LanguageContext";
import { useGames } from "../hooks/useGames";
import { SkeletonPage } from "../components/ui/Skeleton";
import { Suspense, useEffect, useState } from "react";
import { Link, useLocation, useOutlet } from "react-router-dom";
import { api, friendlyErrorMessage } from "../services/api";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { SearchOverlay } from "../components/search/SearchOverlay";
import { CookieConsent } from "../components/ui/CookieConsent";
import { LegalAcceptanceModal } from "../components/ui/LegalAcceptanceModal";
import { PremiereBanner } from "../components/videos/PremiereBanner";
import { VideoOverlay } from "../components/videos/VideoOverlay";
import { usePremiere } from "../hooks/usePremiere";
import { getReleaseTimestamp } from "../utils/releaseDate";
import { loadMicrosoftStoreCovers } from "../utils/microsoftStoreCover";
import { useServerClock } from "../hooks/useServerClock";

const PUBLIC_PAGE_ROUTES = [
  ["/", "home"], ["/launcher", "launcher"], ["/games", "games"],
  ["/newswire", "newswire"], ["/news", "newswire"], ["/videos", "videos"],
  ["/soundtracks", "soundtracks"], ["/whatsnew", "whatsnew"], ["/new", "whatsnew"],
  ["/careers", "careers"], ["/support", "support"], ["/about", "about"],
  ["/specialthanks", "specialthanks"], ["/search", "search"], ["/presskit", "presskit"],
  ["/privacy", "privacy"], ["/terms", "terms"], ["/cookies", "cookies"],
  ["/accessibility", "accessibility"], ["/wishlist", "wishlist"],
  ["/library", "library"], ["/account", "account"],
];

function resolveSitePageKey(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/profile/")) return "publicProfile";
  if (path.startsWith("/whatsnew/")) return "whatsnew";
  if (path.startsWith("/careers/")) return "careers";
  if (path === "/admin" || path.startsWith("/admin/")) return null;
  if (["/login", "/register", "/verify-email", "/forgot-password", "/reset-password", "/itch-callback"].some((prefix) => path === prefix || path.startsWith(prefix + "/"))) return null;
  if (path.startsWith("/newsletter/")) return null;
  if (path === "/games" || path.startsWith("/games/")) return "games";
  if (path === "/newswire" || path.startsWith("/newswire/") || path === "/news" || path.startsWith("/news/")) return "newswire";
  return PUBLIC_PAGE_ROUTES.find(([route]) => path === route)?.[1] || null;
}

export function AppLayout() {
  const { t } = useLanguage();
  const location = useLocation();
  const pageKey = resolveSitePageKey(location.pathname);
  const [pageAccess, setPageAccess] = useState({ pageKey: null, status: "ready", error: "" });
  const [pageAccessRetry, setPageAccessRetry] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [premiereOpen, setPremiereOpen] = useState(false);
  const bannerClock = useServerClock();
  const [upcomingStoreCover, setUpcomingStoreCover] = useState(null);
  const premiere = usePremiere();
  const { games: gamesNearRelease = [] } = useGames({ limit: 48 });

  const now = bannerClock;
  const monthFromNow = new Date(now ?? 0);
  const currentDay = monthFromNow.getDate();
  monthFromNow.setDate(1);
  monthFromNow.setMonth(monthFromNow.getMonth() + 1);
  const lastDayOfNextMonth = new Date(
    monthFromNow.getFullYear(),
    monthFromNow.getMonth() + 1,
    0,
  ).getDate();
  monthFromNow.setDate(Math.min(currentDay, lastDayOfNextMonth));
  const nextRelease = now === null ? null : gamesNearRelease
    .map((game) => {
      const value = game.releaseDate || game.release_date;
      const timestamp = getReleaseTimestamp(value || "");
      return { game, timestamp };
    })
    .filter(
      (item) =>
        item.game.status !== "released" &&
        Number.isFinite(item.timestamp) &&
        item.timestamp > now &&
        item.timestamp <= monthFromNow.getTime(),
    )
    .sort((a, b) => a.timestamp - b.timestamp)[0] || null;

  const nextReleaseGame = nextRelease?.game || null;

  const nextReleaseGameId = nextReleaseGame?.id;
  const nextReleaseGameSlug = nextReleaseGame?.slug;

  useEffect(() => {
    let cancelled = false;
    setUpcomingStoreCover(null);
    if (!nextReleaseGameSlug) {
      return () => {
        cancelled = true;
      };
    }

    const gameForCover = {
      id: nextReleaseGameId,
      slug: nextReleaseGameSlug,
    };
    void loadMicrosoftStoreCovers([gameForCover], { includeUnknown: true }).then((covers) => {
      if (cancelled) return;
      setUpcomingStoreCover(
        covers.get(String(nextReleaseGameId ?? nextReleaseGameSlug)) || null,
      );
    });

    return () => {
      cancelled = true;
    };
  }, [nextReleaseGameId, nextReleaseGameSlug]);

  const upcomingGameBanner = nextRelease
    ? {
        kind: "game",
        state: "upcoming",
        title: nextRelease.game.title,
        starts_at: new Date(nextRelease.timestamp).toISOString(),
        slug: nextRelease.game.slug,
        thumbnail:
          upcomingStoreCover ||
          nextRelease.game.coverImage ||
          nextRelease.game.cover_image ||
          nextRelease.game.heroImage ||
          nextRelease.game.hero_image ||
          null,
        screenshots: [
          nextRelease.game.heroImage || nextRelease.game.hero_image,
          nextRelease.game.coverImage || nextRelease.game.cover_image,
        ].filter(Boolean),
        heroImage: nextRelease.game.heroImage || nextRelease.game.hero_image || null,
        databaseCoverImage: nextRelease.game.coverImage || nextRelease.game.cover_image || null,
        coverImage: upcomingStoreCover || nextRelease.game.coverImage || nextRelease.game.cover_image || null,
        shortDescription:
          nextRelease.game.shortDescription ||
          nextRelease.game.short_description ||
          nextRelease.game.description ||
          "",
        description: nextRelease.game.shortDescription ||
          nextRelease.game.short_description ||
          nextRelease.game.description ||
          "",
      }
    : null;
  const premiereTimestamp = Date.parse(premiere?.starts_at || "");
  const hasFuturePremiere =
    now !== null &&
    premiere?.state === "upcoming" &&
    Number.isFinite(premiereTimestamp) &&
    premiereTimestamp > now;
  const bannerContent =
    upcomingGameBanner &&
    (!hasFuturePremiere || nextRelease.timestamp < premiereTimestamp)
      ? upcomingGameBanner
      : premiere;

  const isSpecialThanksPage = location.pathname === "/specialthanks";
  const outlet = useOutlet();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!pageKey) {
      setPageAccess({ pageKey: null, status: "ready", error: "" });
      return undefined;
    }
    let active = true;
    setPageAccess({ pageKey, status: "loading", error: "" });
    api.get(`/site-pages/access/${encodeURIComponent(pageKey)}`)
      .then((result) => {
        if (!active) return;
        setPageAccess({ pageKey, status: result?.allowed === false ? "denied" : "ready", error: "" });
      })
      .catch((error) => {
        if (!active) return;
        setPageAccess({ pageKey, status: "error", error: friendlyErrorMessage(error) });
      });
    return () => { active = false; };
  }, [pageKey, pageAccessRetry]);

  useEffect(() => {
    setSearchOpen(false);

    if (location.hash) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      });

      return () => cancelAnimationFrame(frame);
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const canonicalUrl = new URL(location.pathname || "/", window.location.origin).toString();

    const canonical = document.querySelector('link[rel="canonical"]');

    const openGraphUrl = document.querySelector('meta[property="og:url"]');

    canonical?.setAttribute("href", canonicalUrl);
    openGraphUrl?.setAttribute("content", canonicalUrl);
  }, [location.pathname]);

  const isAuthPage = [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ].includes(location.pathname);

  const gateStatus = pageAccess.pageKey === pageKey ? pageAccess.status : pageKey ? "loading" : "ready";
  if (gateStatus !== "ready") {
    const denied = gateStatus === "denied";
    return (
      <main className="site-access-unavailable" aria-labelledby="site-access-title">
        <div className="site-access-unavailable__content">
          <p className="site-access-unavailable__eyebrow">DEADSMILE GAMES</p>
          <h1 id="site-access-title">
            {denied ? t("Oops… we’re still working on this area.") : t("Checking this page…")}
          </h1>
          <p>
            {denied
              ? t("Only administrators can view this page.")
              : gateStatus === "error"
                ? t("We couldn’t verify access to this page. Please try again.")
                : t("Please wait while we verify access.")}
          </p>
          {gateStatus === "error" && (
            <button type="button" className="btn btn--secondary" onClick={() => setPageAccessRetry((value) => value + 1)}>
              {t("Retry")}
            </button>
          )}
          <Link to="/whatsnew" className="btn btn--primary">{t("Back to What’s new")}</Link>
        </div>
      </main>
    );
  }

  return (
    <>
      {!isSpecialThanksPage && (
        <a href="#main-content" className="skip-link">
          {t("Skip to content")}
        </a>
      )}

      {!isSpecialThanksPage && (
        <div className={`premiere-shell ${bannerContent && !isAuthPage ? "premiere-shell--with-banner" : ""}`}>
          {bannerContent && !isAuthPage && (
            <PremiereBanner
              premiere={bannerContent}
              onOpen={() => {
                if (bannerContent.kind !== "game") setPremiereOpen(true);
              }}
            />
          )}
          {!isAuthPage && <Header onOpenSearch={() => setSearchOpen(true)} searchOpen={searchOpen} />}
        </div>
      )}

      <main id="main-content">
        <Suspense fallback={<SkeletonPage path={location.pathname} />}>
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              className="page-transition"
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.2,
                ease: "easeInOut",
              }}
              style={{
                width: "100%",
                minHeight: "65vh",
              }}
            >
              {outlet}
            </m.div>
          </AnimatePresence>
        </Suspense>
      </main>

      {!isAuthPage && !isSpecialThanksPage && <Footer />}

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        hasPremiere={Boolean(bannerContent && !isAuthPage && !isSpecialThanksPage)}
      />

      <VideoOverlay
        videoId={premiereOpen && premiere ? premiere.id : null}
        onClose={() => setPremiereOpen(false)}
      />

      {!isAuthPage && <CookieConsent />}
      <LegalAcceptanceModal />
    </>
  );
}
