import assert from "node:assert/strict";
import test from "node:test";
import { access, readFile } from "node:fs/promises";

test("the abandoned press kit route, navigation link, and page component are removed", async () => {
  const [app, footer, skeleton, sitemap] = await Promise.all([
    readFile(new URL("../src/App.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/layout/Footer.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/ui/Skeleton.jsx", import.meta.url), "utf8"),
    readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(app, /presskit|PressKit/i);
  assert.doesNotMatch(footer, /\/presskit|Press Kit/i);
  assert.doesNotMatch(skeleton, /presskit|press-kit/i);
  assert.doesNotMatch(sitemap, /\/presskit/i);
  await assert.rejects(access(new URL("../src/pages/PressKit.jsx", import.meta.url)));
});