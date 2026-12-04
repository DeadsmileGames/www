import { useCallback, useEffect, useState } from "react";
import { api, friendlyErrorMessage } from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";
import { Button } from "../ui/Button";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import { safeImageUrl } from "../../utils/urls";

const emptyJob = {
  title: "", slug: "", department: "", employmentType: "full_time", workMode: "remote",
  location: "", seniority: "Entry level", summary: "", description: "",
  responsibilities: "", requirements: "", benefits: "", status: "draft",
};
const emptyUpdate = {
  title: "", slug: "", version: "", category: "added", summary: "", body: "", images: [], status: "draft",
};

const ADMIN_LABELS = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
  draft: "Draft",
  published: "Published",
  closed: "Closed",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  security: "Security",
  announcement: "Announcement",
};

function adminLabel(value, t) {
  return t(ADMIN_LABELS[value] || value || "");
}

function toSlug(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120);
}

function Field({ label, value, onChange, type = "text", required = false, maxLength = 180 }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input type={type} value={value} onChange={onChange} required={required} maxLength={maxLength} />
    </label>
  );
}

function TextField({ label, value, onChange, required = false, maxLength = 15000 }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <textarea rows={5} value={value} onChange={onChange} required={required} maxLength={maxLength} />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <select value={value} onChange={onChange}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function ApplicationLink({ label, value }) {
  if (!value) return null;
  return <p><strong>{label}: </strong><a href={value} target="_blank" rel="noopener noreferrer">{value}</a></p>;
}

export function ContentStudioAdmin({ section }) {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyJob);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [decisionId, setDecisionId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const path = section === "careers" ? "/admin/careers"
        : section === "applications" ? "/admin/careers/applications"
        : "/admin/site-updates";
      const result = await api.get(path);
      setItems(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(friendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    setItems([]);
    setForm(section === "siteUpdates" ? emptyUpdate : emptyJob);
    setEditingId(null);
    setFormOpen(false);
    setMessage("");
    void load();
  }, [load, section]);

  const isUpdate = section === "siteUpdates";
  const isApplicationList = section === "applications";
  const initialForm = isUpdate ? emptyUpdate : emptyJob;

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function startCreate() {
    setEditingId(null);
    setForm(initialForm);
    setFormOpen(true);
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm(isUpdate ? {
      title: item.title || "", slug: item.slug || "", version: item.version || "",
      category: item.category || "added", summary: item.summary || "", body: item.body || "",
      images: Array.isArray(item.images) ? item.images.map((image) => ({ url: image.url || "", alt: image.alt || "", caption: image.caption || "" })) : [],
      status: item.status || "draft",
    } : {
      title: item.title || "", slug: item.slug || "", department: item.department || "",
      employmentType: item.employment_type || "full_time", workMode: item.work_mode || "remote",
      location: item.location || "", seniority: item.seniority || "", summary: item.summary || "",
      description: item.description || "", responsibilities: item.responsibilities || "",
      requirements: item.requirements || "", benefits: item.benefits || "", status: item.status || "draft",
    });
    setFormOpen(true);
    setMessage("");
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    const payload = { ...form, slug: toSlug(form.slug || form.title) };
    try {
      const base = isUpdate ? "/admin/site-updates" : "/admin/careers";
      if (editingId) await api.put(`${base}/${encodeURIComponent(editingId)}`, payload);
      else await api.post(base, payload);
      setFormOpen(false);
      setEditingId(null);
      setMessage(t("Saved successfully."));
      await load();
    } catch (err) {
      setError(friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function closeJob(id) {
    if (!window.confirm(t("Close this position? It will no longer accept applications."))) return;
    try {
      await api.delete(`/admin/careers/${encodeURIComponent(id)}`);
      setMessage(t("Position closed."));
      await load();
    } catch (err) {
      setError(friendlyErrorMessage(err));
    }
  }

  async function deleteUpdate(id) {
    if (!window.confirm(t("Delete this update permanently?"))) return;
    try {
      await api.delete(`/admin/site-updates/${encodeURIComponent(id)}`);
      setMessage(t("Update deleted."));
      await load();
    } catch (err) {
      setError(friendlyErrorMessage(err));
    }
  }

  async function decide(application, decision) {
    if (decisionId) return;
    const label = decision === "approved" ? t("approve") : t("reject");
    if (!window.confirm(t("Are you sure you want to {0} this application?", { 0: label }))) return;
    setDecisionId(application.id);
    setError("");
    setMessage("");
    try {
      await api.patch(`/admin/careers/applications/${encodeURIComponent(application.id)}/decision`, { decision });
      setMessage(t("Decision saved and applicant notified."));
      await load();
    } catch (err) {
      setError(friendlyErrorMessage(err));
    } finally {
      setDecisionId(null);
    }
  }

  return (
    <section className="support-card support-contact-panel account-block content-studio-admin">
      <header className="account-row--inline">
        <div className="account-block__head">
          <h2>{t(section === "careers" ? "Careers" : section === "applications" ? "Applications" : "What's new")}</h2>
          <p>{t(section === "careers" ? "Create and publish job openings." : section === "applications" ? "Review candidate information and record a decision." : "Publish versioned release notes and their images on /whatsnew.")}</p>
        </div>
        <Button type="button" variant="secondary" onClick={load} disabled={loading}>{t("Refresh")}</Button>
      </header>

      {error && <p className="admin-modal__error" role="alert">{error}</p>}
      {message && <p className="auth-page__success" role="status">{message}</p>}
      {loading ? <LoadingSpinner /> : null}

      {!isApplicationList && !formOpen && (
        <div className="account-block__foot">
          <Button type="button" onClick={startCreate}>{t(isUpdate ? "New update" : "New position")}</Button>
        </div>
      )}

      {!isApplicationList && formOpen && (
        <form className="content-studio-admin__form" onSubmit={submit}>
          <section className="account-block content-studio-admin__editor">
            <h3>{t(editingId ? "Edit publication" : "Create publication")}</h3>
            <Field label={t("Title")} value={form.title} required onChange={(e) => setField("title", e.target.value)} />
            <Field label={t("Slug")} value={form.slug} onChange={(e) => setField("slug", e.target.value)} />
            {isUpdate ? (
              <>
                <div className="admin-modal__row">
                  <Field label={t("Version")} value={form.version} required maxLength={40} onChange={(e) => setField("version", e.target.value)} />
                  <SelectField label={t("Category")} value={form.category} onChange={(e) => setField("category", e.target.value)} options={[
                    { value: "added", label: t("Added") }, { value: "changed", label: t("Changed") },
                    { value: "fixed", label: t("Fixed") }, { value: "security", label: t("Security") },
                    { value: "announcement", label: t("Announcement") },
                  ]} />
                </div>
                <TextField label={t("Summary")} value={form.summary} onChange={(e) => setField("summary", e.target.value)} maxLength={500} />
                <TextField label={t("Update details")} value={form.body} onChange={(e) => setField("body", e.target.value)} required maxLength={20000} />
                <section className="account-block content-studio-admin__editor">
                  <div className="account-row--inline">
                    <div className="account-block__head">
                      <h3>{t("Release images")}</h3>
                      <p>{t("Add screenshots or artwork to this release. Use HTTPS image links or site assets.")}</p>
                    </div>
                    <Button type="button" variant="secondary" disabled={(form.images || []).length >= 8}
                      onClick={() => setField("images", [...(form.images || []), { url: "", alt: "", caption: "" }])}>
                      {t("Add image")}
                    </Button>
                  </div>
                  {(form.images || []).map((image, index) => {
                    const preview = safeImageUrl(image.url);
                    return (
                      <div className="release-image-editor" key={index}>
                        <div className="account-row--inline">
                          <h4>{t("Image")} {index + 1}</h4>
                          <Button type="button" variant="danger" onClick={() => setField("images", form.images.filter((_, itemIndex) => itemIndex !== index))}>{t("Remove image")}</Button>
                        </div>
                        <Field label={t("Image URL")} value={image.url} onChange={(event) => setField("images", form.images.map((item, itemIndex) => itemIndex === index ? { ...item, url: event.target.value } : item))} maxLength={2000} />
                        <Field label={t("Alternative text")} value={image.alt} required onChange={(event) => setField("images", form.images.map((item, itemIndex) => itemIndex === index ? { ...item, alt: event.target.value } : item))} maxLength={180} />
                        <Field label={t("Caption")} value={image.caption} onChange={(event) => setField("images", form.images.map((item, itemIndex) => itemIndex === index ? { ...item, caption: event.target.value } : item))} maxLength={300} />
                        {preview && <img className="release-image-editor__preview" src={preview} alt={image.alt || ""} loading="lazy" />}
                      </div>
                    );
                  })}
                  {(form.images || []).length === 0 && <p className="admin-manage__empty">{t("No release images added.")}</p>}
                </section>
                <SelectField label={t("Publication status")} value={form.status} onChange={(e) => setField("status", e.target.value)} options={[
                  { value: "draft", label: t("Draft") }, { value: "published", label: t("Published") },
                ]} />
              </>
            ) : (
              <>
                <div className="admin-modal__row">
                  <Field label={t("Department")} value={form.department} required onChange={(e) => setField("department", e.target.value)} />
                  <Field label={t("Seniority")} value={form.seniority} required onChange={(e) => setField("seniority", e.target.value)} />
                </div>
                <div className="admin-modal__row">
                  <SelectField label={t("Employment type")} value={form.employmentType} onChange={(e) => setField("employmentType", e.target.value)} options={[
                    { value: "full_time", label: t("Full-time") }, { value: "part_time", label: t("Part-time") },
                    { value: "contract", label: t("Contract") }, { value: "internship", label: t("Internship") },
                  ]} />
                  <SelectField label={t("Work mode")} value={form.workMode} onChange={(e) => setField("workMode", e.target.value)} options={[
                    { value: "remote", label: t("Remote") }, { value: "hybrid", label: t("Hybrid") }, { value: "on_site", label: t("On-site") },
                  ]} />
                </div>
                <Field label={t("Location")} value={form.location} required onChange={(e) => setField("location", e.target.value)} />
                <TextField label={t("Short summary")} value={form.summary} required onChange={(e) => setField("summary", e.target.value)} maxLength={500} />
                <TextField label={t("Role description")} value={form.description} required onChange={(e) => setField("description", e.target.value)} />
                <TextField label={t("Responsibilities")} value={form.responsibilities} onChange={(e) => setField("responsibilities", e.target.value)} maxLength={10000} />
                <TextField label={t("Requirements")} value={form.requirements} onChange={(e) => setField("requirements", e.target.value)} maxLength={10000} />
                <TextField label={t("Benefits")} value={form.benefits} onChange={(e) => setField("benefits", e.target.value)} maxLength={10000} />
                <SelectField label={t("Publication status")} value={form.status} onChange={(e) => setField("status", e.target.value)} options={[
                  { value: "draft", label: t("Draft") }, { value: "published", label: t("Published") }, { value: "closed", label: t("Closed") },
                ]} />
              </>
            )}
          </section>
          <div className="account-block__foot">
            <Button type="submit" disabled={saving}>{saving ? <><LoadingSpinner />{t("Saving…")}</> : t("Save")}</Button>
            <Button type="button" variant="secondary" disabled={saving} onClick={() => setFormOpen(false)}>{t("Cancel")}</Button>
          </div>
        </form>
      )}

      {!loading && !formOpen && isApplicationList && items.length === 0 && (
        <p className="admin-manage__empty">{t("No applications have been submitted.")}</p>
      )}

      {!loading && !formOpen && items.length > 0 && (
        <div className="admin-manage">
          <section className="admin-manage__section content-studio-admin__list">
            {items.map((item) => (
              <article className="admin-manage__item" key={item.id}>
                <div className="account-block">
                  {isApplicationList ? (
                    <>
                      <h3>{item.full_name || item.account_username || t("Applicant")}</h3>
                      <p>{item.job_title} · {adminLabel(item.status, t)} · {new Date(item.submitted_at).toLocaleString()}</p>
                      <p><strong>{t("Account email")}: </strong>{item.email}</p>
                      <p><strong>{t("Phone")}: </strong>{item.phone || "—"}</p>
                      <p><strong>{t("Location")}: </strong>{item.location || "—"}</p>
                      <ApplicationLink label="LinkedIn" value={item.linkedin_url} />
                      <ApplicationLink label={t("Portfolio")} value={item.portfolio_url} />
                      <ApplicationLink label="GitHub" value={item.github_url} />
                      <ApplicationLink label={t("Resume / CV")} value={item.resume_url} />
                      {item.experience && <><h4>{t("Experience")}</h4><p>{item.experience}</p></>}
                      {item.cover_letter && <><h4>{t("Cover letter")}</h4><p>{item.cover_letter}</p></>}
                      {item.status === "pending" && (
                        <div className="account-block__foot">
                          <Button type="button" disabled={Boolean(decisionId)} onClick={() => decide(item, "approved")}>{decisionId === item.id ? <LoadingSpinner /> : t("Approve")}</Button>
                          <Button type="button" variant="secondary" disabled={Boolean(decisionId)} onClick={() => decide(item, "rejected")}>{t("Reject")}</Button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <h3>{item.title}</h3>
                      <p>{isUpdate ? `${item.version || ""} · ${adminLabel(item.category, t)} · ${adminLabel(item.status, t)}` : `${item.department} · ${adminLabel(item.employment_type, t)} · ${adminLabel(item.work_mode, t)} · ${adminLabel(item.status, t)}`}</p>
                      <p>{item.summary}</p>
                      {isUpdate && item.images?.[0]?.url && safeImageUrl(item.images[0].url) && <img className="content-studio-admin__release-thumb" src={safeImageUrl(item.images[0].url)} alt={item.images[0].alt || ""} loading="lazy" />}
                      <div className="admin-manage__item-actions">
                        <Button type="button" variant="secondary" onClick={() => startEdit(item)}>{t("Edit")}</Button>
                        {section === "careers" ? (
                          item.status !== "closed" && <Button type="button" variant="secondary" onClick={() => closeJob(item.id)}>{t("Close position")}</Button>
                        ) : (
                          <Button type="button" variant="danger" onClick={() => deleteUpdate(item.id)}>{t("Delete")}</Button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </article>
            ))}
          </section>
        </div>
      )}
    </section>
  );
}
