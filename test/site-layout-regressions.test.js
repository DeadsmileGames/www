import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("the main content area fills at least the viewport height", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /main\s*\{\s*min-height:\s*100vh;\s*min-height:\s*100svh;/);
});

test("the About page starts with a neutral near-black editorial hero", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  const heroRules = css.match(/\\.about-editorial__intro\\s*\\{[^}]*\\}/g) || [];
  assert.ok(heroRules.some((rule) => /background:\\s*#090909\\s*;/.test(rule)));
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