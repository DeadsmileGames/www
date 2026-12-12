import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  UserCircle,
  GameController,
  Heart,
  MonitorPlay,
  Gear,
  Lifebuoy,
  X,
  List,
  CaretRight,
} from "@phosphor-icons/react";
import { useGames } from "../hooks/useGames";
import { GameGrid } from "../components/games/GameGrid";
import { SkeletonGameGrid } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Button } from "../components/ui/Button";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../hooks/useAuth";
import { safeImageUrl } from "../utils/urls";

const PAGE_SIZE = 12;

export function Games() {
  const { t } = useLanguage();
  const { user, status } = useAuth();
  const [page, setPage] = useState(1);
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const { status: catalogStatus, games, pagination, error, retry } = useGames({
    page,
    limit: PAGE_SIZE,
  });
  const avatar = safeImageUrl(user?.avatarUrl);

  const navigation = [
    { to: "/games", label: t("All games"), icon: GameController, end: true },
    { to: "/launcher", label: t("Launcher"), icon: MonitorPlay },
    { to: "/library", label: t("Your library"), icon: GameController },
    { to: "/wishlist", label: t("Wishlist"), icon: Heart },
  ];
  const accountNavigation = [
    { to: "/account", label: t("Account"), icon: Gear },
    { to: "/support", label: t("Support"), icon: Lifebuoy },
  ];

  function renderNavigation(items) {
    return items.map(({ to, label, icon: Icon, end }) => (
      <li className="side-navigation__list-item" key={to}>
        <NavLink to={to} end={end} onClick={() => setMobileNavigationOpen(false)}
          className={({ isActive }) => isActive ? "activeLink" : ""}>
          <Icon size={20} weight="regular" />
          <span className="side-nav-link__link-text">{label}</span>
          <CaretRight size={15} />
        </NavLink>
      </li>
    ));
  }

  return (
    <div className="MC_Games_Page MC_appPage">
      <div className="layout__mobile-navigation-bar">
        <span className="mobile-navigation-bar__breadcrumb">{t("All games")}</span>
        <button type="button" className="mobile-navigation-bar__navigation-toggle"
          aria-expanded={mobileNavigationOpen} aria-controls="games-side-navigation"
          aria-label={t("Open navigation")}
          onClick={() => setMobileNavigationOpen((open) => !open)}>
          {mobileNavigationOpen ? <X size={22} /> : <List size={22} />}
        </button>
      </div>

      <div className="layout__main-container MC_Games_Layout">
        <aside id="games-side-navigation"
          className={"layout__side-navigation side-navigation MC_Games_Sidebar" +
            (mobileNavigationOpen ? " layout__side-navigation-mobile--show" : "")}
          aria-label={t("Game navigation")}>
          <button type="button" className="side-navigation__overlay-button"
            aria-label={t("Close navigation")} onClick={() => setMobileNavigationOpen(false)}>
            <X size={22} />
          </button>

          <div className="profile-tag MC_Games_Profile">
            {status === "authenticated" && avatar ? (
              <img className="profile-tag__original_gamertag" src={avatar} alt="" />
            ) : (
              <div className="MC_Games_ProfileMark">
                {status === "authenticated" ? <UserCircle size={56} /> : (
                  <img src="/assets/branding/deadsmile-mark-accent.svg" alt="" />
                )}
              </div>
            )}
            <strong className="profile-tag__gamertag">
              {status === "authenticated" ? user?.username : t("Deadsmile Games")}
            </strong>
            {status === "authenticated" ? (
              <Link className="MC_Button MC_Button_Secondary MC_Games_ProfileAction" to="/account"
                onClick={() => setMobileNavigationOpen(false)}>
                {t("Manage account")}
              </Link>
            ) : (
              <Link className="MC_Button MC_Button_Secondary MC_Games_ProfileAction" to="/login"
                onClick={() => setMobileNavigationOpen(false)}>
                {t("Sign in")}
              </Link>
            )}
          </div>

          <nav aria-label={t("Games")}>
            <ul className="side-navigation__list">{renderNavigation(navigation)}</ul>
          </nav>
          <nav aria-label={t("Account")}>
            <ul className="side-navigation__list">{renderNavigation(accountNavigation)}</ul>
          </nav>

          <div className="MC_Games_SidebarFooter">
            <Link to="/newswire" onClick={() => setMobileNavigationOpen(false)}>{t("Latest news")}</Link>
            <Link to="/videos" onClick={() => setMobileNavigationOpen(false)}>{t("Videos")}</Link>
          </div>
        </aside>

        <button type="button"
          className={"layout__overlay" + (mobileNavigationOpen ? " layout__overlay--show" : "")}
          aria-label={t("Close navigation")} onClick={() => setMobileNavigationOpen(false)} />

        <main className="layout__main MC_Games_Main">
          <section className="layout__main-section MC_Games_MainSection">
            <header className="MC_Games_Header">
              <div>
                <h1 className="global-error-comp__header MC_Heading_1">{t("All games")}</h1>
                <p>{t("Browse the games from Deadsmile Games.")}</p>
              </div>
              <Link to="/launcher" className="MC_Button MC_Button_Primary MC_Style_Green_5">
                {t("Get the launcher")} <CaretRight size={17} />
              </Link>
            </header>

            {catalogStatus === "loading" && <SkeletonGameGrid count={PAGE_SIZE} />}
            {catalogStatus === "error" && <ErrorState message={error} onRetry={retry} />}
            {catalogStatus === "success" && games.length === 0 && <EmptyState />}
            {catalogStatus === "success" && games.length > 0 && (
              <>
                <GameGrid games={games} variant="cover" />
                {pagination && pagination.totalPages > 1 && (
                  <div className="games-page__pagination MC_Games_Pagination">
                    <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                      {t("games.previous")}
                    </Button>
                    <span>{t("games.page")} {pagination.page} / {pagination.totalPages}</span>
                    <Button variant="secondary" disabled={page >= pagination.totalPages} onClick={() => setPage((value) => value + 1)}>
                      {t("games.next")}
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
