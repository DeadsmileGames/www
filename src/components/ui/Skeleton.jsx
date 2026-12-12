import { useLanguage } from "../../context/LanguageContext";

export function Skeleton({ className = "", style }) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden="true" />;
}

export function SkeletonLines({ count = 3 }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          style={{
            height: 16,
            width: index === count - 1 ? "65%" : "100%",
            borderRadius: 6,
          }}
        />
      ))}
    </div>
  );
}

export function SkeletonGameGrid({ count = 8 }) {
  const { t } = useLanguage();
  return (
    <div className="MC_Skeleton_GameGrid" role="status" aria-label={t("Loading")}>
      <ul className="MC_listingF MC_Deadsmile_MainGrid" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li className="MC_listingF_gameTile" key={index}>
            <div className="MC_listingF_container">
              <Skeleton className="MC_Skeleton_GameCover" />
              <div className="MC_Skeleton_GameCopy">
                <Skeleton style={{ height: 25, width: "72%" }} />
                <Skeleton style={{ height: 14, width: "42%" }} />
                <div className="MC_Skeleton_GameActions">
                  <Skeleton style={{ height: 44, width: 132 }} />
                  <Skeleton style={{ height: 44, width: 112 }} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkeletonHero({ launcher = false, product = false }) {
  if (launcher || product) {
    return (
      <header className="MC_productHeroB MC_Deadsmile_Product MC_Skeleton_ProductHero" aria-hidden="true">
        <section className="MC_productHeroB_cardContainer">
          <div className="MC_productHeroB_cardContainer_posterImageContainer">
            <div className="MC_productHeroB_cardContainer_imgContainer MC_productHeroB_cardContainer_imgContainer-active">
              <Skeleton className="MC_Skeleton_ProductImage" />
            </div>
          </div>
        </section>
        <div className="MC_productHeroB_formContainer">
          <div className="MC_productHeroB_skuContainer">
            <Skeleton className="MC_Skeleton_ProductTitle" />
            <SkeletonLines count={2} />
            <div className="MC_Skeleton_ProductActions">
              <Skeleton style={{ width: 190, height: 48 }} />
              <Skeleton style={{ width: 140, height: 48 }} />
            </div>
          </div>
        </div>
      </header>
    );
  }
  return (
    <section className="MC_Hero_FullBleedA MC_Deadsmile_Feature MC_Skeleton_FeatureHero" aria-hidden="true">
      <div className="MC_Hero_FullBleedA_Content MC_Hero_FullBleedA_Content_AlignBottom">
        <div className="MC_featureCopy">
          <Skeleton style={{ height: 58, width: "68%", marginBottom: 18 }} />
          <SkeletonLines count={2} />
          <div className="MC_Skeleton_ProductActions">
            <Skeleton style={{ width: 160, height: 46 }} />
            <Skeleton style={{ width: 140, height: 46 }} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function SkeletonDetail({ launcher = false }) {
  const { t } = useLanguage();
  const screenshots = (
    <section className="game-details__screenshots">
      <Skeleton
        className="game-details__screenshots-title launcher-page__section-title"
        style={{ width: 220 }}
      />
      <div className="game-details__screenshots-grid">
        {[0, 1].map((index) => (
          <Skeleton
            key={index}
            className="game-details__screenshot-item"
            style={{ aspectRatio: "16/9" }}
          />
        ))}
      </div>
    </section>
  );
  const about = (
    <section
      className="launcher-page__about"
      style={launcher ? undefined : { marginTop: 0 }}
    >
      <Skeleton className="launcher-page__section-title" style={{ width: "40%" }} />
      <SkeletonLines count={5} />
      <div className="game-meta" style={{ marginTop: 24 }}>
        <Skeleton style={{ height: 24, width: "65%" }} />
      </div>
    </section>
  );
  return (
    <div
      className={`game-details ${launcher ? "launcher-page" : "game-product-page"}`}
      role="status"
      aria-label={t("Loading")}
    >
      <SkeletonHero launcher={launcher} product={!launcher} />
      <div className="container game-details__body">
        <div className="game-details__main">
          {launcher ? (
            <>
              {screenshots}
              {about}
            </>
          ) : (
            <>
              {about}
              {screenshots}
            </>
          )}
        </div>
        <aside className="game-details__aside">
          <div className="game-meta">
            <Skeleton style={{ height: 30, marginBottom: 24 }} />
            <Skeleton style={{ width: 80, height: 80, marginBottom: 20 }} />
            <SkeletonLines count={2} />
          </div>
        </aside>
      </div>
    </div>
  );
}

export function SkeletonNews({ detail = false, count = 3, tiles = false }) {
  if (detail)
    return (
      <>
        <Skeleton style={{ height: 48, width: "70%", marginBottom: 20 }} />
        <SkeletonLines count={2} />
        <Skeleton style={{ aspectRatio: "16/9", margin: "32px 0" }} />
        <SkeletonLines count={7} />
      </>
    );
  return (
    <div
      className={tiles ? "news-grid" : "news-page__list"}
      style={tiles ? undefined : { display: "grid", gap: 32 }}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => (
        <article key={index} className={tiles ? "news-tile" : "news-featured"}>
          <Skeleton style={{ aspectRatio: "16/9", minHeight: 160 }} />
          <div className={tiles ? "" : "news-featured__meta"}>
            <Skeleton style={{ width: "35%", margin: "20px 0 16px" }} />
            <Skeleton style={{ height: 30, width: "80%", marginBottom: 20 }} />
            <SkeletonLines count={2} />
            <Skeleton style={{ height: 48, width: 140, marginTop: 24 }} />
          </div>
        </article>
      ))}
    </div>
  );
}

export function SkeletonVideos({ count = 3 }) {
  return (
    <div className="video-grid MC_Skeleton_VideoGrid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="video-tile MC_Skeleton_VideoTile" key={index}>
          <Skeleton className="video-visual" style={{ aspectRatio: "16/9" }} />
          <Skeleton style={{ width: "34%", height: 13 }} />
          <Skeleton style={{ width: "82%", height: 24 }} />
          <Skeleton style={{ width: "58%", height: 14 }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 3 }) {
  return (
    <div style={{ display: "grid", gap: 18 }} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="account-row"
          style={{ display: "flex", alignItems: "center", gap: 20 }}
        >
          <Skeleton style={{ width: 48, height: 48, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <SkeletonLines count={2} />
          </div>
          <Skeleton style={{ width: 100, height: 40, flexShrink: 0 }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonProfile({ account = false }) {
  return (
    <>
      <header className="profile-page__hero">
        <Skeleton style={{ width: account ? 95 : 110, height: account ? 95 : 110, borderRadius: "50%" }} />
        <div style={{ flex: 1 }}>
          <Skeleton style={{ height: 36, width: "50%", marginBottom: 20 }} />
          <SkeletonLines count={2} />
        </div>
      </header>
      <SkeletonGameGrid count={3} />
    </>
  );
}

export function SkeletonSearch() {
  return (
    <ul className="search-overlay__list" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <li className="search-overlay__result" key={index}>
          <Skeleton
            className="search-overlay__thumb"
            style={{ width: 90, height: 68, flexShrink: 0 }}
          />
          <div style={{ flex: 1 }}>
            <SkeletonLines count={2} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SkeletonPage({ path }) {
  const { t } = useLanguage();
  if (path === "/launcher" || /^\/games\//.test(path))
    return <SkeletonDetail launcher={path === "/launcher"} />;
  if (path === "/")
    return (
      <div role="status" aria-label={t("Loading")}>
        <SkeletonHero />
        <section className="studio-section container">
          <SkeletonGameGrid count={3} />
        </section>
      </div>
    );
  if (/^\/(login|register|forgot-password|reset-password)$/.test(path))
    return (
      <div className="auth-page" role="status" aria-label={t("Loading")}>
        <div className="auth-page__card">
          <Skeleton style={{ height: 40, width: "70%", marginBottom: 32 }} />
          {Array.from(
            {
              length:
                path === "/register"
                  ? 4
                  : path === "/login" || path === "/reset-password"
                    ? 2
                    : 1,
            },
            (_, index) => (
              <div className="auth-page__field" key={index}>
                <Skeleton style={{ width: "35%", marginBottom: 12 }} />
                <Skeleton style={{ height: 48 }} />
              </div>
            ),
          )}
          <Skeleton style={{ height: 48, marginTop: 24 }} />
        </div>
      </div>
    );
  let content;
  let className = "games-page container";
  if (/^\/newswire\//.test(path)) {
    className = "news-detail container";
    content = <SkeletonNews detail />;
  } else if (path === "/newswire") {
    className = "news-page container";
    content = <SkeletonNews />;
  } else if (/^\/profile\//.test(path)) {
    className = "profile-page container";
    content = <SkeletonProfile />;
  } else if (path === "/admin") {
    className = "account-page container";
    content = (
      <>
        <header className="account-row--inline" style={{ alignItems: "flex-start", marginBottom: 32 }}>
          <div className="account-block__head" style={{ flex: 1, minWidth: 0 }}>
            <Skeleton style={{ width: 132, height: 13, marginBottom: 14 }} />
            <Skeleton style={{ width: "52%", height: 42, marginBottom: 12 }} />
            <Skeleton style={{ width: "75%", height: 16 }} />
          </div>
          <Skeleton style={{ width: 148, height: 46 }} />
        </header>
        <div className="account-page__layout layout__main-container">
          <nav aria-hidden="true">
            <div className="account-nav-title"><Skeleton style={{ width: 80, height: 11 }} /></div>
            {[0, 1, 2, 3].map((index) => (
              <div className="account-nav-item" key={index}>
                <Skeleton style={{ width: 18, height: 18, flexShrink: 0 }} />
                <Skeleton style={{ width: index === 0 ? "45%" : "60%", height: 14 }} />
              </div>
            ))}
          </nav>
          <div className="account-page__content">
            <section className="support-card support-faq-panel account-block">
              <Skeleton style={{ width: "46%", height: 30, marginBottom: 14 }} />
              <Skeleton style={{ width: "72%", height: 16, marginBottom: 26 }} />
              <div className="studio-game-strip" style={{ margin: "0 0 28px", padding: 24, gap: 20 }}>
                {[0, 1, 2].map((index) => (
                  <div key={index}>
                    <Skeleton style={{ width: "58%", height: 14, marginBottom: 12 }} />
                    <Skeleton style={{ width: 70, height: 32 }} />
                  </div>
                ))}
              </div>
              <Skeleton style={{ width: "34%", height: 25, marginBottom: 12 }} />
              <div className="studio-actions" style={{ marginTop: 0 }}>
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} style={{ width: 150, height: 46 }} />
                ))}
              </div>
            </section>
            <section className="support-card support-contact-panel">
              <Skeleton style={{ width: "42%", height: 30, marginBottom: 20 }} />
              {[0, 1, 2].map((index) => (
                <div className="account-row" key={index}>
                  <Skeleton style={{ width: "62%", height: 17 }} />
                  <Skeleton style={{ width: 96, height: 40 }} />
                </div>
              ))}
            </section>
          </div>
        </div>
      </>
    );
  } else if (path === "/account") {
    className = "account-page container";
    content = (
      <>
        <SkeletonProfile account />
        <div className="account-page__layout">
          <nav aria-hidden="true">
            {[0, 1, 2, 3, 4].map((index) => (
              <div className="account-nav-item" key={index}>
                <Skeleton style={{ width: 18, height: 18, flexShrink: 0 }} />
                <Skeleton style={{ width: index === 4 ? "74%" : "58%", height: 14 }} />
              </div>
            ))}
            <div className="account-nav-title">
              <Skeleton style={{ width: 70, height: 11 }} />
            </div>
            <div className="account-nav-item account-page__wishlist">
              <Skeleton style={{ width: 18, height: 18, flexShrink: 0 }} />
              <Skeleton style={{ width: "48%", height: 14 }} />
            </div>
          </nav>
          <div className="account-page__content">
            <div className="support-faq-panel support-card">
              <section className="account-block">
                <Skeleton style={{ width: "46%", height: 30, marginBottom: 12 }} />
                <Skeleton style={{ width: "72%", height: 17, marginBottom: 18 }} />
                <SkeletonRows count={4} />
                <div className="account-block__foot">
                  <Skeleton style={{ width: 160, height: 46 }} />
                </div>
              </section>
            </div>
          </div>
        </div>
      </>
    );
  } else if (["/games", "/wishlist", "/search"].includes(path))
    content = <SkeletonGameGrid count={6} />;
  else if (["/privacy", "/terms"].includes(path)) {
    const type = path.slice(1);
    className = `${type}-page container`;
    content = (
      <section className={`${type}-page__content`}>
        {[0, 1, 2, 3].map((index) => (
          <div className={`${type}-block`} key={index}>
            <Skeleton style={{ width: "50%", height: 28, marginBottom: 20 }} />
            <SkeletonLines count={3} />
          </div>
        ))}
      </section>
    );
  } else if (path === "/support") {
    className = "support-page MC_Support_Center";
    content = (
      <>
        <header className="support-center__hero">
          <Skeleton style={{ width: 170, height: 13, margin: "0 auto 14px" }} />
          <Skeleton style={{ width: "48%", height: 48, margin: "0 auto 14px" }} />
          <Skeleton style={{ width: "70%", height: 16, margin: "0 auto 24px" }} />
          <Skeleton style={{ width: "min(100%, 700px)", height: 54, margin: "0 auto" }} />
        </header>
        <section className="support-center__quick-links">
          {[0, 1].map((index) => (
            <div className="support-center__quick-link" key={index}>
              <Skeleton style={{ width: 26, height: 26 }} />
              <div style={{ flex: 1 }}>
                <Skeleton style={{ width: "60%", height: 17, marginBottom: 8 }} />
                <Skeleton style={{ width: "80%", height: 13 }} />
              </div>
            </div>
          ))}
        </section>
        <div className="support-center__topic-grid">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} style={{ height: 58 }} />
          ))}
        </div>
        <div className="support-center__columns">
          <section className="support-center__faq">
            <Skeleton style={{ width: "42%", height: 28, marginBottom: 22 }} />
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} style={{ height: 64, marginBottom: 2 }} />
            ))}
          </section>
          <section className="support-center__contact">
            <Skeleton style={{ width: "55%", height: 28, marginBottom: 20 }} />
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} style={{ height: index === 2 ? 130 : 46, marginTop: 18 }} />
            ))}
            <Skeleton style={{ height: 46, width: 160, marginTop: 22 }} />
          </section>
        </div>
      </>
    );
  } else if (path === "/about") {
    className = "studio-page";
    content = (
      <>
        <section className="container studio-page__story">
          <SkeletonLines count={3} />
        </section>
        <section className="container studio-page__grid">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <Skeleton style={{ height: 32, marginBottom: 24 }} />
              <SkeletonLines count={3} />
            </div>
          ))}
        </section>
      </>
    );
  } else if (path.startsWith("/newsletter/") || path === "/verify-email") {
    className = "newsletter-action page-section";
    content = (
      <div className="newsletter-action__card">
        <Skeleton
          style={{ width: 60, height: 60, borderRadius: "50%", margin: "0 auto 24px" }}
        />
        <Skeleton style={{ height: 36, width: "80%", margin: "0 auto 24px" }} />
        <SkeletonLines count={2} />
        <Skeleton style={{ height: 48, marginTop: 24 }} />
      </div>
    );
  } else {
    className = "not-found";
    content = <Skeleton style={{ width: 160, height: 48, margin: "0 auto" }} />;
  }
  return (
    <div className={className} role="status" aria-label={t("Loading")}>
      {className !== "newsletter-action page-section" && path !== "/admin" && path !== "/support" && (
        <>
          {path === "/account" && (
            <Skeleton style={{ width: 86, height: 18, marginBottom: 20 }} />
          )}
          <Skeleton style={{ height: 42, width: "45%", marginBottom: 40 }} />
        </>
      )}
      {content}
    </div>
  );
}
