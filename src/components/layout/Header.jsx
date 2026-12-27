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
  Gear,
  UserCircle,
  SignOut,
  CaretDown,
  MagnifyingGlass,
  List,
  Heart,
  GameController,
  Globe,
  X,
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
    const f = (e) => {
      if (!ref.current?.contains(e.target)) setAccountOpen(false);
      if (!languageRef.current?.contains(e.target)) setLanguageOpen(false);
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
    document.addEventListener("mousedown", f);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", f);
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
    if (searchOpen || mobileOpen) {
      setHeaderHidden(false);
      return undefined;
    }

    let lastScrollY = window.scrollY;
    let downDistance = 0;
    const showAtTop = 100;
    const hideAfterDownScroll = 36;

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);
      const delta = currentScrollY - lastScrollY;

      if (currentScrollY <= showAtTop) {
        downDistance = 0;
        setHeaderHidden(false);
      } else if (delta > 0) {
        downDistance += delta;
        if (downDistance >= hideAfterDownScroll) setHeaderHidden(true);
      } else if (delta < 0) {
        downDistance = 0;
        setHeaderHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [searchOpen, mobileOpen, location.pathname]);

  const links = [
    ["/about", t("nav.about")],
    ["/games", t("nav.games")],
    ["/launcher", t("nav.launcher")],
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
      <header className="site-header">
        <div className={`site-header__inner${headerHidden && !searchOpen && !mobileOpen ? " site-header__inner--hidden" : ""}`}>
          <Link to="/" className="site-header__brand" aria-label="Deadsmile Games">
            <img
              src="https://raw.githubusercontent.com/DeadsmileGames/Gallery/main/kaefbijhkewbjkligfwirebgaaaa.png"
              alt=""
              className="site-header__mark"
            />
          </Link>
          <nav className="site-header__nav" aria-label={t("Primary")}>
            {links.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `site-header__link ${(to.includes("#") ? location.pathname === "/" && location.hash === "#videos" : isActive) ? "is-active" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="site-header__actions">
            <button
              type="button"
              className="site-header__search"
              aria-label={t("nav.search")}
              onClick={() => {
                setMobileOpen(false);
                setAccountOpen(false);
                setLanguageOpen(false);
                onOpenSearch?.();
              }}
            >
              <MagnifyingGlass weight="bold" />
              <span>{t("nav.search")}</span>
            </button>

            {status === "loading" ? (
              <div role="status" aria-label={t("Loading")}>
                <Skeleton style={{ width: 40, height: 40, borderRadius: "50%" }} />
              </div>
            ) : status === "authenticated" ? (
              <div className="site-header__account-wrap" ref={ref}>
                <button
                  type="button"
                  className="site-header__account-pill"
                  onClick={() => {
                    setMobileOpen(false);
                    setLanguageOpen(false);
                    setAccountOpen((v) => !v);
                  }}
                  aria-expanded={accountOpen}
                  aria-label={t("Account menu")}
                >
                  {avatar ? (
                    <img
                      src={avatar}
                      alt=""
                      className="account-avatar"
                      width="32"
                      height="32"
                    />
                  ) : (
                    <UserCircle size={24} weight="bold" aria-hidden="true" />
                  )}
                  <CaretDown weight="bold" size={13} />
                </button>
                <div
                  className={`site-header__dropdown MC_mobileUtilityMenu${accountOpen ? " MC_mobileUtilityMenu--open" : ""}`}
                  aria-hidden={!accountOpen}
                  inert={accountOpen ? undefined : ""}
                >
                  <Link to="/account#account" onClick={() => setAccountOpen(false)} tabIndex={accountOpen ? 0 : -1}>
                    <Gear weight="bold" />
                    {t("Settings")}
                  </Link>
                  {user?.role === "admin" && (
                    <Link to="/admin" onClick={() => setAccountOpen(false)} tabIndex={accountOpen ? 0 : -1}>
                      <List weight="bold" />
                      {t("Admin panel")}
                    </Link>
                  )}
                  <Link
                    to={`/profile/${encodeURIComponent(user.username)}`}
                    onClick={() => setAccountOpen(false)}
                    tabIndex={accountOpen ? 0 : -1}
                  >
                    <UserCircle weight="bold" />
                    {t("My profile")}
                  </Link>
                  <Link to="/library" onClick={() => setAccountOpen(false)} tabIndex={accountOpen ? 0 : -1}>
                    <GameController weight="bold" />
                    {t("Your library")}
                  </Link>
                  <Link to="/wishlist" onClick={() => setAccountOpen(false)} tabIndex={accountOpen ? 0 : -1}>
                    <Heart weight="bold" />
                    {t("Wishlist")}
                  </Link>
                  <hr className="dropdown-divider" />
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={signOut}
                    disabled={signingOut || !accountOpen}
                    aria-busy={signingOut}
                    tabIndex={accountOpen ? 0 : -1}
                  >
                    <SignOut weight="bold" />
                    {t("Log out")}
                  </button>
                </div>}
              </div>
            ) : (
              <Link to="/login" className="site-header__signin" aria-label={t("Sign in")}>
                <UserCircle size={24} weight="bold" />
              </Link>
            )}

            <div className="site-header__account-wrap" ref={languageRef}>
              <button
                type="button"
                className="site-header__account-pill"
                onClick={() => {
                  setMobileOpen(false);
                  setAccountOpen(false);
                  setLanguageOpen((open) => !open);
                }}
                aria-expanded={languageOpen}
                aria-label={t("Change language")}
              >
                <Globe size={24} weight="bold" />
              </button>
              <div
                className={`site-header__dropdown MC_mobileUtilityMenu${languageOpen ? " MC_mobileUtilityMenu--open" : ""}`}
                role="menu"
                aria-label={t("Language")}
                aria-hidden={!languageOpen}
                inert={languageOpen ? undefined : ""}
              >
                {[
                  ["en", "English"],
                  ["es", "Español"],
                  ["pt-BR", "Português (Brasil)"],
                ].map(([value, label], index) => (
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={language === value}
                    key={value}
                    dir="ltr"
                    tabIndex={languageOpen ? 0 : -1}
                    style={{ "--mobile-menu-index": index }}
                    onClick={() => {
                      setLanguage(value);
                      setLanguageOpen(false);
                    }}
                  >
                    <span>{label}</span>
                  </button>
                ))}
              </div>}
            </div>

            <button
              type="button"
              className="site-header__menu-toggle"
              aria-label={t(mobileOpen ? "Close menu" : "Open menu")}
              aria-controls="mobile-navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? <X weight="bold" /> : <List weight="bold" />}
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
