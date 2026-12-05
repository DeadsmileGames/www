import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { CaretRight, X } from "@phosphor-icons/react";
import { trapFocus } from "../../utils/dom";

export function MobileMenu({ open, onClose }) {
  const { t } = useLanguage();
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    return trapFocus(panelRef.current, () => closeRef.current());
  }, [open]);

  const storeLinks = [
    ["/", "store.discover", true],
    ["/games", "store.browse"],
    ["/newswire", "store.news"],
    ["/videos", "nav.videos"],
    ["/soundtracks", "nav.soundtracks"],
    ["/wishlist", "store.wishlist"],
  ];
  const studioLinks = [
    ["/about", "nav.about"],
    ["/launcher", "nav.launcher"],
    ["/support", "nav.support"],
  ];

  const renderLinks = (links) =>
    links.map(([to, key, exact]) => (
      <NavLink
        key={to}
        to={to}
        end={Boolean(exact)}
        onClick={onClose}
        className={({ isActive }) => `mobile-menu__link${isActive ? " is-active" : ""}`}
      >
        <span>{t(key)}</span>
        <CaretRight weight="bold" className="mobile-menu__arrow" />
      </NavLink>
    ));

  return (
    <div
      className={`mobile-menu ${open ? "mobile-menu--open" : ""}`}
      aria-hidden={!open}
      inert={open ? undefined : ""}
    >
      <button
        type="button"
        className="mobile-menu__backdrop"
        onClick={onClose}
        aria-label={t("Close menu")}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div
        className="mobile-menu__panel"
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label={t("Navigation")}
        tabIndex={-1}
        ref={panelRef}
      >
        <div className="mobile-menu__top">
          <span className="mobile-menu__wordmark">DEADSMILE GAMES</span>
          <button
            type="button"
            className="mobile-menu__close"
            onClick={onClose}
            aria-label={t("Close menu")}
          >
            <X weight="bold" />
          </button>
        </div>

        <nav className="mobile-menu__nav" aria-label={t("Primary")}>
          <section className="mobile-menu__group" aria-labelledby="mobile-store-heading">
            <h2 className="mobile-menu__section" id="mobile-store-heading">{t("store.section")}</h2>
            {renderLinks(storeLinks)}
          </section>
          <section className="mobile-menu__group" aria-labelledby="mobile-studio-heading">
            <h2 className="mobile-menu__section" id="mobile-studio-heading">{t("store.studio")}</h2>
            {renderLinks(studioLinks)}
          </section>
        </nav>
      </div>
    </div>
  );
}
