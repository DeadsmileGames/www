import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

function relativeLuminance(hex) {
  const channels = hex.match(/[\da-f]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrastRatio(foreground, background) {
  const values = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("global visual hierarchy and brand system use shared responsive tokens", async () => {
  const [entry, hierarchy, menuStyles, brandStyles] = await Promise.all([
    readFile(new URL("../src/main.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/hierarchy.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/header-utility-width.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/brand-colors.css", import.meta.url), "utf8"),
    readFile(new URL("../src/i18n/messages.json", import.meta.url), "utf8"),
  ]);

  assert.match(entry, /\.\/styles\/hierarchy\.css/);
  assert.match(entry, /\.\/styles\/header-utility-width\.css/);
  assert.match(entry, /\.\/styles\/brand-colors\.css/);
  assert.match(hierarchy, /--ds-type-h1:/);
  assert.match(hierarchy, /--ds-type-h2:/);
  assert.match(hierarchy, /--ds-section-space:/);
  assert.match(hierarchy, /@media \(max-width: 760px\)/);
  assert.match(hierarchy, /text-wrap: balance/);
  assert.match(hierarchy, /max-width: var\(--ds-reading-width\)/);
  assert.match(menuStyles, /width: 100%/);
  assert.match(menuStyles, /max-width: none/);

  // The brand palette must feed the legacy semantic tokens used across existing pages.
  assert.match(brandStyles, /--color-background-alt: var\(--ds-charcoal\)/);
  assert.match(brandStyles, /--color-surface: var\(--ds-surface\)/);
  assert.match(brandStyles, /--color-accent: var\(--ds-red\)/);
  assert.match(brandStyles, /--ds-wine:/);
  assert.match(brandStyles, /--ds-red-hover:/);
  assert.match(brandStyles, /--ds-red-action: #c62828/);
  assert.match(brandStyles, /--ds-red-action-hover: #b3262d/);
  assert.ok(contrastRatio("#ffffff", "#c62828") >= 4.5, "primary action text must meet WCAG AA");
  assert.ok(contrastRatio("#ffffff", "#b3262d") >= 4.5, "hover action text must meet WCAG AA");

  // Global component coverage and explicit component specificity prevent regressions
  // caused by :where() zero-specificity overrides.
  assert.match(brandStyles, /\.site-header__link\.is-active/);
  assert.match(brandStyles, /\.btn--primary:hover/);
  assert.match(brandStyles, /\.studio-game-strip/);
  assert.match(brandStyles, /\.game-meta/);
  assert.match(brandStyles, /input\[type="checkbox"\]/);
  assert.match(brandStyles, /:focus-visible/);
  assert.match(brandStyles, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(brandStyles, /:where\(/);
});


test("About page uses the studio identity and keeps brand surfaces gradient-free", async () => {
  const [about, aboutStyles, brandStyles, messages] = await Promise.all([
    readFile(new URL("../src/pages/About.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/pages/About.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/brand-colors.css", import.meta.url), "utf8"),
    readFile(new URL("../src/i18n/messages.json", import.meta.url), "utf8"),
  ]);

  assert.match(about, /\.\/About\.css/);
  assert.ok(about.includes("Text, terminals, traps."));
  assert.equal(about.includes("become part of people's lives"), false);
  assert.match(about, /Pale Luna/);
  assert.match(about, /LIGHT/);
  assert.match(about, /Averna/);
  assert.match(about, /teamdeadsmile/);
  assert.doesNotMatch(about, /aria-hidden="true">↗/);
  assert.doesNotMatch(about, /<main className=/);
  assert.match(aboutStyles, /var\(--ds-ink\)/);
  assert.match(aboutStyles, /var\(--ds-charcoal\)/);
  assert.match(aboutStyles, /var\(--ds-red-border\)/);
  assert.doesNotMatch(aboutStyles, /#c2b9ba|#171516|#2d2526/i);
  assert.doesNotMatch(aboutStyles, /gradient/i);
  assert.doesNotMatch(brandStyles, /gradient/i);

  const catalogs = JSON.parse(messages);
  for (const locale of ["en", "pt-BR", "es"]) {
    assert.equal(catalogs[locale]["Text, terminals, traps."].length > 0, true);
    assert.equal(catalogs[locale]["The work between releases."].length > 0, true);
  }
  assert.equal(messages.includes("worlds with feeling, challenge and memory"), false);
  assert.equal(messages.includes("Small studio, long memory."), false);
});
