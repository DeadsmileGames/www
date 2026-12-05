export const LAUNCHER_AUTH_CONTEXT_KEY = "deadsmile:auth:launcherFlow";
export const LAUNCHER_AUTH_CONTEXT_TTL_MS = 10 * 60 * 1000;

const STATE_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function parseLauncherAuthContext(rawValue, now = Date.now()) {
  if (typeof rawValue !== "string" || !rawValue) return null;

  try {
    const value = JSON.parse(rawValue);
    if (
      !value ||
      typeof value !== "object" ||
      !STATE_PATTERN.test(value.state || "") ||
      !STATE_PATTERN.test(value.codeChallenge || "") ||
      !Number.isFinite(value.createdAt)
    ) {
      return null;
    }

    const age = now - value.createdAt;
    if (age < -60_000 || age > LAUNCHER_AUTH_CONTEXT_TTL_MS) return null;

    return {
      state: value.state,
      codeChallenge: value.codeChallenge,
      createdAt: value.createdAt,
    };
  } catch {
    return null;
  }
}

export function saveLauncherAuthContext(state, codeChallenge, storage = window.localStorage, now = Date.now()) {
  if (!STATE_PATTERN.test(state || "") || !STATE_PATTERN.test(codeChallenge || "")) return false;

  try {
    storage.setItem(
      LAUNCHER_AUTH_CONTEXT_KEY,
      JSON.stringify({ state, codeChallenge, createdAt: now }),
    );
    return true;
  } catch {
    return false;
  }
}

export function readLauncherAuthContext(storage = window.localStorage, now = Date.now()) {
  try {
    const rawValue = storage.getItem(LAUNCHER_AUTH_CONTEXT_KEY);
    const context = parseLauncherAuthContext(rawValue, now);
    if (!context && rawValue) storage.removeItem(LAUNCHER_AUTH_CONTEXT_KEY);
    return context;
  } catch {
    return null;
  }
}

export function clearLauncherAuthContext(storage = window.localStorage) {
  try {
    storage.removeItem(LAUNCHER_AUTH_CONTEXT_KEY);
  } catch {
    // Storage is optional; the launcher still validates its own pending PKCE request.
  }
}

export function buildLauncherLoginPath(returnTo = "/account", context = readLauncherAuthContext()) {
  const candidate = typeof returnTo === "string" ? returnTo : "/account";
  const safeReturnTo =
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.includes("\\") &&
    !/[\u0000-\u001f]/.test(candidate)
      ? candidate
      : "/account";
  const params = new URLSearchParams({ returnTo: safeReturnTo });
  const validContext = context
    ? parseLauncherAuthContext(JSON.stringify(context))
    : null;

  if (validContext) {
    params.set("client", "launcher");
    params.set("state", validContext.state);
    params.set("code_challenge", validContext.codeChallenge);
  }

  return \`/login?\${params.toString()}\`;
}
