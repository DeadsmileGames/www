import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../ui/Toast";
import { friendlyErrorMessage } from "../../services/api";
import { Skeleton } from "../ui/Skeleton";
import { MobileMenu } from "../navigation/MobileMenu";
import { safeImageUrl } from "../../utils/urls";
import {
  Gear, UserCircle, SignOut, CaretDown, MagnifyingGlass, List, Heart,
  GameController, Globe,
} from "@phosphor-icons/react";

export function Header({ onOpenSearch, searchOpen = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const ref = useRef(null);
  const languageRef = useRef(null);
  const { user, status, logout } = useAuth();
  const avatar = status === "authenticated" ? safeImageUrl(user?.avatarUrl) : null;
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { push } = useToast();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const outside = (event) => {
      if (!ref.current?.contains(event.target)) setAccountOpen(false);
      if (!languageRef.current?.contains(event.target)) setLanguageOpen(false);
    };
    const key = (event) => {
      if (event.key !== "Escape") return;
      if (accountOpen) {
        setAccountOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
      if (languageOpen) {
        setLanguageOpen(false);
        languageRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [accountOpen, languageOpen]);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setLanguageOpen(false);
    setHeaderHidden(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (location.pathname === "/account" || searchOpen || mobileOpen) {
      setHeaderHidden(false);
      return undefined;
    }
    let lastScrollY = window.scrollY;
    let downDistance = 0;
    const handleScroll = () => {
      const current = Math.max(0, window.scrollY);
      const delta = current - lastScrollY;
      if (current <= 100) {
        downDistance = 0;
        setHeaderHidden(false);
      } else if (delta > 0) {
        downDistance += delta;
        if (downDistance >= 36) setHeaderHidden(true);
      } else if (delta < 0) {
        downDistance = 0;
        setHeaderHidden(false);
      }
      lastScrollY = current;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [searchOpen, mobileOpen, location.pathname]);

  const links = [
    ["/games", t("nav.games")],
    ["/about", t("nav.about")],
    ["/newswire", t("nav.news")],
    ["/videos", t("nav.videos")],
    ["/soundtracks", t("nav.soundtracks")],
    ["/support", t("nav.support")],
  ];

  async function signOut() {
    setAccountOpen(false);
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      push(friendlyErrorMessage(error), "error");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <header className={`MC_globalHeaderDS MC_globalHeader_sticky${headerHidden && !searchOpen && !mobileOpen ? " MC_globalHeaderDS--hidden" : ""}`}>
        <div className="MC_globalHeaderA">
          <div className="MC_globalHeaderA_ctr">
            <div className="MC_globalHeaderA_nmCtr MC_globalHeaderA_nmCtr_centerAligned">
              <div className="MC_globalHeaderA_nmCtr_logoContainer">
                <Link to="/" className="MC_globalHeaderA_nmCtr_logo" aria-label="Deadsmile Games">
                  <img src="/assets/branding/deadsmile-pixel-wordmark.svg" alt="Deadsmile Games" />
                </Link>
              </div>

              <nav className="MC_globalHeaderA_nmCtr_primaryNav" aria-label={t("Primary")}>
                <ul>
                  {links.map(([to, label]) => (
                    <li key={to}>
                      <NavLink
                        to={to}
                        className={({ isActive }) => `MC_globalHeaderA_navLink MC_Glyph_Link_A${isActive ? " is-active" : ""}`}
                      >
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav className="MC_globalHeaderA_nmCtr_secondaryNav" aria-label={t("Account and tools")}>
                <ul>
                  <li>
                    <Link
                      to="/launcher"
                      className="MC_Button MC_Button_Hero MC_Button_Primary MC_Style_Green_5 MC_Glyph_Link_A"
                    >
                      {t("nav.launcher")}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="MC_globalHeaderA_searchButton MC_globalHeaderA_searchGlyph"
                      aria-label={t("nav.search")}
                      onClick={onOpenSearch}
                    >
                      <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
                    </button>
                  </li>

                  {status === "loading" ? (
                    <li role="status" aria-label={t("Loading")}>
                      <Skeleton style={{ width: 32, height: 32, borderRadius: "50%" }} />
                    </li>
                  ) : status === "authenticated" ? (
                    <li className="MC_globalHeaderA_accountWrap" ref={ref}>
                      <button
                        type="button"
                        className="MC_globalHeaderA_accountGlyph"
                        onClick={() => setAccountOpen((value) => !value)}
                        aria-expanded={accountOpen}
                        aria-haspopup="menu"
                        aria-label={t("Account menu")}
                      >
                        {avatar ? (
                          <img src={avatar} alt="" className="account-avatar" width="28" height="28" />
                        ) : (
                          <UserCircle size={21} aria-hidden="true" />
                        )}
                        <span className="MC_globalHeaderA_topNav_text">{t("Account")}</span>
                        <CaretDown size={12} aria-hidden="true" />
                      </button>
                      <div
                        className="MC_globalHeaderA_accountMenu"
                        aria-hidden={!accountOpen}
                        hidden={!accountOpen}
                      >
                        <ul role="menu">
                          <li><Link role="menuitem" to="/account#account" onClick={() => setAccountOpen(false)}><Gear size={17} />{t("Settings")}</Link></li>
                          {user?.role === "admin" && <li><Link role="menuitem" to="/admin" onClick={() => setAccountOpen(false)}><List size={17} />{t("Admin panel")}</Link></li>}
                          <li><Link role="menuitem" to={`/profile/${encodeURIComponent(user.username)}`} onClick={() => setAccountOpen(false)}><UserCircle size={17} />{t("My profile")}</Link></li>
                          <li><Link role="menuitem" to="/library" onClick={() => setAccountOpen(false)}><GameController size={17} />{t("Your library")}</Link></li>
                          <li><Link role="menuitem" to="/wishlist" onClick={() => setAccountOpen(false)}><Heart size={17} />{t("Wishlist")}</Link></li>
                          <li><button role="menuitem" type="button" onClick={signOut} disabled={signingOut} aria-busy={signingOut}><SignOut size={17} />{t("Log out")}</button></li>
                        </ul>
                      </div>
                    </li>
                  ) : (
                    <li>
                      <Link to="/login" className="MC_globalHeaderA_accountGlyph" aria-label={t("Sign in")}>
                        <UserCircle size={20} />
                        <span className="MC_globalHeaderA_topNav_text">{t("Sign in")}</span>
                      </Link>
                    </li>
                  )}

                  <li className="MC_globalHeaderA_accountWrap" ref={languageRef}>
                    <button
                      type="button"
                      className="MC_globalHeaderA_languageButton"
                      onClick={() => setLanguageOpen((open) => !open)}
                      aria-expanded={languageOpen}
                      aria-haspopup="menu"
                      aria-label={t("Change language")}
                    >
                      <Globe size={18} />
                    </button>
                    {languageOpen && (
                      <div className="MC_globalHeaderA_dsDropdown" role="menu" aria-label={t("Language")}>
                        {[
                          ["en", "English"],
                          ["es", "Español"],
                          ["pt-BR", "Português (Brasil)"],
                        ].map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            role="menuitemradio"
                            aria-checked={language === value}
                            onClick={() => {
                              setLanguage(value);
                              setLanguageOpen(false);
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                </ul>
              </nav>

              <button
                type="button"
                className="MC_globalHeaderA_menuToggleDS"
                aria-label={t("Open menu")}
                aria-controls="mobile-navigation"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((open) => !open)}
              >
                <List size={23} />
              </button>
            </div>
          </div>
        </div>
      </header>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
