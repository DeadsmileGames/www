import { useEffect, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { useLanguage } from "../../context/LanguageContext";

export function productIcon(store) {
  return (
    store?.images
      ?.filter((item) => /(?:square|logo|tile)/i.test(item.purpose) && item.width === item.height)
      .sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url ||
    store?.images?.find((item) => /logo|tile/i.test(item.purpose))?.url
  );
}

export function ProductHero({ title, icon, images = [], enabled = true, children, description, eyebrow, meta = [] }) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [iconFailed, setIconFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const imageKey = images.join("\n");

  useEffect(() => setIconFailed(false), [icon]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = (event) => setReduced(event.matches);
    const visibility = () => setVisible(!document.hidden);
    media.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    setIndex(0);
    setPaused(false);
  }, [title, imageKey]);
  useEffect(() => {
    if (!enabled || images.length < 2 || paused || reduced || !visible) return undefined;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % images.length), 5000);
    return () => window.clearInterval(timer);
  }, [imageKey, images.length, enabled, paused, reduced, visible]);

  const productMark = icon && !iconFailed ? (
    <img src={icon} alt="" className="MC_productHeroB_dsProductIcon" width="88" height="88" onError={() => setIconFailed(true)} />
  ) : null;
  const visibleMeta = Array.isArray(meta) ? meta.filter((item) => typeof item === "string" && item.trim()) : [];

  return (
    <header className="MC_productHeroB MC_Deadsmile_Product">
      <section className="MC_productHeroB_cardContainer" aria-label={t("Screenshots")}>
        <div className="MC_productHeroB_cardContainer_posterImageContainer">
          {images.map((url, position) => (
            <div
              key={url}
              className={position === index
                ? "MC_productHeroB_cardContainer_imgContainer MC_productHeroB_cardContainer_imgContainer-active"
                : "MC_productHeroB_cardContainer_imgContainer"}
            >
              <img src={url} alt="" aria-hidden="true" decoding="async" />
            </div>
          ))}
          {images.length === 0 && <div className="MC_productHeroB_dsMediaPlaceholder" aria-hidden="true" />}
        </div>
        {images.length > 1 && !reduced && (
          <button type="button" className="MC_productHeroB_dsPause"
            aria-label={t(paused ? "Resume background" : "Pause background")}
            aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
            {paused ? <Play size={17} /> : <Pause size={17} />}
            <span>{t(paused ? "Resume background" : "Pause background")}</span>
          </button>
        )}
      </section>
      <div className="MC_productHeroB_formContainer">
        <div className="MC_productHeroB_skuContainer">
          {eyebrow && <p className="MC_productHeroB_dsEyebrow">{eyebrow}</p>}
          <div className="MC_productHeroB_dsIdentity">
            {productMark}
            <h1 className="MC_productHeroB_productTitle">{title}</h1>
          </div>
          {description && <p className="MC_productHeroB_dsDescription">{description}</p>}
          {visibleMeta.length > 0 && (
            <ul className="MC_productHeroB_dsMeta" aria-label={t("Game details")}>
              {visibleMeta.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
          <div className="MC_productHeroB_dsActions">{children}</div>
        </div>
      </div>
    </header>
  );
}
