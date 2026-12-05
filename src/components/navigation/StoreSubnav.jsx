import { NavLink } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { MagnifyingGlass, Heart, CaretDown } from "@phosphor-icons/react";

export function StoreSubnav({ onOpenSearch }) {
  const { t } = useLanguage();
  const links = [
    ["/", "nav.home", true],
    ["/games", "nav.games"],
    ["/newswire", "nav.news"],
    ["/videos", "nav.videos"],
    ["/soundtracks", "nav.soundtracks"],
  ];

  return (
    <nav className="store-subnav" aria-label={t("Store navigation")}>
      <div className="store-subnav__inner">
        <div className="store-subnav__links">
          {links.map(([to, label, exact]) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(exact)}
              className={({ isActive }) => `store-subnav__link${isActive ? " is-active" : ""}`}
            >
              {t(label)}
              {to === "/games" && <CaretDown size={12} weight="bold" aria-hidden="true" />}
            </NavLink>
          ))}
          <NavLink to="/wishlist" className={({ isActive }) => `store-subnav__link store-subnav__wishlist${isActive ? " is-active" : ""}`}>
            <Heart size={16} weight="bold" aria-hidden="true" />
            {t("Wishlist")}
          </NavLink>
        </div>
        <button type="button" className="store-subnav__search" onClick={onOpenSearch} aria-label={t("Search games, news and videos")}>
          <MagnifyingGlass size={17} weight="bold" aria-hidden="true" />
          <span>{t("Search games, news and videos")}</span>
          <kbd>/</kbd>
        </button>
      </div>
    </nav>
  );
}
