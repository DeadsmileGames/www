import { useLanguage } from "../context/LanguageContext";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CaretDown,
  Envelope,
  GameController,
  MagnifyingGlass,
  Wrench,
  User,
  ShoppingCart,
} from "@phosphor-icons/react";
import { api, friendlyErrorMessage } from "../services/api";
import { useToast } from "../components/ui/Toast";

const faqs = [
  [
    "How are game updates installed?",
    "The launcher checks supported games before play and offers an update without replacing the active installation until the new build is ready.",
    "technical",
  ],
  [
    "My itch.io game is not showing. What should I do?",
    "Refresh your linked library from account settings. A game not found is shown separately from a temporary connection problem.",
    "account",
  ],
  [
    "How do cloud saves work?",
    "Supported games synchronize their save before and after play. If both copies changed, the newer cloud copy is kept until you choose what to replace.",
    "technical",
  ],
  [
    "Where are purchases handled?",
    "Purchases are completed and owned on itch.io. Deadsmile Games stores only the verified entitlement needed for your library.",
    "purchase",
  ],
];

const topics = [
  { id: "all", label: "All topics", icon: GameController },
  { id: "technical", label: "Technical issue", icon: Wrench },
  { id: "account", label: "Account", icon: User },
  { id: "purchase", label: "Purchase", icon: ShoppingCart },
];

export function Support() {
  const { t } = useLanguage();
  const { push } = useToast();
  const [open, setOpen] = useState(0);
  const [query, setQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState("all");
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ email: "", category: "technical", message: "" });

  const change = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const visibleFaqs = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return faqs
      .map(([question, answer, category], originalIndex) => ({
        question,
        answer,
        category,
        originalIndex,
      }))
      .filter((item) => activeTopic === "all" || item.category === activeTopic)
      .filter((item) =>
        !term ||
        item.question.toLocaleLowerCase().includes(term) ||
        item.answer.toLocaleLowerCase().includes(term),
      );
  }, [activeTopic, query]);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    try {
      await api.post("/support", form);
      setForm((current) => ({ ...current, message: "" }));
      push(t("Your message was sent. We will reply by email."), "success");
    } catch (error) {
      push(friendlyErrorMessage(error), "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="support-page MC_appPage MC_Support_Center">
      <header className="support-center__hero">
        <p className="support-center__eyebrow">{t("Deadsmile Games Support")}</p>
        <h1>{t("How can we help?")}</h1>
        <p>{t("Account, purchase, launcher and game support from Deadsmile Games.")}</p>
        <label className="support-center__search">
          <MagnifyingGlass size={21} weight="bold" aria-hidden="true" />
          <span className="sr-only">{t("Search support articles")}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(null);
            }}
            placeholder={t("Search support articles")}
            autoComplete="off"
          />
        </label>
      </header>

      <section className="support-center__quick-links" aria-label={t("Quick links")}>
        <a href="mailto:somiarigames@gmail.com" className="support-center__quick-link">
          <Envelope size={24} weight="bold" aria-hidden="true" />
          <span>
            <strong>{t("Email support")}</strong>
            <small>somiarigames@gmail.com</small>
          </span>
          <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
        </a>
        <Link to="/games" className="support-center__quick-link">
          <GameController size={24} weight="bold" aria-hidden="true" />
          <span>
            <strong>{t("Game catalog")}</strong>
            <small>{t("Open a game support page")}</small>
          </span>
          <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
        </Link>
      </section>

      <section className="support-center__topics" aria-labelledby="support-topics-title">
        <header className="support-center__section-heading">
          <div>
            <h2 id="support-topics-title">{t("Browse by topic")}</h2>
            <p>{t("Choose a topic to narrow down the support articles.")}</p>
          </div>
        </header>
        <div className="support-center__topic-grid">
          {topics.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={activeTopic === id ? "support-center__topic is-active" : "support-center__topic"}
              aria-pressed={activeTopic === id}
              onClick={() => {
                setActiveTopic(id);
                setOpen(null);
              }}
            >
              <Icon size={22} weight="bold" aria-hidden="true" />
              <span>{t(label)}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="support-center__columns">
        <section className="support-center__faq" aria-labelledby="support-faq-title">
          <header className="support-center__section-heading">
            <div>
              <h2 id="support-faq-title">{t("FAQ")}</h2>
              <p>{t("Quick answers for launcher, purchases and cloud saves.")}</p>
            </div>
            <span className="support-center__result-count">
              {visibleFaqs.length} {t("articles")}
            </span>
          </header>
          {visibleFaqs.length === 0 ? (
            <div className="support-center__empty" role="status">
              <p>{t("No support articles match your search.")}</p>
              <button
                type="button"
                className="MC_Button MC_Button_Secondary"
                onClick={() => {
                  setQuery("");
                  setActiveTopic("all");
                }}
              >
                {t("Show all topics")}
              </button>
            </div>
          ) : (
            <div className="support-center__accordion">
              {visibleFaqs.map((item, index) => (
                <article className="support-center__article" key={item.question}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(open === index ? null : index)}
                      aria-expanded={open === index}
                      aria-controls={`support-answer-${item.originalIndex}`}
                    >
                      <span>{t(item.question)}</span>
                      <CaretDown size={18} weight="bold" aria-hidden="true" />
                    </button>
                  </h3>
                  {open === index && (
                    <div className="support-center__answer" id={`support-answer-${item.originalIndex}`}>
                      <p>{t(item.answer)}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="support-center__contact" aria-labelledby="support-contact-title">
          <div className="support-center__contact-heading">
            <p className="support-center__eyebrow">{t("Still need help?")}</p>
            <h2 id="support-contact-title">{t("Contact support")}</h2>
            <p>{t("Tell us what happened. Please do not include passwords, tokens or payment details.")}</p>
          </div>
          <form onSubmit={submit} aria-busy={sending}>
            <label>
              {t("Email")}
              <input type="email" required maxLength="254" value={form.email} onChange={change("email")} autoComplete="email" />
            </label>
            <label>
              {t("Category")}
              <select value={form.category} onChange={change("category")}>
                <option value="technical">{t("Technical issue")}</option>
                <option value="account">{t("Account")}</option>
                <option value="purchase">{t("Purchase")}</option>
                <option value="game">{t("Game")}</option>
                <option value="faq">{t("FAQ")}</option>
                <option value="other">{t("Other")}</option>
              </select>
            </label>
            <label>
              {t("Message")}
              <textarea
                required
                minLength="10"
                maxLength="5000"
                rows="6"
                value={form.message}
                onChange={change("message")}
                placeholder={t("What were you trying to do?")}
              />
            </label>
            <small className="support-center__privacy">
              {t("By sending this request, you acknowledge the Privacy Policy.")}{" "}
              <Link to="/privacy">{t("Privacy Policy")}</Link>
            </small>
            <button className="MC_Button MC_Button_Primary" disabled={sending}>
              <span>{sending ? t("Sending…") : t("Send message")}</span>
              <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
