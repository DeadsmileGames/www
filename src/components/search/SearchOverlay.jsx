import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { SkeletonSearch } from "../ui/Skeleton";
import { EmptyState } from "../ui/EmptyState";
import { ErrorState } from "../ui/ErrorState";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { trapFocus } from "../../utils/dom";
import { useSearch } from "../../hooks/useSearch";
import { SearchResults } from "./SearchResults";

export function SearchOverlay({ open, onClose, hasPremiere = false }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [closing, setClosing] = useState(false);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const closeSearch = () => {
    if (!open || closing) return;
    setClosing(true);
    onClose();
  };
  const closeRef = useRef(closeSearch);
  closeRef.current = closeSearch;
  const { status, results, retry, error } = useSearch(open ? query : "");

  useEffect(() => {
    if (open) {
      setClosing(false);
      return undefined;
    }
    if (!closing) return undefined;
    const timer = window.setTimeout(() => setClosing(false), 240);
    return () => window.clearTimeout(timer);
  }, [open, closing]);

  useEffect(() => {
    if (!open) return;
    return trapFocus(panelRef.current, () => closeRef.current(), inputRef.current);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      const search = document.querySelector(".search-overlay");
      if (search && !search.contains(event.target)) closeRef.current();
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (!open && !closing) return null;

  return (
    <div
      className={`search-overlay${hasPremiere ? " search-overlay--with-banner" : ""}${closing ? " search-overlay--closing" : ""}`}
      aria-hidden={!open}
      inert={!open ? "" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={t("Site search")}
      ref={panelRef}
      tabIndex={-1}
    >
      <div className="search-overlay__inner">
        <div className="search-overlay__bar">
          <MagnifyingGlass weight="bold" size={24} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search Deadsmile Games…")}
            className="search-overlay__input"
            aria-label={t("Site search")}
            maxLength={80}
          />
          {query && (
            <button
              type="button"
              className="search-overlay__clear"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label={t("Clear search")}
              title={t("Clear search")}
            >
              <X size={18} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="button"
          className="search-overlay__close"
          onClick={closeSearch}
          aria-label={t("Close search")}
        >
          <X weight="bold" />
        </button>
      </div>

      <div className="search-overlay__results">
        {status === "idle" && (
          <p className="search-overlay__hint">
            {t("Start typing to search games, news, and videos.")}
          </p>
        )}

        {status === "loading" && <SkeletonSearch />}

        {status === "error" && (
          <ErrorState title="SEARCH FAILED" message={error} onRetry={retry} />
        )}

        {status === "success" && results.length === 0 && (
          <EmptyState
            title="NO RESULTS"
            message='Nothing matched "{0}".'
            messageVariables={{ 0: query }}
          />
        )}

        {status === "success" && results.length > 0 && (
          <SearchResults results={results} onResultClick={closeSearch} />
        )}
      </div>
    </div>
  );
}
