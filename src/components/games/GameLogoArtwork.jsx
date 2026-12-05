import { useEffect, useState } from "react";
import { safeImageUrl } from "../../utils/urls";

/**
 * A consistent physical-case treatment for game identity.
 * A game's own transparent logo is preferred; the studio wordmark is the
 * deliberately subdued fallback until a game logo is registered.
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
      <span className="game-case__spine" />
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
        <span className="game-case__shade" />
        <span className="game-case__top-band">
          <span>DEADSMILE GAMES</span>
          <span>VIDEO GAME</span>
        </span>
        <span className="game-case__logo-frame">
          {logo && !logoFailed ? (
            <img
              className="game-case__logo"
              src={logo}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <img
              className="game-case__logo game-case__logo--fallback"
              src="/assets/branding/fullLogo.svg"
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
        </span>
        <span className="game-case__bottom-rule" />
      </div>
    </div>
  );
}
