import { useCallback, useEffect, useState } from "react";
import { api, friendlyErrorMessage } from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import { Button } from "../ui/Button";
import { ShieldCheck, LockKeyOpen } from "@phosphor-icons/react";

export function SitePagesAdmin() {
  const { t } = useLanguage();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.get("/admin/site-pages");
      setPages(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(friendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function changeAccess(page, restricted) {
    if (savingKey) return;
    setSavingKey(page.key);
    setError("");
    setMessage("");
    try {
      const updated = await api.patch(
        `/admin/site-pages/${encodeURIComponent(page.key)}`,
        { restricted },
      );
      setPages((current) => current.map((item) => item.key === page.key ? updated : item));
      setMessage(t("Page access saved."));
    } catch (err) {
      setError(friendlyErrorMessage(err));
    } finally {
      setSavingKey("");
    }
  }

  return (
    <section className="support-card support-contact-panel account-block site-page-access">
      <header className="account-row--inline site-page-access__header">
        <div className="account-block__head">
          <p className="news-detail__eyebrow">{t("Website permissions")}</p>
          <h2>{t("Page access")}</h2>
          <p>{t("Choose which pages are public and which are reserved for verified administrator accounts.")}</p>
        </div>
        <Button type="button" variant="secondary" onClick={load} disabled={loading || Boolean(savingKey)}>
          {t("Refresh")}
        </Button>
      </header>

      <div className="site-page-access__notice">
        <ShieldCheck weight="bold" aria-hidden="true" />
        <p>{t("When a page is restricted, visitors see a maintenance-style message without the site header or footer. Administrators with verified email addresses retain access.")}</p>
      </div>

      {error && <p className="admin-modal__error" role="alert">{error}</p>}
      {message && <p className="auth-page__success" role="status">{message}</p>}

      {loading ? <LoadingSpinner /> : (
        <div className="site-page-access__list" role="list">
          {pages.map((page) => (
            <div className="site-page-access__row" role="listitem" key={page.key}>
              <div className="site-page-access__identity">
                <strong>{page.label}</strong>
                <code>{page.pathPattern}</code>
                <span>{t(page.restricted ? "Restricted to administrators" : "Visible to everyone")}</span>
              </div>
              <label className="site-page-access__switch">
                <span>{t("Restrict page to administrators")}</span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={Boolean(page.restricted)}
                  disabled={Boolean(savingKey)}
                  aria-label={t("Restrict page to administrators") + ": " + page.label}
                  onChange={(event) => changeAccess(page, event.target.checked)}
                />
                <span className="site-page-access__track" aria-hidden="true">
                  {savingKey === page.key ? <LoadingSpinner /> : <span />}
                </span>
              </label>
            </div>
          ))}
        </div>
      )}

      <div className="site-page-access__footer">
        <LockKeyOpen weight="bold" aria-hidden="true" />
        <p>{t("Use this switch to control the website experience. Shared API access for the Launcher and Companion remains available.")}</p>
      </div>
    </section>
  );
}
