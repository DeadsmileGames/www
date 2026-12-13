import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { safeImageUrl } from "../../utils/urls";
import { AutoLinkText } from "../ui/AutoLinkText";
import { getReleaseTimestamp } from "../../utils/releaseDate";
import { useServerClock } from "../../hooks/useServerClock";

export function GameCoverPanel({ game, cover, children }) {
  const { t } = useLanguage();
  const clockNow = useServerClock();
  const releaseTimestamp = getReleaseTimestamp(game.releaseDate || game.release_date || "");
  const releaseReached = clockNow !== null && Number.isFinite(releaseTimestamp) && releaseTimestamp <= clockNow;
  const preorderLocked = Boolean(
    game.preorderLocked &&
    game.status !== "released" &&
    !(game.status === "in_development" && releaseReached)
  );
  const releaseCountdownAvailable =
    clockNow !== null && preorderLocked && Number.isFinite(releaseTimestamp) && releaseTimestamp > clockNow;
  const remaining = releaseCountdownAvailable ? Math.max(0, releaseTimestamp - clockNow) : 0;
  const countdown = [
    Math.floor(remaining / 86400000),
    Math.floor((remaining % 86400000) / 3600000),
    Math.floor((remaining % 3600000) / 60000),
    Math.floor((remaining % 60000) / 1000),
  ];
  const image = safeImageUrl(cover || game.coverImage || game.cover_image || game.heroImage || game.hero_image);
  const slug = game.slug || game.id;
  const description = game.shortDescription || game.short_description || game.description || t("No description available.");
  const category = game.genres?.[0] || (game.status && game.status !== "released" ? t(game.status) : "");

  return (
    <li className="MC_listingF_gameTile">
      <div className="MC_listingF_container MC_Deadsmile_GameCard">
        {category && <p className="MC_listingF_category">{category}</p>}
        <Link
          to={`/games/${encodeURIComponent(slug)}`}
          className="MC_listingF_header"
          aria-label={t("View game") + ": " + game.title}
        >
          <picture>
            <img
              className="MC_listingF_dsCover"
              src={image || "/assets/placeholders/game-cover.svg"}
              alt=""
              loading="lazy"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/assets/placeholders/game-cover.svg";
              }}
            />
          </picture>
          <h2 className="MC_Heading_4">{game.title}</h2>
        </Link>
        <div className="MC_listingF_body">
          <div className="MC_listingF_body_content">
            <div className="MC_listingF_description">
              <AutoLinkText>{description}</AutoLinkText>
            </div>
            {preorderLocked && (
              <div className="MC_listingF_dsCountdown" role="status">
                <strong>{t("Free registration reserved")}</strong>
                {releaseCountdownAvailable ? (
                  <p>
                    {t("Download unlocks in")} {countdown[0]}d{" "}
                    {String(countdown[1]).padStart(2, "0")}h{" "}
                    {String(countdown[2]).padStart(2, "0")}m{" "}
                    {String(countdown[3]).padStart(2, "0")}s
                  </p>
                ) : (
                  <p>
                    {clockNow === null
                      ? t("Syncing official time…")
                      : t("Download becomes available when the game is released.")}
                  </p>
                )}
              </div>
            )}
            <div className="MC_listingF_entitlement_price">
              <div className="MC_listingF_dsActions">
                <Link
                  to={`/games/${encodeURIComponent(slug)}`}
                  className="MC_Button MC_Button_Primary MC_Style_Green_5"
                >
                  {t("View game")}
                </Link>
                <Link
                  to={`/games/${encodeURIComponent(slug)}/latest`}
                  className="MC_listingF_dsNewsLink"
                >
                  {t("Latest news")}
                </Link>
              </div>
            </div>
          </div>
        </div>
        {children}
      </div>
    </li>
  );
}
