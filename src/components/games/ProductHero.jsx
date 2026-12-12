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

export function ProductHero({
  title,
  icon,
  images = [],
  enabled = true,
  children,
  textOnLeft = false,
  description,
}) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [iconFailed, setIconFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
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
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % images.length),
      5000,
    );
    return () => window.clearInterval(timer);
  }, [imageKey, images.length, enabled, paused, reduced, visible]);

  const titleNode = <h1 className="MC_productHeroB_productTitle">{title}</h1>;
  const productMark = icon && !iconFailed ? (
    <img
      src={icon}
      alt=""
      className="MC_productHeroB_dsProductIcon"
      width="120"
      height="120"
      onError={() => setIconFailed(true)}
    />
  ) : null;

  return (
    <header className="MC_productHeroB MC_Deadsmile_Product">
      <section
        className="MC_productHeroB_cardContainer"
        style={textOnLeft ? { order: 2 } : undefined}
      >
        <div className="MC_productHeroB_cardContainer_posterImageContainer">
          {images.map((url, position) => (
            <div
              key={url}
              className={`MC_productHeroB_cardContainer_imgContainer${position === index % Math.max(images.length, 1) ? " MC_productHeroB_cardContainer_imgContainer-active" : ""}`}
            >
              <img src={url} alt="" aria-hidden="true" decoding="async" />
            </div>
          ))}
        </div>
        {!textOnLeft && titleNode}
        {!textOnLeft && productMark}
        {images.length > 1 && !reduced && (
          <button
            type="button"
            className="MC_Button MC_Button_Secondary"
            aria-label={t(paused ? "Resume background" : "Pause background")}
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
        )}
      </section>
      <div
        className="MC_productHeroB_formContainer"
        style={textOnLeft ? { order: 1 } : undefined}
      >
        <div className="MC_productHeroB_skuContainer">
          {textOnLeft && titleNode}
          {textOnLeft && description && <p>{description}</p>}
          {textOnLeft && productMark}
          {children}
        </div>
      </div>
    </header>
  );
}
