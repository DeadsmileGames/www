import { useLanguage } from "../../context/LanguageContext";
import { Link } from "react-router-dom";
import { GameLogoArtwork } from "./GameLogoArtwork";

export function GameCard({ game, cover }) {
  const { t } = useLanguage();
  return (
    <Link to={`/games/${game.slug}`} className="game-card">
      <div className="game-card__image-wrap">
        <GameLogoArtwork game={game} background={cover} className="game-card__artwork" />
        {game.status && game.status !== "released" && (
          <span className="game-card__badge">{t(game.status)}</span>
        )}
      </div>
      <h3 className="game-card__title">{game.title}</h3>
      {game.genres?.length > 0 && (
        <p className="game-card__meta">{game.genres.join(" · ")}</p>
      )}
    </Link>
  );
}
