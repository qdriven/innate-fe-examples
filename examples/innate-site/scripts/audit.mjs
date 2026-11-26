#!/usr/bin/env node
/**
 * 静态产物体检。
 *
 * 跑在 `pnpm build` 之后，检查三件容易回归、又不容易靠肉眼发现的事：
 *   1. 交互元素嵌套（a/button 里再套 a/button）—— 无效 HTML，也是键盘焦点陷阱
 *   2. 锚点遮挡 —— 页内链接指向的 id 是否都存在
 *   3. 邮箱泄漏 —— 站内不公开邮箱，产物里就不该出现
 *
 * 用法：node scripts/audit.mjs [产物目录]
 */

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const outDir = resolve(process.argv[2] ?? "out");
const htmlPath = join(outDir, "index.html");

const INTERACTIVE = ["a", "button", "input", "select", "textarea", "summary"];

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.error(`  ✗ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);

if (!existsSync(htmlPath)) {
  console.error(`找不到 ${htmlPath}，先跑 pnpm build。`);
  process.exit(1);
}

/** 递归找出产物里所有 html 页面（index.html + 路由页 + 404）。 */
function htmlPages(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "_next" || entry.name === "fonts") continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...htmlPages(p));
    else if (entry.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const pages = htmlPages(outDir);
const html = readFileSync(htmlPath, "utf8");

/** 样式都在打包后的 css 里，光看 html 找不到。 */
function readAllCss() {
  const cssDir = join(outDir, "_next", "static", "css");
  if (!existsSync(cssDir)) return "";
  return readdirSync(cssDir)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(join(cssDir, f), "utf8"))
    .join("\n");
}

const css = readAllCss();

/* ── 1. 交互元素嵌套 ───────────────────────────────────────── */
console.log(`\n[1/5] 交互元素嵌套（扫描 ${pages.length} 个页面）`);

/** 抽出所有交互元素的标签区间（不处理自闭合，页面里没有自闭合交互元素）。 */
function interactiveRanges(source) {
  const ranges = [];
  const re = new RegExp(`<(${INTERACTIVE.join("|")})\\b([^>]*)>`, "gi");
  let m;
  while ((m = re.exec(source)) !== null) {
    const tag = m[1].toLowerCase();
    const start = m.index;
    const closeRe = new RegExp(`</${tag}\\s*>`, "gi");
    closeRe.lastIndex = start;
    const close = closeRe.exec(source);
    if (!close) continue;
    ranges.push({
      tag,
      start,
      end: close.index + close[0].length,
      attrs: m[2],
    });
  }
  return ranges;
}

const nested = [];
for (const page of pages) {
  const source = readFileSync(page, "utf8");
  const ranges = interactiveRanges(source);
  for (const outer of ranges) {
    for (const inner of ranges) {
      if (inner === outer) continue;
      if (inner.start > outer.start && inner.end <= outer.end) {
        nested.push(
          `${page.replace(outDir, "")}：<${outer.tag}> 里套了 <${inner.tag}>`,
        );
      }
    }
  }
}

if (nested.length === 0) {
  pass(`没有嵌套的交互元素`);
} else {
  fail(`发现 ${nested.length} 处嵌套交互元素：`);
  for (const n of [...new Set(nested)]) fail(`  ${n}`);
}

/* ── 2. 锚点与遮挡 ─────────────────────────────────────────── */
console.log("\n[2/5] 页内锚点");

const ids = new Set(
  [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]),
);
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const missing = [...new Set(anchors)].filter((id) => id && !ids.has(id));

if (missing.length === 0) {
  pass(`${anchors.length} 个页内链接，全部有对应 id`);
} else {
  fail(`指向不存在 id 的链接：${missing.join(", ")}`);
}

// sticky 头部会盖住锚点落点，必须有 scroll-padding / scroll-margin 兜底
const scrollPadding = (css + html).match(/scroll-padding-top:\s*([^;}\s]+)/);
if (scrollPadding) {
  pass(`已设置 scroll-padding-top: ${scrollPadding[1]}`);
} else {
  fail("没有 scroll-padding-top，sticky 头部会遮住锚点落点");
}

// 所有带 id 的区块都应该有 scroll-margin，否则点导航会跳到标题正下方
const scrollMargins = [...new Set(
  [...css.matchAll(/scroll-margin-top:\s*([^;}\s]+)/g)].map((m) => m[1]),
)];
if (scrollMargins.length > 0) {
  pass(`区块设有 scroll-margin-top: ${scrollMargins.join(", ")}`);
} else {
  fail("没有 scroll-margin-top，锚点落点会被 sticky 头部遮住");
}

/* ── 3. 邮箱不公开 ─────────────────────────────────────────── */
console.log("\n[3/5] 邮箱泄漏");

const emailish = [
  ...new Set(
    pages.flatMap((p) =>
      [...readFileSync(p, "utf8").matchAll(
        /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
      )].map((m) => m[0]),
    ),
  ),
]
  .filter((m) => !/@(example|test|localhost)/i.test(m))
  // SSH 远端（ssh://git@host/...）长得像邮箱，但不是联系方式
  .filter((m) => !/^git@/i.test(m));

if (emailish.length === 0) {
  pass("所有页面里都没有邮箱地址");
} else {
  fail(`产物里出现邮箱：${emailish.join(", ")}`);
}

const mailto = pages.filter((p) => readFileSync(p, "utf8").includes("mailto:"));
if (mailto.length > 0) {
  fail(`这些页面还有 mailto: 链接：${mailto.map((p) => p.replace(outDir, "")).join(", ")}`);
} else {
  pass("没有 mailto: 链接");
}

/* ── 4. 产物完整性 ─────────────────────────────────────────── */
console.log("\n[4/5] 产物完整性");

const required = ["index.html", "og.png", "icon.svg"];
for (const file of required) {
  if (existsSync(join(outDir, file))) pass(`${file} 存在`);
  else fail(`${file} 缺失`);
}

if (existsSync(join(outDir, "og-preview.html"))) {
  fail("og-preview.html（设计稿）混进了产物，应该只留在 scripts/");
} else {
  pass("设计稿没有混进产物");
}

/* ── 5. 字体预算 ───────────────────────────────────────────── */
console.log("\n[5/5] 字体预算");

const fontDir = join(outDir, "fonts");
if (existsSync(fontDir)) {
  for (const f of readdirSync(fontDir)) {
    const kb = Math.round((statSync(join(fontDir, f)).size / 1024) * 10) / 10;
    const verdict = kb <= 120 ? "✓" : "✗";
    if (kb > 120) failures += 1;
    console.log(`  ${verdict} ${f} — ${kb} KB${kb > 120 ? "（超过 120 KB 预算）" : ""}`);
  }
} else {
  pass("没有自托管字体文件");
}

/* ── 结果 ──────────────────────────────────────────────────── */
console.log(
  failures === 0
    ? "\n全部检查通过。\n"
    : `\n${failures} 项检查没通过。\n`,
);
process.exit(failures === 0 ? 0 : 1);
