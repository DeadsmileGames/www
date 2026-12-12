import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { FeaturedHero, isAverna, AVERNA_VIDEO_ID } from "../components/games/FeaturedHero";
import { GameGrid } from "../components/games/GameGrid";
import { Skeleton, SkeletonVideos, SkeletonNews } from "../components/ui/Skeleton";
import { Link, useNavigate } from "react-router-dom";
import { useGames } from "../hooks/useGames";
import { useContent } from "../hooks/useContent";
import { useAuth } from "../hooks/useAuth";
import { safeImageUrl, safeHttpsUrl, safeYoutubeEmbedUrl } from "../utils/urls";
import { getVideoThumbnail } from "../utils/videoThumbnail";
import { useOptionalContent } from "../utils/consent";
import { ArrowRight, Play, UserCircle, GameController, CaretRight } from "@phosphor-icons/react";
import { AutoLinkText } from "../components/ui/AutoLinkText";

function ContentState({ resource, empty, children, skeleton }) {
  const { t } = useLanguage();
  if (resource.status === "loading") {
    return <div role="status" aria-label={t("Loading")} className="content-state">
      {skeleton || <Skeleton style={{ aspectRatio: "16/9", width: "100%" }} />}
    </div>;
  }
  if (resource.status === "error") {
    return <div className="content-state" role="alert">
      <p>{resource.error}</p><button onClick={resource.retry}>{t("Try again")}</button>
    </div>;
  }
  return children || <p className="content-state">{empty}</p>;
}

export function Home() {
  const { t, language } = useLanguage();
  const { user, status: authStatus } = useAuth();
  const allowExternalVideoMedia = useOptionalContent();
  const catalog = useGames({ limit: 48 });
  const news = useContent("/newswire", { limit: 6 });
  const videos = useContent("/videos", { limit: 48 });
  const navigate = useNavigate();
  const [selectedVideoId, setSelectedVideoId] = useState(null);

  const games = catalog.games || [];
  const heroGames = games.map((game) => ({
    ...game,
    trailerUrl:
      game.trailerUrl ||
      videos.data?.find((video) =>
        video.game_id === game.id && String(video.category).toLowerCase() === "trailer"
      )?.video_url,
  }));
  const featuredGame = games.find((game) => game.status === "released") || games[0] || null;
  const featuredVideo = videos.data?.find((video) => String(video.id) === String(selectedVideoId)) || videos.data?.[0] || null;
  const latestNews = news.data || [];
  const spotlightImage = safeImageUrl(featuredGame?.heroImage || featuredGame?.hero_image) ||
    safeImageUrl(featuredGame?.coverImage || featuredGame?.cover_image);

  function openHeroTrailer(game) {
    const trailerUrl = safeHttpsUrl(game.trailerUrl) ||
      (isAverna(game) ? "https://youtu.be/" + AVERNA_VIDEO_ID : null);
    const trailerEmbed = safeYoutubeEmbedUrl(trailerUrl);
    const matchingVideo =
      videos.data?.find((video) => trailerEmbed && safeYoutubeEmbedUrl(video.video_url) === trailerEmbed) ||
      videos.data?.find((video) => video.game_id === game.id && String(video.category).toLowerCase() === "trailer");
    navigate(matchingVideo ? "/videos?video=" + encodeURIComponent(matchingVideo.id) : "/videos");
  }

  function openVideo(video) {
    navigate("/videos?video=" + encodeURIComponent(video.id));
  }

  return (
    <div className="home MC_appPage MC_Home_Page">
      <FeaturedHero
        games={heroGames}
        status={catalog.status}
        error={catalog.error}
        onRetry={catalog.retry}
        onTrailer={openHeroTrailer}
      />

      <section className="studio-section MC_homeSecondary MC_Home_Discover">
        <div className="container">
          <header className="section-heading">
            <h2>{t("Discover our games")}</h2>
            <p>{t("Explore the worlds created by Deadsmile Games.")}</p>
          </header>
          {catalog.status === "loading" && <Skeleton style={{ aspectRatio: "16/5", width: "100%" }} />}
          {catalog.status === "error" && <p className="content-state" role="alert">{catalog.error}</p>}
          {catalog.status === "success" && games.length > 0 && (
            <GameGrid games={games.slice(0, 4)} variant="card" />
          )}
          <div className="MC_Home_SectionAction">
            <Link to="/games" className="MC_Button MC_Button_Secondary">{t("All games")} <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      {featuredGame && (
        <section className="MC_Home_Spotlight" aria-labelledby="home-spotlight-title">
          <div className="MC_Home_SpotlightInner">
            <Link className="MC_Home_SpotlightVisual" to={"/games/" + encodeURIComponent(featuredGame.slug || featuredGame.id)}>
              {spotlightImage && <img src={spotlightImage} alt="" loading="lazy" />}
            </Link>
            <div className="MC_Home_SpotlightCopy">
              <p className="MC_Home_Eyebrow">{t("Featured game")}</p>
              <h2 id="home-spotlight-title" className="MC_Heading_2">{featuredGame.title}</h2>
              <p><AutoLinkText>{featuredGame.shortDescription || featuredGame.short_description || featuredGame.description}</AutoLinkText></p>
              <Link to={"/games/" + encodeURIComponent(featuredGame.slug || featuredGame.id)}
                className="MC_Button MC_Button_Primary MC_Style_Green_5">
                {t("Learn more")} <CaretRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="MC_Home_ForYou" aria-label={t("For you")}>
        <div className="MC_Home_ForYouInner">
          <article className="MC_Home_ProfilePanel">
            {authStatus === "authenticated" ? (
              <>
                <div className="MC_Home_ProfileAvatar">
                  {safeImageUrl(user?.avatarUrl) ? <img src={safeImageUrl(user.avatarUrl)} alt="" /> : <UserCircle size={52} />}
                </div>
                <div>
                  <p className="MC_Home_Eyebrow">{t("For you")}</p>
                  <h2 className="MC_Heading_3">{user?.username}</h2>
                  <p>{t("Your Deadsmile account, library and saved games.")}</p>
                  <Link to="/library" className="MC_Button MC_Button_Primary MC_Style_Green_5">
                    {t("Open your library")} <CaretRight size={16} />
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="MC_Home_ProfileAvatar"><UserCircle size={52} /></div>
                <div>
                  <p className="MC_Home_Eyebrow">{t("For you")}</p>
                  <h2 className="MC_Heading_3">{t("Your games, together")}</h2>
                  <p>{t("Sign in to access your library, wishlist and profile.")}</p>
                  <Link to="/login" className="MC_Button MC_Button_Primary MC_Style_Green_5">
                    {t("Sign in")} <CaretRight size={16} />
                  </Link>
                </div>
              </>
            )}
          </article>
          <article className="MC_Home_ProfileNews">
            <div className="MC_Home_ProfileNewsCopy">
              <p className="MC_Home_Eyebrow">{t("From the studio")}</p>
              <h2 className="MC_Heading_3">{latestNews[0]?.title || t("Latest from the studio")}</h2>
              <p>{latestNews[0]?.excerpt || t("Announcements, development notes and stories from the studio.")}</p>
              <Link to={latestNews[0] ? "/newswire/" + encodeURIComponent(latestNews[0].slug) : "/newswire"}
                className="MC_Button MC_Button_Secondary">
                {t("Read story")} <CaretRight size={16} />
              </Link>
            </div>
            {safeImageUrl(latestNews[0]?.image) && (
              <img src={safeImageUrl(latestNews[0].image)} alt="" loading="lazy" />
            )}
          </article>
        </div>
      </section>

      <section id="videos" className="studio-section studio-videos MC_homeSecondary MC_Home_Videos">
        <div className="container">
          <header className="section-heading">
            <h2>{t("Gameplay trailers")}</h2>
            <p>{t("Watch trailers and gameplay from our worlds.")}</p>
          </header>
          <ContentState resource={videos} skeleton={<SkeletonVideos />} empty={t("New videos are coming soon.")}>
            {videos.data?.length > 0 && featuredVideo && (
              <div className="MC_Home_VideoLayout">
                <nav className="MC_Home_VideoList" aria-label={t("Choose a video")}>
                  {videos.data.slice(0, 6).map((video) => (
                    <button type="button" key={video.id}
                      className={String(video.id) === String(featuredVideo.id) ? "is-active" : ""}
                      aria-pressed={String(video.id) === String(featuredVideo.id)}
                      onClick={() => setSelectedVideoId(video.id)}>
                      {getVideoThumbnail(video, language, allowExternalVideoMedia) && (
                        <img src={getVideoThumbnail(video, language, allowExternalVideoMedia)} alt="" loading="lazy" />
                      )}
                      <span>{video.youtube?.title || video.title}</span>
                    </button>
                  ))}
                </nav>
                <article className="MC_Home_VideoFeatured">
                  <button type="button" className="MC_Home_VideoPreview" onClick={() => openVideo(featuredVideo)}
                    aria-label={t("Play video") + ": " + (featuredVideo.youtube?.title || featuredVideo.title)}>
                    {getVideoThumbnail(featuredVideo, language, allowExternalVideoMedia) && (
                      <img src={getVideoThumbnail(featuredVideo, language, allowExternalVideoMedia)} alt="" loading="lazy" />
                    )}
                    <span><Play size={34} weight="fill" /></span>
                  </button>
                  <h3 className="MC_Heading_3">{featuredVideo.youtube?.title || featuredVideo.title}</h3>
                  <p>{featuredVideo.description || featuredVideo.excerpt || ""}</p>
                  <Link to={"/videos?video=" + encodeURIComponent(featuredVideo.id)}
                    className="MC_Button MC_Button_Primary MC_Style_Green_5">
                    {t("View all videos")} <ArrowRight size={17} />
                  </Link>
                </article>
              </div>
            )}
          </ContentState>
        </div>
      </section>

      <section className="studio-section studio-news MC_homeSecondary MC_Home_News">
        <div className="container">
          <header className="section-heading">
            <h2>{t("Latest news")}</h2>
            <Link className="MC_Button MC_Button_Secondary" to="/newswire">
              {t("All news")} <ArrowRight size={17} />
            </Link>
          </header>
          <ContentState skeleton={<SkeletonNews tiles />} resource={news} empty={t("No announcements yet.")}>
            {latestNews.length > 0 && (
              <div className="news-grid">
                {latestNews.slice(0, 6).map((item) => (
                  <article key={item.id} className="news-tile">
                    {safeImageUrl(item.image) && (
                      <Link to={"/newswire/" + encodeURIComponent(item.slug)} aria-label={item.title}>
                        <img src={safeImageUrl(item.image)} alt="" loading="lazy" />
                      </Link>
                    )}
                    <small>{item.category || t("News")}</small>
                    <h3><Link to={"/newswire/" + encodeURIComponent(item.slug)}>{item.title}</Link></h3>
                    <p><AutoLinkText>{item.excerpt}</AutoLinkText></p>
                  </article>
                ))}
              </div>
            )}
          </ContentState>
        </div>
      </section>
    </div>
  );
}
