import { useMemo, useState } from "react";
import { useGames } from "../hooks/useGames";
import { GameGrid } from "../components/games/GameGrid";
import { SkeletonGameGrid } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Button } from "../components/ui/Button";
import { useLanguage } from "../context/LanguageContext";
import { Reveal } from "../components/ui/Reveal";

const PAGE_SIZE = 12;

export function Games() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [platform, setPlatform] = useState("");
  const [sort, setSort] = useState("featured");
  const { status, games, pagination, error, retry } = useGames({
    page,
    limit: PAGE_SIZE,
  });

  const genres = useMemo(
    () => [...new Set(games.flatMap((game) => Array.isArray(game.genres) ? game.genres : []))].sort(),
    [games],
  );
  const platforms = useMemo(
    () => [...new Set(games.flatMap((game) => Array.isArray(game.platforms) ? game.platforms : []))].sort(),
    [games],
  );
  const visibleGames = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return games
      .filter((game) => {
        const matchesQuery = !needle || [
          game.title,
          game.shortDescription,
          game.description,
          ...(Array.isArray(game.genres) ? game.genres : []),
        ].filter(Boolean).join(" ").toLocaleLowerCase().includes(needle);
        const matchesGenre = !genre || game.genres?.includes(genre);
        const matchesPlatform = !platform || game.platforms?.includes(platform);
        return matchesQuery && matchesGenre && matchesPlatform;
      })
      .sort((left, right) => {
        if (sort === "title") return String(left.title).localeCompare(String(right.title));
        if (sort === "newest") {
          const leftDate = Date.parse(left.releaseDate || left.release_date || "") || 0;
          const rightDate = Date.parse(right.releaseDate || right.release_date || "") || 0;
          return rightDate - leftDate;
        }
        return Number(Boolean(right.featured)) - Number(Boolean(left.featured));
      });
  }, [games, query, genre, platform, sort]);

  function resetFilters() {
    setQuery("");
    setGenre("");
    setPlatform("");
    setSort("featured");
  }

  return (
    <div className="games-page container">
      
      <Reveal>
        <header className="games-page__head">
          <h1>{t("games.title")}</h1>
          <p>{t("games.intro")}</p>
        </header>
      </Reveal>

      {status === "loading" && <SkeletonGameGrid count={PAGE_SIZE} />}
      {status === "error" && <ErrorState message={error} onRetry={retry} />}
      {status === "success" && games.length === 0 && <EmptyState />}
      {status === "success" && games.length > 0 && (
        <>
          <div className="store-catalog__layout">
            <aside className="store-catalog__filters" aria-label={t("Filters")}>
              <h2>{t("Filters")}</h2>
              <label>
                <span>{t("Search this page")}</span>
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search")} />
              </label>
              <label>
                <span>{t("Genre")}</span>
                <select value={genre} onChange={(event) => setGenre(event.target.value)}>
                  <option value="">{t("All genres")}</option>
                  {genres.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label>
                <span>{t("Platform")}</span>
                <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
                  <option value="">{t("All platforms")}</option>
                  {platforms.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label>
                <span>{t("Sort by")}</span>
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="featured">{t("Featured first")}</option>
                  <option value="newest">{t("Release date (newest)")}</option>
                  <option value="title">{t("Name (A–Z)")}</option>
                </select>
              </label>
            </aside>
            <section className="store-catalog__results">
              <div className="store-catalog__results-head">
                <span>{t("Games on this page")}: {visibleGames.length}</span>
                <button type="button" className="store-catalog__reset" onClick={resetFilters}>{t("Reset filters")}</button>
              </div>
              {visibleGames.length ? <GameGrid games={visibleGames} variant="cover" /> : <p className="content-state">{t("No games match your filters.")}</p>}
          {pagination && pagination.totalPages > 1 && (
            <div className="games-page__pagination">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {t("games.previous")}
              </Button>
              <span>
                {t("games.page")} {pagination.page} / {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                {t("games.next")}
              </Button>
            </div>
          )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
