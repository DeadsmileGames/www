import { useEffect, useState } from "react";
import { safeImageUrl } from "../../utils/urls";

/**
 * Uses the store's game artwork as the card image and shows a registered
 * transparent game logo only when one exists. The studio SVG remains in the
 * site header rather than being repeated as a fallback on every game card.
 */
export function GameLogoArtwork({ game, background, className = "", priority = false }) {
  const backdrop = safeImageUrl(
    background ||
      game?.coverImage ||
      game?.cover_image ||
      game?.heroImage ||
      game?.hero_image,
  );
  const logo = safeImageUrl(game?.logoImage || game?.logo_image);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [logo]);

  return (
    <div className={`game-case ${className}`.trim()} aria-hidden="true">
      <div className="game-case__front">
        {backdrop && (
          <img
            className="game-case__art"
            src={backdrop}
            alt=""
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
        )}
        {logo && !logoFailed && (
          <span className="game-case__logo-frame">
            <img
              className="game-case__logo"
              src={logo}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setLogoFailed(true)}
            />
          </span>
        )}
      </div>
    </div>
  );
}
