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

test("Minecraft adaptation uses Minecraft green and the shared login background", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /--ds-brand-red:\s*#3c8527/);
  assert.match(css, /--mc-vanilla-green-5:\s*var\(--ds-brand-red\)/);\n  assert.match(css, /--mc-core-green-1:\s*#a0e081/);
  assert.match(css, /backgroundLogin\.png/);
});

test("admin keeps its original design and uses the Minecraft main grid area", async () => {
  const source = await readFile(new URL("../src/components/admin/AdminComposer.jsx", import.meta.url), "utf8");
  assert.match(source, /className="account-page container"/);
  assert.match(source, /className="account-page__layout layout__main-container"/);
  assert.match(source, /className="account-page__content"/);
  assert.doesNotMatch(source, /admin-page__/);
});

test("support page exposes topic filtering and keeps the existing support endpoint", async () => {
  const source = await readFile(new URL("../src/pages/Support.jsx", import.meta.url), "utf8");
  assert.match(source, /api\.post\("\/support", form\)/);
  assert.match(source, /support-center__search/);
  assert.match(source, /support-center__topic-grid/);
  assert.match(source, /support-center__accordion/);
});


test("Videos hero forces square Minecraft surfaces", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\.MC_appPage \.videos-rockstar-hero__layout \{[^}]*border-radius: 0;/s);
  assert.match(css, /\.MC_appPage \.videos-rockstar-hero__media \{[^}]*border-radius: 0;/s);
  assert.match(css, /\.MC_appPage \.videos-rockstar-hero__panel \{[^}]*border-radius: 0;/s);
});

test("Games listing keeps Minecraft listingF padding and aligned actions", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\.MC_appPage \.games-page \.MC_listingF_container \{[^}]*padding: 16px;/s);
  assert.match(css, /\.MC_appPage \.games-page \.MC_listingF_gameTile \.MC_listingF_dsActions \{[^}]*display: grid;/s);
  assert.match(css, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
});

test("the Home videos section uses the same off-black Minecraft canvas as the page", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\.MC_appPage \.studio-videos \{ background: var\(--mc-core-off-black\); \}/);
});


test("Account and Library use the Minecraft page frame and semantic listing structure", async () => {
  const account = await readFile(new URL("../src/pages/Account.jsx", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/pages/Library.jsx", import.meta.url), "utf8");
  assert.match(account, /className="account-page MC_Account_Page MC_appPage"/);
  assert.match(account, /layout__side-navigation side-navigation/);
  assert.match(library, /className="library-page MC_appPage"/);
  assert.match(library, /<ul className="library-page__grid MC_listingF MC_Deadsmile_MainGrid">/);
});

test("Soundtracks use grouped Minecraft sections and the off-black page surface", async () => {
  const source = await readFile(new URL("../src/pages/Soundtracks.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(source, /className="videos-page MC_appPage MC_SoundtracksPage"/);
  assert.match(source, /className="soundtracks-game"/);
  assert.match(css, /\\.MC_appPage \\.studio-videos \\{ background: var\\(--mc-core-off-black, #171615\\); \\}/);
});

test("Header account controls and menus have dedicated Minecraft styles", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\\.MC_globalHeaderA \\.MC_globalHeaderA_accountGlyph \\{/);
  assert.match(css, /\\.MC_globalHeaderA_accountMenu \\{/);
  assert.match(css, /\\.MC_globalHeaderA_accountMenu\\[hidden\\]/);
});

test("Premiere and video player overlays use square Minecraft panels", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\\.premiere-banner--fullscreen \\{/);
  assert.match(css, /\\.video-overlay__player \\{/);
  assert.match(css, /\\.video-overlay__related-tile \\{/);
});

test("Homepage editorial cards use consistent image proportions", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\\.MC_Home_News \\.news-grid \\{[\\s\\S]*?grid-template-columns:repeat\\(3,minmax\\(0,1fr\\)\\)/);
  assert.match(css, /\\.MC_Home_News \\.news-tile>a:first-child img \\{/);
});
