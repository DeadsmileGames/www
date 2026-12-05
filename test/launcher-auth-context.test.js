import assert from "node:assert/strict";
import test from "node:test";
import {
  LAUNCHER_AUTH_CONTEXT_KEY,
  LAUNCHER_AUTH_CONTEXT_TTL_MS,
  buildLauncherLoginPath,
  clearLauncherAuthContext,
  parseLauncherAuthContext,
  readLauncherAuthContext,
  saveLauncherAuthContext,
} from "../src/utils/launcherAuthContext.js";

const state = "S".repeat(43);
const codeChallenge = "C".repeat(43);

function createStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
}

test("launcher browser context is stored without the PKCE verifier and survives a same-browser registration flow", () => {
  const storage = createStorage();
  assert.equal(saveLauncherAuthContext(state, codeChallenge, storage, 1_000), true);
  const context = readLauncherAuthContext(storage, 2_000);
  assert.deepEqual(context, { state, codeChallenge, createdAt: 1_000 });
  assert.equal("codeVerifier" in context, false);

  const loginPath = buildLauncherLoginPath("/account", context);
  const url = new URL(loginPath, "https://deadsmilegames.com");
  assert.equal(url.pathname, "/login");
  assert.equal(url.searchParams.get("client"), "launcher");
  assert.equal(url.searchParams.get("state"), state);
  assert.equal(url.searchParams.get("code_challenge"), codeChallenge);
  assert.equal(url.searchParams.get("returnTo"), "/account");
});

test("launcher browser context expires with the native ten-minute request lifetime", () => {
  const raw = JSON.stringify({ state, codeChallenge, createdAt: 5_000 });
  assert.ok(parseLauncherAuthContext(raw, 5_000 + LAUNCHER_AUTH_CONTEXT_TTL_MS));
  assert.equal(parseLauncherAuthContext(raw, 5_001 + LAUNCHER_AUTH_CONTEXT_TTL_MS), null);
});

test("invalid or malformed launcher contexts are rejected and removed from storage", () => {
  const storage = createStorage();
  storage.setItem(LAUNCHER_AUTH_CONTEXT_KEY, JSON.stringify({
    state: "short",
    codeChallenge,
    createdAt: 1_000,
  }));
  assert.equal(readLauncherAuthContext(storage, 1_000), null);
  assert.equal(storage.getItem(LAUNCHER_AUTH_CONTEXT_KEY), null);
  assert.equal(parseLauncherAuthContext("{not json", 1_000), null);
});

test("launcher login return paths reject protocol-relative and backslash redirects", () => {
  const context = { state, codeChallenge, createdAt: Date.now() };
  const external = new URL(buildLauncherLoginPath("//attacker.example", context), "https://deadsmilegames.com");
  assert.equal(external.pathname, "/login");
  assert.equal(external.searchParams.get("returnTo"), "/account");
  assert.equal(external.searchParams.get("client"), "launcher");

  const backslash = new URL(buildLauncherLoginPath("/\\\\attacker.example", context), "https://deadsmilegames.com");
  assert.equal(backslash.searchParams.get("returnTo"), "/account");
});

test("launcher browser context can be explicitly cleared after the handoff is issued", () => {
  const storage = createStorage();
  saveLauncherAuthContext(state, codeChallenge, storage, 1_000);
  clearLauncherAuthContext(storage);
  assert.equal(storage.getItem(LAUNCHER_AUTH_CONTEXT_KEY), null);
});
