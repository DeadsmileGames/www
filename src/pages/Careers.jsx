import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../context/LanguageContext";
import { api, friendlyErrorMessage } from "../services/api";
import { Button } from "../components/ui/Button";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

const PRIVACY_NOTICE_VERSION = "privacy-v2026-12-04";
const EMPLOYMENT_LABELS = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
};
const WORK_MODE_LABELS = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
};
function roleLabel(value, labels, t) {
  return t(labels[value] || value || "");
}

const EMPTY_FORM = {
  fullName: "", phone: "", location: "", linkedinUrl: "", portfolioUrl: "",
  githubUrl: "", resumeUrl: "", experience: "", coverLetter: "", privacyAcknowledged: false,
};

function readDraft(key) {
  try {
    const value = window.sessionStorage.getItem(key);
    return value ? { ...EMPTY_FORM, ...JSON.parse(value) } : EMPTY_FORM;
  } catch {
    return EMPTY_FORM;
  }
}

function Field({ label, name, type = "text", value, onChange, required = false, maxLength, autoComplete, placeholder }) {
  return (
    <label className="auth-page__field">
      <span>{label}</span>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        maxLength={maxLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
    </label>
  );
}

function TextField({ label, name, value, onChange, maxLength = 10000, rows = 5 }) {
  return (
    <label className="auth-page__field">
      <span>{label}</span>
      <textarea id={name} name={name} value={value} onChange={onChange} maxLength={maxLength} rows={rows} />
    </label>
  );
}

export function Careers() {
  const { slug } = useParams();
  const { user, status: authStatus } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loginWarning, setLoginWarning] = useState(false);
  const [loginWarningDismissed, setLoginWarningDismissed] = useState(false);
  const showLoginWarning = loginWarning || (!user?.id && authStatus === "guest" && !loginWarningDismissed);
  const draftKey = useMemo(() => `deadsmile:career-application:${slug || "list"}`, [slug]);
  const [form, setForm] = useState(() => readDraft(draftKey));

  useEffect(() => setForm(readDraft(draftKey)), [draftKey]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(draftKey, JSON.stringify(form));
    } catch {
      // The in-memory application form remains usable when session storage is unavailable.
    }
  }, [draftKey, form]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const request = slug
      ? api.get(`/careers/${encodeURIComponent(slug)}`).then((result) => {
          if (active) setJob(result);
        })
      : api.get("/careers").then((result) => {
          if (active) setJobs(Array.isArray(result) ? result : []);
        });
    request.catch((err) => {
      if (!active) return;
      setError(friendlyErrorMessage(err));
      setJob(null);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [slug]);

  function update(field) {
    return (event) => {
      const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
      setForm((current) => ({ ...current, [field]: value }));
      setError("");
    };
  }

  function continueToLogin() {
    try {
      window.sessionStorage.setItem(draftKey, JSON.stringify(form));
    } catch {
      // Continue with the in-memory route state if storage is disabled.
    }
    const returnTo = location.pathname + location.search + location.hash;
    navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`, {
      state: { from: { pathname: location.pathname, search: location.search, hash: location.hash } },
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    if (!form.privacyAcknowledged) {
      setError(t("Please acknowledge the recruitment privacy notice before submitting."));
      return;
    }
    if (!user?.id) {
      setLoginWarning(true);
      setLoginWarningDismissed(false);
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/careers/${encodeURIComponent(slug)}/applications`, {
        fullName: form.fullName,
        phone: form.phone,
        location: form.location,
        linkedinUrl: form.linkedinUrl,
        portfolioUrl: form.portfolioUrl,
        githubUrl: form.githubUrl,
        resumeUrl: form.resumeUrl,
        experience: form.experience,
        coverLetter: form.coverLetter,
        privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      });
      try { window.sessionStorage.removeItem(draftKey); } catch {}
      setSuccess(true);
      setLoginWarning(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(friendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!slug) {
    return (
      <main className="news-page container careers-page" aria-labelledby="careers-heading">
        <header className="news-page__heading">
          <h1 id="careers-heading">{t("Careers")}</h1>
          <p>{t("Build games and experiences with a small independent studio.")}</p>
        </header>
        {loading ? <p role="status">{t("Loading open positions…")}</p> : error ? (
          <p className="auth-page__error" role="alert">{error}</p>
        ) : jobs.length === 0 ? (
          <section className="support-card support-faq-panel careers-page__empty"><h2>{t("No open positions right now")}</h2><p>{t("There are no published roles at the moment. Please check again later.")}</p></section>
        ) : (
          <div className="news-page__grid careers-page__grid">
            {jobs.map((item) => (
              <article className="news-tile careers-page__role" key={item.id}>
                <p className="news-detail__eyebrow">{item.department} · {roleLabel(item.employment_type, EMPLOYMENT_LABELS, t)} · {roleLabel(item.work_mode, WORK_MODE_LABELS, t)}</p>
                <h2><Link to={`/careers/${encodeURIComponent(item.slug)}`}>{item.title}</Link></h2>
                <p>{item.summary}</p>
                <p>{item.location} · {item.seniority}</p>
                <Link className="btn btn--secondary" to={`/careers/${encodeURIComponent(item.slug)}`}>{t("View role")}</Link>
              </article>
            ))}
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="news-page container careers-page" aria-labelledby="career-role-heading">
      <Link to="/careers" className="back-link">{t("All open positions")}</Link>
      {loading ? <p role="status">{t("Loading position…")}</p> : !job ? (
        <section className="support-card support-faq-panel careers-page__empty"><h1>{t("Position not found")}</h1><p>{error || t("This position may have closed or is no longer available.")}</p></section>
      ) : (
        <>
          <header className="news-page__heading">
            <p className="news-detail__eyebrow">{job.department} · {roleLabel(job.employment_type, EMPLOYMENT_LABELS, t)} · {roleLabel(job.work_mode, WORK_MODE_LABELS, t)}</p>
            <h1 id="career-role-heading">{job.title}</h1>
            <p>{job.location} · {job.seniority}</p>
            <p>{job.summary}</p>
          </header>
          <section className="support-card support-faq-panel careers-page__description">
            <h2>{t("About the role")}</h2>
            <p>{job.description}</p>
            {job.responsibilities && <><h3>{t("Responsibilities")}</h3><p>{job.responsibilities}</p></>}
            {job.requirements && <><h3>{t("What we are looking for")}</h3><p>{job.requirements}</p></>}
            {job.benefits && <><h3>{t("What we offer")}</h3><p>{job.benefits}</p></>}
          </section>
          <section className="support-card support-contact-panel careers-page__application" aria-labelledby="career-application-heading">
            <h2 id="career-application-heading">{t("Apply for this position")}</h2>
            {success ? (
              <p className="auth-page__success" role="status">{t("Your application has been submitted. The team will contact you using the email address on your account.")}</p>
            ) : (
              <form onSubmit={submit} aria-busy={submitting}>
                <p>{t("Your application will be linked to your signed-in account. The account email below will be used for contact.")}</p>
                {user?.email && <div className="account-block"><strong>{t("Account email")}</strong><p>{user.email}</p></div>}
                <Field label={t("Full name")} name="career-full-name" value={form.fullName} onChange={update("fullName")} required maxLength={180} autoComplete="name" />
                <Field label={t("Phone (optional)")} name="career-phone" type="tel" value={form.phone} onChange={update("phone")} maxLength={40} autoComplete="tel" />
                <Field label={t("Location (city and country)")} name="career-location" value={form.location} onChange={update("location")} required maxLength={160} autoComplete="address-level2" />
                <Field label={t("LinkedIn profile")} name="career-linkedin" type="url" value={form.linkedinUrl} onChange={update("linkedinUrl")} maxLength={2000} placeholder="https://www.linkedin.com/in/…" />
                <Field label={t("Portfolio or personal website")} name="career-portfolio" type="url" value={form.portfolioUrl} onChange={update("portfolioUrl")} maxLength={2000} placeholder="https://" />
                <Field label={t("GitHub profile")} name="career-github" type="url" value={form.githubUrl} onChange={update("githubUrl")} maxLength={2000} placeholder="https://github.com/…" />
                <Field label={t("Resume / CV URL")} name="career-resume" type="url" value={form.resumeUrl} onChange={update("resumeUrl")} maxLength={2000} placeholder="https://" />
                <TextField label={t("Relevant experience")} name="career-experience" value={form.experience} onChange={update("experience")} />
                <TextField label={t("Cover letter")} name="career-cover-letter" value={form.coverLetter} onChange={update("coverLetter")} />
                <label className="newsletter-consent">
                  <input type="checkbox" checked={Boolean(form.privacyAcknowledged)} onChange={update("privacyAcknowledged")} required />
                  <span>{t("I acknowledge the recruitment privacy notice and understand how my application data will be used.")} <Link to="/privacy#careers">{t("Privacy notice")}</Link></span>
                </label>
                {error && <p className="auth-page__error" role="alert">{error}</p>}
                {showLoginWarning && (
                  <div className="careers-page__login-warning" role="alert">
                    <p>{t("Please complete sign in before submitting your application. Your form details will be kept while you sign in or create an account.")}</p>
                    <Button type="button" variant="secondary" onClick={() => { setLoginWarning(false); setLoginWarningDismissed(true); }}>{t("Cancel")}</Button>
                    <Button type="button" onClick={continueToLogin}>{t("Log in / Create account")}</Button>
                  </div>
                )}
                <Button type="submit" className="auth-page__submit" disabled={submitting}>
                  {submitting ? <><LoadingSpinner />{t("Submitting…")}</> : t("Submit application")}
                </Button>
                <p>{t("At least one professional link or a resume URL is required. Do not include sensitive personal information.")}</p>
              </form>
            )}
          </section>
        </>
      )}
    </main>
  );
}
