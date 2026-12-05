import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, EnvelopeSimple, WarningCircle } from "@phosphor-icons/react";
import { useLanguage } from "../context/LanguageContext";
import { api, friendlyErrorMessage } from "../services/api";

const copy = {
  en: {
    loading: "Waiting for Deadsmile Games Launcher to verify your sign-in…",
    success: "Sign-in complete",
    successMessage: "Your account is now connected to Deadsmile Games Launcher. You can now close this tab and return to the launcher.",
    error: "Sign-in not completed",
    invalid: "This sign-in request is invalid or has expired. Start sign-in again from Deadsmile Games Launcher.",
    openLauncher: "Open Deadsmile Games Launcher",
    returnToSignIn: "Return to sign in",
  },
  "pt-BR": {
    loading: "Aguardando o Deadsmile Games Launcher confirmar seu acesso…",
    success: "Acesso concluído",
    successMessage: "Sua conta está conectada ao Deadsmile Games Launcher. Agora você pode fechar esta aba e voltar para o launcher.",
    error: "Acesso não concluído",
    invalid: "Esta solicitação de acesso é inválida ou expirou. Inicie o acesso novamente pelo Deadsmile Games Launcher.",
    openLauncher: "Abrir Deadsmile Games Launcher",
    returnToSignIn: "Voltar para o login",
  },
  es: {
    loading: "Esperando a que Deadsmile Games Launcher verifique tu inicio de sesión…",
    success: "Inicio de sesión completado",
    successMessage: "Tu cuenta ya está conectada a Deadsmile Games Launcher. Ahora puedes cerrar esta pestaña y volver al launcher.",
    error: "Inicio de sesión no completado",
    invalid: "Esta solicitud de inicio de sesión no es válida o ha caducado. Vuelve a iniciar sesión desde Deadsmile Games Launcher.",
    openLauncher: "Abrir Deadsmile Games Launcher",
    returnToSignIn: "Volver al inicio de sesión",
  },
};

function readHandoffPayload() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const keys = Array.from(params.keys()).sort().join(",");
  return {
    code: params.getAll("code").length === 1 ? params.get("code") : "",
    state: params.getAll("state").length === 1 ? params.get("state") : "",
    codeChallenge:
      params.getAll("code_challenge").length === 1
        ? params.get("code_challenge")
        : "",
    validKeys: keys === "code,code_challenge,state" &&
      params.getAll("code").length === 1 &&
      params.getAll("state").length === 1 &&
      params.getAll("code_challenge").length === 1,
  };
}

export function LauncherCallback() {
  const { language, t } = useLanguage();
  const [handoff] = useState(readHandoffPayload);
  const [result, setResult] = useState({ status: "loading", message: "" });
  const labels = copy[language] || copy.en;
  const callbackUrl =
    handoff.code && handoff.state
      ? `deadsmile://auth/callback?code=${encodeURIComponent(handoff.code)}&state=${encodeURIComponent(handoff.state)}`
      : "";

  useEffect(() => {
    window.history.replaceState(window.history.state, "", window.location.pathname);

    if (
      !handoff.validKeys ||
      !/^[A-Za-z0-9_-]{43}$/.test(handoff.code) ||
      !/^[A-Za-z0-9_-]{43}$/.test(handoff.state) ||
      !/^[A-Za-z0-9_-]{43}$/.test(handoff.codeChallenge)
    ) {
      setResult({ status: "error", message: t(labels.invalid) });
      return undefined;
    }

    let active = true;
    let launchTimer;
    let pollTimer;
    let confirmationTimer;
    const startedAt = Date.now();

    launchTimer = window.setTimeout(() => {
      if (active) window.location.assign(callbackUrl);
    }, 250);

    const finishWithError = (message) => {
      if (!active) return;
      setResult({ status: "error", message });
    };

    const pollStatus = async () => {
      if (!active) return;
      try {
        const status = await api.post("/auth/launcher/status", {
          state: handoff.state,
          codeChallenge: handoff.codeChallenge,
        });
        if (!active) return;

        if (status?.status === "completed") {
          confirmationTimer = window.setTimeout(() => {
            if (active) setResult({ status: "success", message: t(labels.successMessage) });
          }, 1000);
          return;
        }
        if (status?.status === "expired") {
          finishWithError(t(labels.invalid));
          return;
        }
      } catch (error) {
        if (!active) return;
        if (error?.status >= 400 && error.status < 500 && error.status !== 429) {
          finishWithError(friendlyErrorMessage(error) || t(labels.invalid));
          return;
        }
      }

      if (Date.now() - startedAt >= 90_000) {
        finishWithError(t(labels.invalid));
        return;
      }
      pollTimer = window.setTimeout(pollStatus, 1500);
    };

    pollTimer = window.setTimeout(pollStatus, 500);
    return () => {
      active = false;
      window.clearTimeout(launchTimer);
      window.clearTimeout(pollTimer);
      window.clearTimeout(confirmationTimer);
    };
  }, [
    callbackUrl,
    handoff.code,
    handoff.state,
    handoff.codeChallenge,
    handoff.validKeys,
    t,
    labels.invalid,
    labels.successMessage,
  ]);

  const Icon =
    result.status === "success"
      ? CheckCircle
      : result.status === "error"
        ? WarningCircle
        : EnvelopeSimple;

  return (
    <section className="newsletter-action page-section">
      <div
        className="newsletter-action__card"
        role={result.status === "error" ? "alert" : "status"}
        aria-live="polite"
        aria-busy={result.status === "loading"}
      >
        <span className={`newsletter-action__icon newsletter-action__icon--${result.status}`}>
          <Icon size={30} weight="bold" />
        </span>
        <h1>
          {result.status === "loading"
            ? t(labels.loading)
            : result.status === "success"
              ? t(labels.success)
              : t(labels.error)}
        </h1>
        {result.status === "loading" ? (
          <>
            <div className="save-progress" aria-hidden="true">
              <div className="save-progress__bar" />
            </div>
            {callbackUrl && (
              <a className="btn btn--primary" href={callbackUrl}>
                {t(labels.openLauncher)}
              </a>
            )}
          </>
        ) : (
          <p>{result.message}</p>
        )}
        {result.status === "error" && (
          <Link className="btn btn--primary" to="/login" replace>
            {t(labels.returnToSignIn)}
          </Link>
        )}
      </div>
    </section>
  );
}
