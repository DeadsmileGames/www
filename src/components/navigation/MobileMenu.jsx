import { useEffect, useRef } from "react";
import { NavLink, Link } from "react-router-dom";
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

  const links = [
    ["/", "nav.home"],
    ["/games", "nav.games"],
    ["/launcher", "nav.launcher"],
    ["/newswire", "nav.news"],
    ["/videos", "nav.videos"],
    ["/soundtracks", "nav.soundtracks"],
    ["/about", "nav.about"],
    ["/support", "nav.support"],
  ];

  return (
    <div
      className={`MC_mobileMenuDS ${open ? "MC_mobileMenuDS--open" : ""}`}
      aria-hidden={!open}
      inert={open ? undefined : ""}
    >
      <button
        type="button"
        className="MC_mobileMenuDS_backdrop"
        onClick={onClose}
        aria-label={t("Close menu")}
        tabIndex={open ? 0 : -1}
      />
      <aside
        className="MC_mobileMenuDS_panel"
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label={t("Navigation")}
        tabIndex={-1}
        ref={panelRef}
      >
        <div className="MC_mobileMenuDS_header">
          <Link to="/" onClick={onClose} aria-label="Deadsmile Games">
            <img
              src="https://raw.githubusercontent.com/DeadsmileGames/Gallery/main/kaefbijhkewbjkligfwirebgaaaa.png"
              alt="Deadsmile Games"
            />
          </Link>
          <button type="button" onClick={onClose} aria-label={t("Close menu")}>
            <X size={24} />
          </button>
        </div>
        <nav className="MC_mobileMenuDS_nav" aria-label={t("Primary")}>
          {links.map(([to, key]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `MC_mobileMenuDS_link${isActive ? " is-active" : ""}`
              }
            >
              <span>{t(key)}</span>
              <CaretRight weight="bold" className="MC_mobileMenuDS_arrow" />
            </NavLink>
          ))}
        </nav>
      </aside>
    </div>
  );
}
