import { ProductHero, productIcon } from './ProductHero';
import { safeImageUrl } from '../../utils/urls';

export function GameHero({ game, children }) {
  const screenshots = [...new Set((game.screenshots || []).map(safeImageUrl).filter(Boolean))];
  const background = safeImageUrl(game.heroImage) || safeImageUrl(game.coverImage);
  const icon = safeImageUrl(game.logoImage || game.logo_image) || safeImageUrl(productIcon(game.microsoftStore)) || "/assets/branding/fullLogo.svg";
  return <ProductHero title={game.title} icon={icon} images={screenshots.length ? screenshots : background ? [background] : []}>{children}</ProductHero>;
}
