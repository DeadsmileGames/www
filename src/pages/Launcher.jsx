import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowsClockwise,
  ArrowRight,
  GameController,
  Lightning,
  Newspaper,
  SlidersHorizontal,
  UserCircle,
  WindowsLogo,
  AndroidLogo,
  AppleLogo,
  LinuxLogo,
  CaretRight,
  Lifebuoy,
} from "@phosphor-icons/react";
import { useLanguage } from "../context/LanguageContext";
import { useContent } from "../hooks/useContent";
import { useGames } from "../hooks/useGames";
import { useMicrosoftStoreCovers } from "../hooks/useMicrosoftStoreCovers";
import { StoreInformation } from "../components/games/StoreInformation";
import { ErrorState } from "../components/ui/ErrorState";
import { Lightbox } from "../components/ui/Lightbox";
import { safeImageUrl } from "../utils/urls";
import { detectRuntimePlatform } from "../utils/launcherPlatform";

const STORE_URL = "https://apps.microsoft.com/detail/9p6p8284v337?hl=pt-BR&gl=BR";
const ANDROID_RELEASES_URL = "https://github.com/DeadsmileGames/mobile-app/releases/latest";
const FALLBACK_SCREENSHOTS = [1, 2, 3, 4, 5, 6].map(
  (index) => "/assets/games/screenshots/abbys-restless-heart/" + index + ".png",
);

function LauncherGameTiles({ games, language, t }) {
  const covers = useMicrosoftStoreCovers(games, { includeUnknown: true });
  const locale = language === "pt-BR" ? "pt-BR" : language === "es" ? "es-ES" : "en-US";

  function priceLabel(game) {
    if (game.isFree === true || Number(game.price_cents) === 0) return t("Free");
    const cents = Number(game.price_cents);
    const currency = typeof game.currency === "string" && /^[A-Z]{3}$/.test(game.currency)
      ? game.currency
      : null;
    if (!Number.isFinite(cents) || !currency) return null;
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
    } catch {
      return null;
    }
  }

  if (!games.length) return <p className="MC_Launcher_Empty">{t("No games are available yet.")}</p>;

  return (
    <ul className="MC_listingF MC_Launcher_GameGrid">
      {games.map((game) => {
        const slug = game.slug || game.id;
        const cover = safeImageUrl(covers[String(game.id ?? game.slug)]) ||
          safeImageUrl(game.coverImage || game.cover_image) ||
          safeImageUrl(game.heroImage || game.hero_image) ||
          "/assets/placeholders/game-cover.svg";
        const price = priceLabel(game);
        return (
          <li className="MC_listingF_gameTile MC_Launcher_GameTile" key={game.id || slug}>
            <div className="MC_listingF_container">
              <Link className="MC_listingF_header" to={"/games/" + encodeURIComponent(slug)}>
                <picture><img src={cover} alt="" loading="lazy" /></picture>
                <h3 className="MC_Heading_4">{game.title}</h3>
              </Link>
              <div className="MC_listingF_body">
                <div className="MC_listingF_body_content">
                  <p className="MC_Launcher_GamePrice">{price || t("View game")}</p>
                  <Link
                    className="MC_Button MC_Button_Primary MC_Style_Green_5"
                    to={"/games/" + encodeURIComponent(slug)}
                  >
                    {t("View game")} <CaretRight size={16} weight="bold" />
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Launcher() {
  const { t, language } = useLanguage();
  const resource = useContent("/launcher");
  const catalog = useGames({ limit: 4 });
  const store = resource.status === "success" ? resource.data : null;
  const [previewIndex, setPreviewIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeTab, setActiveTab] = useState("details");

  const screenshots = useMemo(
    () => (store?.screenshots || [])
      .map((item) => ({ ...item, url: safeImageUrl(item.url) }))
      .filter((item) => item.url),
    [store?.screenshots],
  );
  const screenshotImages = screenshots.map((item) => item.url);
  const heroImages = screenshotImages.length ? screenshotImages : FALLBACK_SCREENSHOTS;
  const heroImage = heroImages[Math.min(previewIndex, heroImages.length - 1)];
  const badgeLocale = { "pt-BR": "pt-br", en: "en-us", es: "es-es" }[language] || "en-us";
  const runtimePlatform = detectRuntimePlatform({
    userAgent: typeof navigator === "undefined" ? "" : navigator.userAgent,
    platform: typeof navigator === "undefined" ? "" : navigator.platform,
    userAgentDataPlatform: typeof navigator === "undefined" ? "" : navigator.userAgentData?.platform || "",
  });

  const resources = [
    { icon: GameController, title: t("Your games in one place"), description: t("Browse your Deadsmile games and open each game's page."), to: "/games" },
    { icon: ArrowsClockwise, title: t("Updates and releases"), description: t("Keep track of game updates and the latest releases."), to: "/newswire" },
    { icon: Lightning, title: t("Launch supported games"), description: t("Open games supported by the Deadsmile Games Launcher."), to: "/library" },
    { icon: SlidersHorizontal, title: t("Settings and help"), description: t("Find setup guidance and help with your launcher."), to: "/support" },
    { icon: UserCircle, title: t("Manage your profile"), description: t("Update your profile and account preferences."), to: "/account" },
    { icon: Newspaper, title: t("News and announcements"), description: t("Read studio news and development updates."), to: "/newswire" },
  ];

  const games = catalog.games || [];
  const description = store?.description ||
    t("One place for your Deadsmile Games library, supported game launches and updates.");

  function renderDownloadAction() {
    if (runtimePlatform === "windows") {
      return (
        <a className="MC_Button MC_Button_Primary MC_Style_Green_5 MC_Launcher_Download"
          href={STORE_URL} aria-label={t("Download for Windows from Microsoft Store")}>
          {t("Download for Windows")} <WindowsLogo size={19} weight="fill" />
        </a>
      );
    }
    if (runtimePlatform === "android") {
      return (
        <a className="MC_Button MC_Button_Primary MC_Style_Green_5 MC_Launcher_Download"
          href={ANDROID_RELEASES_URL} target="_blank" rel="noopener noreferrer">
          {t("Download for Android")} <AndroidLogo size={19} weight="fill" />
        </a>
      );
    }
    if (runtimePlatform === "macos" || runtimePlatform === "linux") {
      return (
        <span className="launcher-page__unavailable" role="status">
          {runtimePlatform === "macos" ? t("Not available on macOS yet") : t("Not available on Linux yet")}
        </span>
      );
    }
    return (
      <div className="MC_Launcher_DownloadOptions">
        <a className="MC_Button MC_Button_Primary MC_Style_Green_5" href={STORE_URL}>
          {t("Windows download")} <WindowsLogo size={17} weight="fill" />
        </a>
        <a className="MC_Button MC_Button_Secondary" href={ANDROID_RELEASES_URL} target="_blank" rel="noopener noreferrer">
          {t("Android APK")} <AndroidLogo size={17} weight="fill" />
        </a>
      </div>
    );
  }

  return (
    <div className="launcher-page MC_Launcher_Page MC_appPage">
      <section className="MC_Launcher_Hero" aria-labelledby="launcher-title">
        <div className="MC_Launcher_Hero_Inner">
          <div className="MC_Launcher_Hero_Copy">
            <p className="MC_Launcher_Eyebrow">{t("Deadsmile Games")}</p>
            <h1 id="launcher-title" className="MC_Heading_1">
              {t("Play all your games with one launcher")}
            </h1>
            <p>{t("Keep your Deadsmile games, updates and supported launches together in one place.")}</p>
            {renderDownloadAction()}
            <p className="MC_Launcher_AltDownload">
              {t("Looking for another version?")}{" "}
              <a href="#launcher-platforms">{t("See platform availability")}</a>
            </p>
          </div>
          <div className="MC_Launcher_Hero_Visual">
            <div className="MC_Launcher_Hero_Screen">
              {heroImage && <img src={heroImage} alt={t("Deadsmile Games Launcher screenshot")} />}
            </div>
            {heroImages.length > 1 && (
              <div className="MC_Launcher_Hero_Thumbnails" aria-label={t("Launcher screenshots")}>
                {heroImages.slice(0, 4).map((image, index) => (
                  <button key={image} type="button"
                    className={index === previewIndex ? "is-active" : ""}
                    aria-label={t("Show screenshot {0}", { 0: index + 1 })}
                    aria-pressed={index === previewIndex}
                    onClick={() => setPreviewIndex(index)}>
                    <img src={image} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {resource.status === "error" && (
        <div className="MC_Launcher_StoreError" role="status">
          <ErrorState message={resource.error} onRetry={resource.retry} />
        </div>
      )}

      <section className="MC_Launcher_Resources" aria-labelledby="launcher-resources-title">
        <div className="MC_Launcher_SectionInner">
          <h2 id="launcher-resources-title" className="MC_Heading_3">{t("Launcher resources")}</h2>
          <ul className="MC_Launcher_ResourceGrid">
            {resources.map(({ icon: Icon, title, description: copy, to }) => (
              <li key={title}>
                <Link to={to}>
                  <span className="MC_Launcher_ResourceIcon"><Icon size={30} weight="regular" /></span>
                  <span className="MC_Launcher_ResourceCopy">
                    <strong>{title}</strong>
                    <small>{copy}</small>
                  </span>
                  <CaretRight className="MC_Launcher_ResourceArrow" size={16} weight="bold" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="MC_Launcher_Games" aria-labelledby="launcher-games-title">
        <div className="MC_Launcher_SectionInner">
          <h2 id="launcher-games-title" className="MC_Heading_2">{t("Explore games")}</h2>
          {catalog.status === "loading" && <div className="MC_Launcher_Loading" role="status">{t("Loading…")}</div>}
          {catalog.status === "error" && <ErrorState message={catalog.error} onRetry={catalog.retry} />}
          {catalog.status === "success" && <LauncherGameTiles games={games} language={language} t={t} />}
        </div>
      </section>

      <section className="MC_Launcher_Details">
        <div className="MC_Launcher_SectionInner">
          <nav className="MC_Launcher_Tabs" role="tablist" aria-label={t("Launcher information")}>
            <button type="button" role="tab" id="launcher-details-tab"
              aria-selected={activeTab === "details"} aria-controls="launcher-details-panel"
              className={activeTab === "details" ? "is-active" : ""}
              onClick={() => setActiveTab("details")}>
              {t("Details")}
            </button>
            <button type="button" role="tab" id="launcher-support-tab"
              aria-selected={activeTab === "support"} aria-controls="launcher-support-panel"
              className={activeTab === "support" ? "is-active" : ""}
              onClick={() => setActiveTab("support")}>
              <Lifebuoy size={17} /> {t("Support")}
            </button>
          </nav>

          {activeTab === "details" ? (
            <div id="launcher-details-panel" className="MC_Launcher_DetailPanel" role="tabpanel" aria-labelledby="launcher-details-tab">
              <section id="launcher-platforms" className="MC_Launcher_PlatformSection">
                <h2 className="MC_Heading_3">{t("Other versions and platforms")}</h2>
                <div className="MC_Launcher_PlatformGrid">
                  <a href={STORE_URL} className="MC_Launcher_PlatformLink">
                    <WindowsLogo size={22} weight="fill" />
                    <span><strong>Windows 10/11</strong><small>{t("Microsoft Store")}</small></span>
                    <ArrowRight size={17} />
                  </a>
                  <a href={ANDROID_RELEASES_URL} target="_blank" rel="noopener noreferrer" className="MC_Launcher_PlatformLink">
                    <AndroidLogo size={22} weight="fill" />
                    <span><strong>Android</strong><small>{t("GitHub release APK")}</small></span>
                    <ArrowRight size={17} />
                  </a>
                  <div className="MC_Launcher_PlatformUnavailable">
                    <AppleLogo size={22} /><span><strong>macOS</strong><small>{t("Not available yet")}</small></span>
                  </div>
                  <div className="MC_Launcher_PlatformUnavailable">
                    <LinuxLogo size={22} /><span><strong>Linux</strong><small>{t("Not available yet")}</small></span>
                  </div>
                </div>
              </section>

              {screenshots.length > 0 && (
                <section className="MC_Launcher_ScreenshotSection">
                  <h2 className="MC_Heading_3">{t("Screenshots")}</h2>
                  <div className="MC_Launcher_ScreenshotGrid">
                    {screenshots.map((item, index) => (
                      <button type="button" key={item.url} onClick={() => setLightboxIndex(index)}
                        aria-label={t("Open screenshot {0}", { 0: index + 1 })}>
                        <img src={item.url} alt={item.caption || t("Screenshot {0}", { 0: index + 1 })} loading="lazy" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section className="MC_Launcher_About">
                <h2 className="MC_Heading_3">{t("About the launcher")}</h2>
                <p>{description}</p>
                {store && <StoreInformation store={store} />}
              </section>

              <section className="MC_Launcher_ExtraResources">
                <h2 className="MC_Heading_3">{t("More Deadsmile resources")}</h2>
                <div>
                  <Link to="/library"><GameController size={20} /> {t("Your library")}</Link>
                  <Link to="/newswire"><Newspaper size={20} /> {t("Newswire")}</Link>
                  <Link to="/support"><Lifebuoy size={20} /> {t("Support center")}</Link>
                </div>
              </section>
            </div>
          ) : (
            <div id="launcher-support-panel" className="MC_Launcher_SupportPanel" role="tabpanel" aria-labelledby="launcher-support-tab">
              <div>
                <h2 className="MC_Heading_3">{t("Need help with the launcher?")}</h2>
                <p>{t("Find help with installation, account access and supported platforms.")}</p>
                <Link className="MC_Button MC_Button_Primary MC_Style_Green_5" to="/support">
                  {t("Open support center")} <CaretRight size={17} />
                </Link>
              </div>
              <div>
                <h3 className="MC_Heading_4">{t("Download sources")}</h3>
                <a href={STORE_URL}>{t("Microsoft Store for Windows")}</a>
                <a href={ANDROID_RELEASES_URL} target="_blank" rel="noopener noreferrer">{t("GitHub releases for Android")}</a>
              </div>
            </div>
          )}
        </div>
      </section>

      {lightboxIndex !== null && (
        <Lightbox
          images={screenshotImages}
          selectedIndex={Math.min(lightboxIndex, screenshotImages.length - 1)}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => setLightboxIndex((index) => (index - 1 + screenshotImages.length) % screenshotImages.length)}
          onNext={() => setLightboxIndex((index) => (index + 1) % screenshotImages.length)}
        />
      )}
    </div>
  );
}
