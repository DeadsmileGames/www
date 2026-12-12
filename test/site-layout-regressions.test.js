import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("the main content area fills at least the viewport height", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /main\s*\{\s*min-height:\s*100vh;\s*min-height:\s*100svh;/);
});

test("the About hero uses the requested neutral near-black background", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  const heroRules = css.match(/\.studio-page__hero\s*\{[^}]*\}/g) || [];
  assert.ok(heroRules.some((rule) => /background:\s*#090909\s*;/.test(rule)));
});

test("the launcher download action has platform-specific destinations and safe external-link attributes", async () => {
  const source = await readFile(new URL("../src/pages/Launcher.jsx", import.meta.url), "utf8");
  assert.match(source, /runtimePlatform === "windows"/);
  assert.match(source, /runtimePlatform === "android"/);
  assert.match(source, /runtimePlatform === "macos"/);
  assert.match(source, /runtimePlatform === "linux"/);
  assert.match(source, /https:\/\/github\.com\/DeadsmileGames\/mobile-app\/releases\/latest/);
  assert.match(source, /target="_blank"\s+rel="noopener noreferrer"/);
});

test("Minecraft adaptation uses Deadsmile red and the shared login background", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /--ds-brand-red:\s*#e63236/);
  assert.match(css, /--mc-vanilla-green-5:\s*var\(--ds-brand-red\)/);
  assert.match(css, /backgroundLogin\.png/);
});

test("admin workspace has an independent layout instead of Account Settings classes", async () => {
  const source = await readFile(new URL("../src/components/admin/AdminComposer.jsx", import.meta.url), "utf8");
  assert.match(source, /className="admin-page__layout"/);
  assert.match(source, /className="admin-page__nav"/);
  assert.match(source, /className="admin-page__content"/);
  assert.doesNotMatch(source, /className="account-page__layout"/);
});

test("support page exposes topic filtering and keeps the existing support endpoint", async () => {
  const source = await readFile(new URL("../src/pages/Support.jsx", import.meta.url), "utf8");
  assert.match(source, /api\.post\("\/support", form\)/);
  assert.match(source, /support-center__search/);
  assert.match(source, /support-center__topic-grid/);
  assert.match(source, /support-center__accordion/);
});
