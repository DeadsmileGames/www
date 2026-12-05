import { CURRENT_PRIVACY_VERSION, CURRENT_TERMS_VERSION } from "../constants/legal";
import { friendlyErrorMessage } from "../services/api";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SecurityCaptcha as ReCAPTCHA } from "../components/ui/SecurityCaptcha";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/Button";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { useLanguage } from "../context/LanguageContext";
import { ArrowLeft } from "@phosphor-icons/react";
import { buildLauncherLoginPath, clearLauncherAuthContext, saveLauncherAuthContext } from "../utils/launcherAuthContext.js";

export function Register() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const launcherRequested = searchParams.get("client") === "launcher";
  const launcherState = searchParams.get("state") || "";
  const launcherCodeChallenge = searchParams.get("code_challenge") || "";
  const launcherContextValid =
    /^[A-Za-z0-9_-]{43}$/.test(launcherState) &&
    /^[A-Za-z0-9_-]{43}$/.test(launcherCodeChallenge);
  const launcherContext = launcherContextValid
    ? { state: launcherState, codeChallenge: launcherCodeChallenge, createdAt: Date.now() }
    : null;

  useEffect(() => {
    if (!launcherRequested) {
      clearLauncherAuthContext();
      return;
    }
    if (launcherContextValid) saveLauncherAuthContext(launcherState, launcherCodeChallenge);
    else clearLauncherAuthContext();
  }, [launcherRequested, launcherContextValid, launcherState, launcherCodeChallenge]);

  const recaptchaRef = useRef(null);
  const submitLock = useRef(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    dateOfBirth: "",
    password: "",
    confirmPassword: "",
  });

  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acknowledgedPrivacy, setAcknowledgedPrivacy] = useState(false);

  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  const fromLocation = location.state?.from;
  const returnToParam = searchParams.get("returnTo");
  const candidate =
    typeof fromLocation === "string"
      ? fromLocation
      : fromLocation?.pathname
        ? `${fromLocation.pathname}${fromLocation.search || ""}${fromLocation.hash || ""}`
        : returnToParam || "/account";
  const returnTo =
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.includes("\\") &&
    !/[\u0000-\u001f]/.test(candidate)
      ? candidate
      : "/account";
  const loginPath = launcherRequested && launcherContextValid
    ? buildLauncherLoginPath(returnTo, launcherContext)
    : `/login?returnTo=${encodeURIComponent(returnTo)}`;

  function update(field) {
    return (e) => {
      setForm((current) => ({
        ...current,
        [field]: e.target.value,
      }));
    };
  }

  function handleRecaptchaChange(token) {
    setRecaptchaToken(token);
    setError(null);
  }

  function handleRecaptchaExpired() {
    setRecaptchaToken(null);
  }

  function handleRecaptchaError() {
    setRecaptchaToken(null);
    setError(friendlyErrorMessage({ code: "RECAPTCHA_UNAVAILABLE" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitLock.current) return;
    setError(null);
    if (launcherRequested && !launcherContextValid) {
      setError(friendlyErrorMessage({ code: "INVALID_REQUEST" }));
      return;
    }

    if (!recaptchaSiteKey) {
      setError(friendlyErrorMessage({ code: "RECAPTCHA_NOT_CONFIGURED" }));
      return;
    }

    if (!recaptchaToken) {
      setError(friendlyErrorMessage({ code: "RECAPTCHA_REQUIRED" }));
      return;
    }

    if (!/^[A-Za-z0-9_]{3,24}$/.test(form.username.trim())) {
      setError(friendlyErrorMessage({ code: "USERNAME_INVALID" }));
      return;
    }

    if (
      form.password.length < 8 ||
      form.password.length > 128 ||
      !/[A-Za-z]/.test(form.password) ||
      !/[0-9]/.test(form.password)
    ) {
      setError(friendlyErrorMessage({ code: "PASSWORD_INVALID" }));
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(friendlyErrorMessage({ code: "PASSWORD_MISMATCH" }));
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
      const result = await register({
        username: form.username.trim(),
        email: form.email.trim(),
        dateOfBirth: form.dateOfBirth,
        password: form.password,
        recaptchaToken,
        termsAccepted: acceptedTerms,
        privacyAcknowledged: acknowledgedPrivacy,
        termsVersion: CURRENT_TERMS_VERSION,
        privacyVersion: CURRENT_PRIVACY_VERSION,
      });

      if (launcherContext) saveLauncherAuthContext(launcherState, launcherCodeChallenge);

      try {
        if (result?.verificationRequired && returnTo !== "/account") {
          window.localStorage.setItem("deadsmile:auth:returnTo", returnTo);
        } else {
          window.localStorage.removeItem("deadsmile:auth:returnTo");
        }
      } catch {
        // Local storage is optional; route state and query parameters remain available.
      }

      navigate(
        result?.verificationRequired ? "/verify-email" : launcherContext ? loginPath : returnTo,
        {
        replace: true,
          state: {
            registered: true,
            from: returnTo,
          },
        },
      );
    } catch (err) {
      setError(friendlyErrorMessage(err));
      setRecaptchaToken(null);
      recaptchaRef.current?.reset();
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__card">
        <Link to={loginPath} state={{ from: returnTo }} className="back-link">
          <ArrowLeft weight="bold" />
          <span>{t("Back")}</span>
        </Link>

        <h1>{t("auth.register")}</h1>

        {error && (
          <p className="auth-page__error" role="alert">
            {t(error)}
          </p>
        )}

        <form onSubmit={handleSubmit} aria-busy={submitting}>
          <div className="auth-page__field">
            <label htmlFor="username">{t("auth.username")}</label>

            <input
              id="username"
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z0-9_]{3,24}"
              value={form.username}
              onChange={update("username")}
              autoComplete="username"
              disabled={submitting}
            />
          </div>

          <div className="auth-page__field">
            <label htmlFor="reg-email">{t("auth.email")}</label>

            <input
              id="reg-email"
              type="email"
              required
              maxLength={254}
              value={form.email}
              onChange={update("email")}
              autoComplete="email"
              disabled={submitting}
            />
          </div>

          <div className="auth-page__field">
            <label htmlFor="reg-date-of-birth">{t("Date of birth")}</label>
            <input
              id="reg-date-of-birth"
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={form.dateOfBirth}
              onChange={update("dateOfBirth")}
              autoComplete="bday"
              disabled={submitting}
              aria-describedby="reg-date-of-birth-note"
            />
            <small id="reg-date-of-birth-note">{t("Your date of birth is used to check account eligibility, is not shown on your public profile, and is not independently verified.")}</small>
          </div>

          <div className="auth-page__field">
            <label htmlFor="reg-password">{t("auth.password")}</label>

            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              value={form.password}
              onChange={update("password")}
              autoComplete="new-password"
              disabled={submitting}
            />
          </div>

          <div className="auth-page__field">
            <label htmlFor="confirmPassword">{t("auth.confirm")}</label>

            <input
              id="confirmPassword"
              type="password"
              required
              minLength={8}
              maxLength={128}
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              autoComplete="new-password"
              disabled={submitting}
            />
          </div>

          <div className="auth-page__legal">
            <label>
              <input
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                disabled={submitting}
              />
              <span>{t("I agree to the Terms of Service.")}</span>
            </label>
            <label>
              <input
                type="checkbox"
                required
                checked={acknowledgedPrivacy}
                onChange={(event) => setAcknowledgedPrivacy(event.target.checked)}
                disabled={submitting}
              />
              <span>{t("I acknowledge the Privacy Policy.")}</span>
            </label>
            <p>
              <Link to="/terms">{t("Terms of Service")}</Link>
              {" · "}
              <Link to="/privacy">{t("Privacy Policy")}</Link>
            </p>
          </div>

          <div className="auth-page__recaptcha">
            {recaptchaSiteKey ? (
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={recaptchaSiteKey}
                onChange={handleRecaptchaChange}
                theme="dark"
                onExpired={handleRecaptchaExpired}
                onErrored={handleRecaptchaError}
              />
            ) : (
              <p className="auth-page__error" role="alert">
                {t("Security verification is unavailable.")}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="auth-page__submit"
            disabled={submitting || !recaptchaToken || !acceptedTerms || !acknowledgedPrivacy || !form.dateOfBirth}
          >
            {submitting ? <><LoadingSpinner />{t("auth.creating")}</> : t("auth.create")}
          </Button>
        </form>

        <p className="auth-page__footer">
          {t("auth.existing")} <Link to={loginPath} state={{ from: returnTo }}>{t("auth.login")}</Link>
        </p>
      </div>
    </div>
  );
}
