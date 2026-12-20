import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const SITE_DIR = path.resolve("tess-out/site");

const REQUIRED_PAGES = [
  "index.html",
  "guide/index.html",
  "architecture/index.html",
  "renderer/index.html",
  "plugins/index.html",
  "api/index.html",
  "license/index.html",
];

const REQUIRED_ASSETS = [
  "assets/base.css",
  "assets/site.css",
  "assets/site.js",
  "assets/highlight.js",
  "favicon.ico",
];

test("all required pages and assets exist", () => {
  for (const rel of [...REQUIRED_PAGES, ...REQUIRED_ASSETS]) {
    const full = path.join(SITE_DIR, rel);
    assert.ok(fs.existsSync(full), `missing generated artifact: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `empty generated artifact: ${rel}`);
  }
});

test("doc pages contain TOC sidebars and Mosaic branding", () => {
  for (const rel of ["guide/index.html", "architecture/index.html", "renderer/index.html", "plugins/index.html"]) {
    const html = fs.readFileSync(path.join(SITE_DIR, rel), "utf8");
    assert.ok(html.includes("∵"), `${rel} missing Mosaic brand mark`);
    assert.ok(html.includes('class="toc-list"'), `${rel} missing rendered TOC`);
    assert.ok(!html.includes(".md\""), `${rel} contains unrewritten .md link`);
  }
});

test("all internal relative links resolve cleanly", () => {
  function walk(dir, out = []) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p, out);
      else if (ent.name.endsWith(".html")) out.push(p);
    }
    return out;
  }

  const htmlFiles = walk(SITE_DIR);
  assert.ok(htmlFiles.length >= 10, `expected >= 10 HTML pages (including API docs), got ${htmlFiles.length}`);

  const hrefRe = /href="([^"]+)"/g;
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const baseDir = path.dirname(file);
    let m;
    while ((m = hrefRe.exec(html)) !== null) {
      const target = m[1];
      if (
        target.startsWith("http://") ||
        target.startsWith("https://") ||
        target.startsWith("mailto:") ||
        target.startsWith("#")
      ) {
        continue;
      }
      const clean = target.split("#")[0];
      if (!clean) continue;
      let resolved = path.resolve(baseDir, clean);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        resolved = path.join(resolved, "index.html");
      }
      assert.ok(
        fs.existsSync(resolved),
        `broken link "${target}" in ${path.relative(SITE_DIR, file)} -> ${path.relative(SITE_DIR, resolved)}`
      );
    }
  }
});
