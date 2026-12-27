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
  const [entry, hierarchy, menuStyles, brandStyles, globalStyles] = await Promise.all([
    readFile(new URL("../src/main.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/hierarchy.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/header-utility-width.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/brand-colors.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/global.css", import.meta.url), "utf8"),
  ]);

  assert.match(entry, /\.\/styles\/hierarchy\.css/);
  assert.match(entry, /\.\/styles\/header-utility-width\.css/);
  assert.match(entry, /\.\/styles\/brand-colors\.css/);
  assert.match(hierarchy, /--ds-type-h1:/);
  assert.match(hierarchy, /--ds-type-h2:/);
  assert.match(hierarchy, /--ds-section-space:/);
  assert.match(hierarchy, /--ds-tracking-heading:/);
  assert.match(hierarchy, /--ds-tracking-label:\s*0\.075em/);
  assert.match(hierarchy, /letter-spacing:\s*var/);
  assert.match(hierarchy, /@media \(max-width: 760px\)/);
  assert.match(hierarchy, /text-wrap: balance/);
  assert.match(hierarchy, /max-width: var\(--ds-reading-width\)/);
  assert.match(menuStyles, /width: 100%/);
  assert.match(menuStyles, /max-width: none/);

  // The brand palette must feed the legacy semantic tokens used across existing pages.
  assert.match(brandStyles, /--color-background-alt: var\(--ds-charcoal\)/);
  assert.match(brandStyles, /--color-surface: var\(--ds-surface\)/);
  assert.match(brandStyles, /--color-accent: var\(--ds-red\)/);
  assert.match(brandStyles, /--color-success:/);
  assert.doesNotMatch(globalStyles, /^\s*--color-[\w-]+\s*:/m, "semantic color tokens should have one source of truth");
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


test("About page preserves the studio story and provides art-led, localized content", async () => {
  const [about, aboutStyles, messages] = await Promise.all([
    readFile(new URL("../src/pages/About.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/about.css", import.meta.url), "utf8"),
    readFile(new URL("../src/i18n/messages.json", import.meta.url), "utf8"),
  ]);
  assert.ok(about.includes("Deadsmile Games was founded by Lucas Eduardo Duarte Pereira"));
  assert.ok(about.includes("What started as a personal vision"));
  assert.ok(about.includes("The studio is led by people"));
  assert.ok(about.includes("abbys-restless-heart/1.png"));
  assert.ok(about.includes("screenshots/light/1.png"));
  assert.ok(about.includes('width="1080" height="1080"'));
  assert.ok(about.includes('width="935" height="628"'));
  assert.ok(about.includes('loading="eager"'));
  assert.ok(about.includes('loading="lazy"'));
  assert.ok(about.includes("mailto:deadsmilegames@gmail.com"));
  assert.ok(about.includes('to="/support"'));
  assert.ok(about.includes('rel="noopener noreferrer"'));
  assert.ok(aboutStyles.includes("@media (max-width: 760px)"));
  assert.ok(aboutStyles.includes("prefers-reduced-motion: reduce"));
  assert.ok(!about.includes("<main"));
  const catalogs = JSON.parse(messages);
  for (const locale of ["pt-BR", "es"]) {
    for (const key of ["General enquiries", "Player support", "Follow our work", "What started as a personal vision became a studio focused on worlds with feeling, challenge and memory. Deadsmile exists to create games that players carry with them: stories they talk about, mechanics they learn deeply, and moments that feel personal."]) {
      assert.ok(catalogs[locale][key], `missing ${locale} translation: ${key}`);
    }
  }
});

test("copyright keeps normal text spacing while editorial micro-labels retain intentional tracking", async () => {
  const hierarchy = await readFile(new URL("../src/styles/hierarchy.css", import.meta.url), "utf8");
  const labelRule = hierarchy.match(/:where\(\.eyebrow, \.game-card__meta, \.game-meta dt, \.news-tile small\)\s*\{([^}]*)\}/);
  const copyrightRule = hierarchy.match(/\.copyright\s*\{([^}]*)\}/);

  assert.ok(labelRule, "editorial micro-label rule should remain explicitly scoped");
  assert.match(labelRule[1], /letter-spacing:\s*var/);
  assert.match(labelRule[1], /text-transform:\s*uppercase/);
  assert.doesNotMatch(labelRule[1], /copyright/i);

  assert.ok(copyrightRule, "copyright should have its own typography rule");
  assert.match(copyrightRule[1], /letter-spacing:\s*normal/);
  assert.match(copyrightRule[1], /text-transform:\s*none/);
  assert.match(copyrightRule[1], /font-weight:\s*400/);
});
