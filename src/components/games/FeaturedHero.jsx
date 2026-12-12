import { useLanguage } from "../../context/LanguageContext";
import { AutoLinkText } from "../ui/AutoLinkText";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Pause, Play, Info } from "@phosphor-icons/react";
import { safeImageUrl, safeHttpsUrl } from "../../utils/urls";
import { useOptionalContent } from "../../utils/consent";
import { Skeleton, SkeletonLines } from "../ui/Skeleton";

export const AVERNA_VIDEO_ID = "7huKuYunpPU";
export const HERO_CLIP = { startSeconds: 0, endSeconds: 30 };
export const isAverna = (game) =>
  /^averna$/i.test(String(game?.title || "").trim()) ||
  ["abbyrestlessheart", "abbys-restless-heart", "abby-s-restless-heart"].includes(
    String(game?.slug || "").toLowerCase(),
  );

function supportsPermissionPolicyFeature(feature) {
  const policy = document.permissionsPolicy || document.featurePolicy;
  if (!policy) return false;

  try {
    const features =
      typeof policy.features === "function"
        ? policy.features()
        : typeof policy.allowedFeatures === "function"
          ? policy.allowedFeatures()
          : [];
    return features.includes(feature);
  } catch {
    return false;
  }
}

function BackgroundVideo({ paused }) {
  const { t } = useLanguage();
  const frame = useRef(null);
  const playerRef = useRef(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  useEffect(() => {
    let alive = true;
    let player;
    let timer;
    let iframeLoaded = false;
    let apiReady = Boolean(window.YT?.Player);
    let playerCreated = false;
    const host = frame.current;
    const iframe = document.createElement("iframe");
    const params = new URLSearchParams({
      autoplay: "1",
      mute: "1",
      controls: "0",
      playsinline: "1",
      disablekb: "1",
      fs: "0",
      rel: "0",
      enablejsapi: "1",
      origin: window.location.origin,
      start: String(HERO_CLIP.startSeconds),
      end: String(HERO_CLIP.endSeconds),
    });
    iframe.src = `https://www.youtube-nocookie.com/embed/${AVERNA_VIDEO_ID}?${params}`;
    iframe.title = t("Averna background");
    iframe.tabIndex = -1;
    iframe.setAttribute("aria-hidden", "true");
    if (supportsPermissionPolicyFeature("autoplay")) iframe.allow = "autoplay";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    Object.assign(iframe.style, {
      width: "100%",
      height: "100%",
      border: "0",
      pointerEvents: "none",
    });
    const script = document.createElement("script");
    const previousReady = window.onYouTubeIframeAPIReady;
    function ready() {
      if (
        !alive ||
        !frame.current ||
        !apiReady ||
        !iframeLoaded ||
        playerCreated ||
        !window.YT?.Player
      )
        return;

      playerCreated = true;
      player = new window.YT.Player(iframe, {
        events: {
          onReady(event) {
            if (!alive) return;
            playerRef.current = event.target;
            event.target.mute();
            if (!pausedRef.current) event.target.playVideo();
            else event.target.pauseVideo();
            timer = setInterval(() => {
              if (!alive || pausedRef.current) return;
              if (event.target.getCurrentTime() >= HERO_CLIP.endSeconds - 0.1) {
                event.target.loadVideoById({ videoId: AVERNA_VIDEO_ID, ...HERO_CLIP });
                event.target.mute();
              }
            }, 200);
          },
          onStateChange(event) {
            if (alive && event.data === 0 && !pausedRef.current) {
              event.target.loadVideoById({ videoId: AVERNA_VIDEO_ID, ...HERO_CLIP });
              event.target.mute();
            }
          },
        },
      });
    }
    const onIframeLoad = () => {
      iframeLoaded = true;
      ready();
    };
    iframe.addEventListener("load", onIframeLoad, { once: true });
    host.appendChild(iframe);

    const onReady = () => {
      previousReady?.();
      apiReady = true;
      ready();
    };
    if (apiReady) ready();
    else {
      window.onYouTubeIframeAPIReady = onReady;
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
    return () => {
      alive = false;
      clearInterval(timer);
      playerRef.current = null;
      player?.destroy();
      iframe.removeEventListener("load", onIframeLoad);
      host.replaceChildren();
      script.remove();
      if (window.onYouTubeIframeAPIReady === onReady)
        window.onYouTubeIframeAPIReady = previousReady;
    };
  }, []);
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (paused) player.pauseVideo();
    else {
      player.mute();
      player.playVideo();
    }
  }, [paused]);
  return (
    <div
      ref={frame}
      className="game-hero__background"
      aria-hidden="true"
      style={{ pointerEvents: "none", opacity: 1 }}
    />
  );
}

export function FeaturedHero({
  games,
  status,
  error,
  onRetry,
  onTrailer,
  suspended = false,
}) {
  const { t } = useLanguage();
  const allowed = useOptionalContent();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const featured = games.filter((game) => game.featured);
  const slides = featured.length ? featured : games;
  const selectedIndex = Math.min(index, Math.max(0, slides.length - 1));
  const game = slides[selectedIndex];
  const stopped = paused || interacting || reducedMotion || !visible || suspended;
  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  useEffect(() => {
    if (stopped || slides.length < 2) return;
    const timer = setTimeout(
      () => setIndex((selectedIndex + 1) % slides.length),
      isAverna(game) ? 30000 : 8000,
    );
    return () => clearTimeout(timer);
  }, [selectedIndex, slides.length, stopped, game?.id]);
  const background =
    isAverna(game) || !game
      ? "/assets/games/screenshots/abbys-restless-heart/1.png"
      : safeImageUrl(game.coverImage) ||
        safeImageUrl(game.heroImage) ||
        "/assets/placeholders/game-hero.svg";
  const move = (delta) =>
    setIndex((selectedIndex + delta + slides.length) % slides.length);
  return (
    <section
      id="home"
      className="MC_Hero_FullBleedA MC_Deadsmile_Feature"
      aria-label={t("Featured games")}
      aria-roledescription="carousel"
      style={{ overflow: "hidden" }}
    >
      {background && <picture className="MC_Hero_FullBleedA__bg_picture"><img src={background} className="MC_Hero_FullBleedA__bg" alt="" aria-hidden="true" /></picture>}
      {allowed && !reducedMotion && isAverna(game) && <BackgroundVideo paused={paused} />}
      <div className="MC_Deadsmile_FeatureScrim" aria-hidden="true" />
      <div
        className="container MC_Hero_FullBleedA_Content MC_Hero_FullBleedA_Content_AlignBottom"
        style={{ zIndex: 1 }}
        onMouseEnter={() => setInteracting(true)}
        onMouseLeave={() => setInteracting(false)}
        onFocus={() => setInteracting(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
        }}
      >
        {status === "loading" && (
          <div className="MC_featureCopy">
            <Skeleton style={{ height: 60, width: "65%", marginBottom: 24 }} />
            <SkeletonLines count={2} />
            <div className="studio-actions MC_featureActions MC_featureCarouselControls" style={{ marginTop: 24 }}>
              <Skeleton style={{ height: 48, width: 160 }} />
              <Skeleton style={{ height: 48, width: 160 }} />
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="MC_featureCopy" role="alert">
            <p>{t(error)}</p>
            <button className="MC_Button MC_Button_Secondary btn btn--secondary" onClick={onRetry}>
              {t("Try again")}
            </button>
          </div>
        )}
        {status === "success" && !slides.length && (
          <img
            src="/assets/branding/typo.svg"
            className="hero-logo"
            alt="Deadsmile Games"
          />
        )}
        {game && (
          <article key={game.id || game.slug} className="MC_featureCopy">
            <h1 className="rs-hero__title MC_Heading_1">{game.title}</h1>
            <p className="game-hero__description MC_Paragraph">
              <AutoLinkText>{game.shortDescription}</AutoLinkText>
            </p>
            <div className="studio-actions MC_featureActions">
              <Link
                className="MC_Button MC_Button_Primary MC_Style_Green_5 btn btn--primary"
                to={"/games/" + encodeURIComponent(game.slug || game.id)}
              >
                <Info size={20} aria-hidden="true" />
                {t("Learn more")}
              </Link>
              {(safeHttpsUrl(game.trailerUrl) || isAverna(game)) && (
                <button
                  className="MC_Button MC_Button_Secondary btn btn--secondary"
                  type="button"
                  onClick={() => onTrailer(game)}
                >
                  <Play size={20} aria-hidden="true" />
                  {t("View trailer")}
                </button>
              )}
            </div>
          </article>
        )}
        {slides.length > 0 && (
          <div className="MC_featureCarouselControls">
            <button
              className="btn btn--secondary"
              type="button"
              onClick={() => {
                setPaused(!paused);
                if (paused) setInteracting(false);
              }}
              aria-label={paused ? t("Resume featured games") : t("Pause featured games")}
              aria-pressed={paused}
            >
              {paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            {slides.length > 1 && (
              <>
                <button
                  className="btn btn--secondary"
                  type="button"
                  onClick={() => move(-1)}
                  aria-label={t("Previous game")}
                >
                  <ArrowLeft size={18} />
                </button>
                <span aria-live={stopped ? "polite" : "off"}>
                  {selectedIndex + 1} / {slides.length}
                </span>
                <button
                  className="btn btn--secondary"
                  type="button"
                  onClick={() => move(1)}
                  aria-label={t("Next game")}
                >
                  <ArrowRight size={18} />
                </button>
              </>
            )}
          </div>
        )}

        {slides.length > 1 && (
          <div className="MC_Hero_Thumbnails" role="group" aria-label={t("Choose a featured game")}>
            {slides.slice(0, 4).map((item, position) => {
              const image = safeImageUrl(item.coverImage || item.cover_image) ||
                safeImageUrl(item.heroImage || item.hero_image) ||
                "/assets/placeholders/game-cover.svg";
              return (
                <button key={item.id || item.slug} type="button"
                  className={position === selectedIndex ? "is-active" : ""}
                  aria-label={t("Show featured game {0}", { 0: position + 1 })}
                  aria-pressed={position === selectedIndex}
                  onClick={() => setIndex(position)}>
                  <img src={image} alt="" loading="lazy" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
