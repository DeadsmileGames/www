import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { CaretRight } from "@phosphor-icons/react";

export function MobileMenu({ open, onClose }) {
  const { t } = useLanguage();
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;

    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeRef.current();
      document.querySelector(".site-header__menu-toggle")?.focus();
    };

    document.addEventListener("keydown", closeOnEscape);
    panelRef.current?.querySelector("a")?.focus({ preventScroll: true });
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const links = [
    ["/", "nav.home"],
    ["/about", "nav.about"],
    ["/games", "nav.games"],
    ["/launcher", "nav.launcher"],
    ["/newswire", "nav.news"],
    ["/videos", "nav.videos"],
    ["/soundtracks", "nav.soundtracks"],
    ["/support", "nav.support"],
  ];

  return (
    <div
      className={`MC_mobileMenuDS${open ? " MC_mobileMenuDS--open" : ""}`}
      aria-hidden={!open}
      inert={open ? undefined : ""}
    >
      <nav
        className="MC_mobileMenuDS_nav"
        id="mobile-navigation"
        aria-label={t("Primary")}
        ref={panelRef}
      >
        {links.map(([to, key], index) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className={({ isActive }) =>
              `MC_mobileMenuDS_link${isActive ? " is-active" : ""}`
            }
            style={{ "--mobile-menu-index": index }}
          >
            <span>{t(key)}</span>
            <CaretRight weight="bold" className="MC_mobileMenuDS_arrow" aria-hidden="true" />
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
