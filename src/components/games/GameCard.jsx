import { useLanguage } from "../../context/LanguageContext";
import { Link } from "react-router-dom";
import { safeImageUrl } from "../../utils/urls";

export function GameCard({ game, cover }) {
  const { t } = useLanguage();
  const image = safeImageUrl(cover) || safeImageUrl(game.coverImage || game.cover_image) || safeImageUrl(game.heroImage || game.hero_image) || "/assets/placeholders/game-cover.svg";
  const category = game.genres?.[0] || (game.status && game.status !== "released" ? t(game.status) : "");

  return (
    <li className="MC_listingF_gameTile">
      <div className="MC_listingF_container">
        {category && <p className="MC_listingF_category">{category}</p>}
        <Link
          to={`/games/${game.slug}`}
          className="MC_listingF_header"
          aria-label={t("View game") + ": " + game.title}
        >
          <picture>
            <img src={image} alt="" loading="lazy" />
          </picture>
        </Link>
        <div className="MC_listingF_body">
          <div className="MC_listingF_body_content">
            <Link to={`/games/${game.slug}`} className="MC_listingF_header">
              <h2 className="MC_Heading_3">{game.title}</h2>
            </Link>
            {game.genres?.length > 0 && (
              <p className="MC_listingF_description">{game.genres.join(" · ")}</p>
            )}
            <div className="MC_listingF_entitlement_price">
              <Link
                to={`/games/${game.slug}`}
                className="MC_Button MC_Button_Primary MC_Style_Green_5"
              >
                {t("View game")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
