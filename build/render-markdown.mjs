#!/usr/bin/env node
// CommonMark + GFM Markdown-to-HTML and TOC renderer for mosaic-engine.dev
//
// Usage:
//   node build/render-markdown.mjs [--toc-depth <N>] <file.md>
//
// When `--toc-depth <N>` (N > 0) is passed, stdout emits:
//   <html_utf8>\0<toc_utf8>

import fs from "node:fs";
import MarkdownIt from "markdown-it";

function escapeAttr(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function makeSlug(text) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 65 && c <= 90) {
      out += String.fromCharCode(c + 32);
    } else if (
      (c >= 97 && c <= 122) ||
      (c >= 48 && c <= 57) ||
      c === 45 ||
      c === 95
    ) {
      out += text[i];
    } else if (c === 32) {
      out += "-";
    }
  }
  return out;
}

function inlinePlainText(inlineToken) {
  if (!inlineToken || !Array.isArray(inlineToken.children)) {
    return inlineToken?.content || "";
  }
  let out = "";
  for (const child of inlineToken.children) {
    if (child.type === "text" || child.type === "code_inline") {
      out += child.content;
    } else if (child.type === "softbreak" || child.type === "hardbreak") {
      out += " ";
    }
  }
  return out;
}

function parseFenceInfo(info) {
  const trimmed = (info || "").trim();
  if (!trimmed) return { lang: "", title: "" };
  const sepIdx = trimmed.search(/[\s,]/);
  const lang = sepIdx === -1 ? trimmed : trimmed.slice(0, sepIdx);
  const meta = sepIdx === -1 ? "" : trimmed.slice(sepIdx);
  let title = "";
  const titleMatch = meta.match(/(?:^|[\s,])title=(?:"([^"]*)"|'([^']*)'|([^\s,]+))/);
  if (titleMatch) {
    title = titleMatch[1] ?? titleMatch[2] ?? titleMatch[3] ?? "";
  }
  return { lang, title };
}

function renderMarkdown(markdown, tocDepth) {
  const md = new MarkdownIt({
    html: true,
    linkify: false,
    typographer: false,
  });

  const slugCounts = new Map();
  const tocItems = [];

  md.core.ruler.push("heading_ids_and_toc", (state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.type === "heading_open") {
        const level = Number(tok.tag.slice(1));
        const inlineTok = tokens[i + 1];
        const plain = inlinePlainText(inlineTok);
        const base = makeSlug(plain) || "section";
        const count = slugCounts.get(base) || 0;
        slugCounts.set(base, count + 1);
        const slug = count === 0 ? base : `${base}-${count}`;
        tok.attrSet("id", slug);
        if (tocDepth > 0 && level >= 2 && level <= tocDepth) {
          tocItems.push({ level, slug, text: plain });
        }
      }
    }
  });

  md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const { lang, title } = parseFenceInfo(token.info);
    const attrs = [];
    if (lang) attrs.push(`data-lang="${escapeAttr(lang)}"`);
    if (title) attrs.push(`data-title="${escapeAttr(title)}"`);
    attrs.push('data-noplay="true"');
    const attrStr = attrs.length > 0 ? " " + attrs.join(" ") : "";
    return `<pre class="doc-code"><code${attrStr}>${escapeHtml(token.content)}</code></pre>\n`;
  };

  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>\n';
  md.renderer.rules.table_close = () => "</table></div>\n";

  const html = md.render(markdown);
  let toc = "";
  if (tocDepth > 0 && tocItems.length > 0) {
    const lis = tocItems
      .map(
        (it) =>
          `<li class="toc-item toc-h${it.level}"><a href="#${escapeAttr(it.slug)}">${escapeHtml(it.text)}</a></li>`
      )
      .join("\n");
    toc = `<ul class="toc-list">\n${lis}\n</ul>\n`;
  }
  return { html, toc };
}

let tocDepth = 0;
const files = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--toc-depth") {
    tocDepth = Number(argv[++i] || "0");
  } else {
    files.push(argv[i]);
  }
}

if (files.length === 0) {
  console.error("Usage: render-markdown.mjs [--toc-depth <N>] <file.md>");
  process.exit(1);
}

const input = files.map((f) => fs.readFileSync(f, "utf8")).join("\n\n");
const { html, toc } = renderMarkdown(input, tocDepth);
if (tocDepth > 0) {
  process.stdout.write(html);
  process.stdout.write("\0");
  process.stdout.write(toc);
} else {
  process.stdout.write(html);
}
