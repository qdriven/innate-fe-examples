#!/usr/bin/env node
/**
 * 设计情报雷达 —— 把「看画廊找参考」这件事代码化。
 *
 * 三层方法（详见 docs/styles/README.md 第五节）：
 *   1. 采集   RSS / 公开 JSON / sitemap / 列表页 HTML 里抠条目（标题 + 链接 + 日期）
 *   2. 示意图 画廊条目直接下载它的截图图（og:image / imgix / data-srcset），
 *            实在没图的条目交 scripts/design-shot.mjs 用无头浏览器兜底
 *   3. 素材库 产出 docs/styles/radar/：radar.json + index.html（可离线浏览、
 *            可按来源和风格标签筛的 contact sheet）
 *
 * 用法：
 *   node scripts/design-radar.mjs               # 全量跑一遍
 *   node scripts/design-radar.mjs --days 14     # 只保留近两周条目
 *   node scripts/design-radar.mjs --no-images   # 只采集不下载图
 *   node scripts/design-radar.mjs --render-only # 只用现有 radar.json 重建画廊
 *
 * 零依赖：Node 18+ 的全局 fetch + 正则解析，不需要装任何包。
 * 图片有本地缓存（img/<source>-<hash>.<ext>），重复跑只下新图。
 */

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "styles", "radar");
const IMG_DIR = join(OUT, "img");
const JSON_PATH = join(OUT, "radar.json");
const HTML_PATH = join(OUT, "index.html");

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) design-radar/0.1";

/* ── CLI ─────────────────────────────────────────────────────── */

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const numArg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? Number(argv[i + 1]) || fallback : fallback;
};
const DAYS = numArg("days", 45);
const PER_SOURCE = numArg("per-source", 10);
const NO_IMAGES = flag("no-images");
const RENDER_ONLY = flag("render-only");

/* ── 基础工具 ────────────────────────────────────────────────── */

async function fetchText(url, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "*/*" },
      signal: ctrl.signal,
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url, timeoutMs = 20000) {
  return JSON.parse(await fetchText(url, timeoutMs));
}

const first = (re, s) => {
  const m = re.exec(s);
  return m ? m[1].trim() : undefined;
};

/** 剥掉 CDATA / HTML 标签，压成一行纯文本。 */
function plain(s = "") {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** RSS 2.0 / Atom 的轻量解析：够用即可，不引依赖。 */
function parseRss(xml, limit) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/(item|entry)>/g) ?? [];
  return blocks.slice(0, limit).map((block) => {
    const title =
      first(/<title[^>]*>([\s\S]*?)<\/title>/i, block) ?? "(无标题)";
    const link =
      first(/<link[^>]*href="([^"]+)"/i, block) ??
      first(/<link[^>]*>([\s\S]*?)<\/link>/i, block) ??
      first(/<guid[^>]*>([\s\S]*?)<\/guid>/i, block);
    const dateRaw =
      first(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i, block) ??
      first(/<updated[^>]*>([\s\S]*?)<\/updated>/i, block) ??
      first(/<published[^>]*>([\s\S]*?)<\/published>/i, block);
    const body = block;
    return {
      title: plain(title),
      url: link ? plain(link) : undefined,
      date: dateRaw ? new Date(plain(dateRaw)).toISOString() : undefined,
      image: first(/<img[^>]+src=["']?(https?:\/\/[^"'\s>]+)/i, body),
      summary: plain(first(/<description[^>]*>([\s\S]*?)<\/description>/i, block) ?? "").slice(0, 200),
    };
  });
}

/* ── 风格标签：标题/摘要里出现的线索自动打标 ─────────────────── */

const TAG_MAP = [
  ["极简", /\b(minimal|swiss|quiet|wabi)\b|极简|侘寂|瑞士/i],
  ["粗野", /brutal|粗野/i],
  ["渐变", /gradient|渐变|aurora|mesh/i],
  ["玻璃", /glass|glassmorph|液态/i],
  ["颗粒", /grain|noise|dither|噪点|颗粒/i],
  ["排版", /typograph|typeface|font|字体|排版|serif|衬线/i],
  ["动效", /animation|motion|kinetic|动效|动态/i],
  ["3D", /\b3d\b|webgl|three\.js|spatial/i],
  ["深色", /dark mode|深色/i],
  ["复古", /\by2k\b|vaporwave|retro|复古|90s|2000s/i],
  ["手绘", /hand-?drawn|sketch|illustration|插画|手绘/i],
  ["拼贴", /collage|mixed media|拼贴/i],
  ["便当格", /bento|便当/i],
  ["落地页", /landing page|landing-page|落地页|homepage/i],
  ["作品集", /portfolio|作品集/i],
  ["配色", /color palette|配色/i],
  ["字体", /\bfont\b|typeface|字体/i],
];

function detectTags(item) {
  const hay = `${item.title} ${item.summary ?? ""}`;
  return TAG_MAP.filter(([, re]) => re.test(hay)).map(([tag]) => tag);
}

/* ── 采集源（全部实测过：见 docs/styles/README.md 第五节） ───── */

/**
 * 策展画廊类：条目本身就是设计实例，无需关键词过滤。
 * 资讯类（smashing / css-tricks / dev.to / hn / github）：按关键词相关性过滤。
 */
const COLLECTORS = {
  /** One Page Love：RSS 里每条自带 1200px 站点截图，最省事的带图源。 */
  async "one-page-love"(n) {
    const xml = await fetchText("https://onepagelove.com/feed");
    return parseRss(xml, n).map((it) => ({
      ...it,
      source: "one-page-love",
      sourceLabel: "One Page Love · 单页画廊",
    }));
  },

  /** Recent（原 Godly）：sitemap 里的 /i/<id> 详情页，og:image 即站点截图。 */
  async "recent-design"(n) {
    const xml = await fetchText("https://recent.design/sitemap.xml");
    const locs = [...xml.matchAll(/<loc>([^<]*\/i\/[^<]+)<\/loc>/g)]
      .map((m) => m[1])
      .slice(0, n);
    const items = await Promise.all(
      locs.map(async (url) => {
        try {
          const html = await fetchText(url, 15000);
          return {
            source: "recent-design",
            sourceLabel: "Recent (Godly) · 策展画廊",
            title: plain(first(/<meta[^>]+property="og:title" content="([^"]*)"/, html) ?? url.split("/").pop()),
            url,
            image: first(/<meta[^>]+property="og:image" content="([^"]*)"/, html),
            date: undefined, // sitemap 顺序即最新在前
          };
        } catch {
          return null;
        }
      }),
    );
    return items.filter(Boolean);
  },

  /** Landingfolio：首页卡片 imgix 截图 + title 属性，直接正则配对。 */
  async landingfolio(n) {
    const html = await fetchText("https://landingfolio.com/", 25000);
    const pairs = [
      ...html.matchAll(
        /title="([^"]+?) inspiration"[^>]*>\s*<img[^>]+src="(https:\/\/landingfoliocom\.imgix\.net\/[^"]+)"/g,
      ),
    ];
    return pairs.slice(0, n).map(([, title, img]) => ({
      source: "landingfolio",
      sourceLabel: "Landingfolio · 落地页画廊",
      title: plain(title),
      url: "https://landingfolio.com/",
      image: img,
      date: undefined,
    }));
  },

  /** Awwwards：SOTD 列表页的卡片，真图在 data-srcset（懒加载占位 src）。 */
  async awwwards(n) {
    const html = await fetchText(
      "https://www.awwwards.com/websites/sites-of-the-day/",
      25000,
    );
    const blocks = [
      ...html.matchAll(/<a[^>]+href="(\/sites\/[^"]+)"[^>]*>([\s\S]{0,1800}?)<\/a>/g),
    ];
    const items = [];
    for (const [, href, inner] of blocks) {
      const img =
        first(/data-srcset="(https:\/\/assets\.awwwards\.com[^"\s]+)[^"]*"/, inner) ??
        first(/src="(https:\/\/assets\.awwwards\.com[^"\s]*\/submissions\/[^"\s]+)"/, inner);
      if (!img) continue;
      const slug = href.split("/").filter(Boolean).pop() ?? "";
      items.push({
        source: "awwwards",
        sourceLabel: "Awwwards · SOTD",
        title: plain(
          first(/title="([^"]+)"/, inner) ??
            first(/alt="([^"]+)"/, inner) ??
            slug.replace(/[-_]+/g, " "),
        ),
        url: `https://www.awwwards.com${href}`,
        image: img,
        date: undefined,
      });
      if (items.length >= n) break;
    }
    return items;
  },

  /** Smashing Magazine：设计趋势长文，content 里带配图。 */
  async smashing(n) {
    const xml = await fetchText("https://www.smashingmagazine.com/feed/");
    return parseRss(xml, n).map((it) => ({
      ...it,
      source: "smashing",
      sourceLabel: "Smashing Magazine · 深度文章",
    }));
  },

  /** CSS-Tricks：CSS 新特性与实现文章。 */
  async "css-tricks"(n) {
    const xml = await fetchText("https://css-tricks.com/feed/");
    return parseRss(xml, n).map((it) => ({
      ...it,
      source: "css-tricks",
      sourceLabel: "CSS-Tricks · 实现文章",
    }));
  },

  /** dev.to：社区文章，cover_image 字段多数有图。 */
  async "dev-to"(n) {
    const data = await fetchJson(
      "https://dev.to/api/articles?tag=css&per_page=40",
    );
    return data.slice(0, n).map((a) => ({
      source: "dev-to",
      sourceLabel: "dev.to · 社区实现",
      title: a.title,
      url: a.url,
      date: a.published_at,
      image: a.cover_image || undefined,
      summary: (a.description ?? "").slice(0, 200),
    }));
  },

  /** Hacker News：讨论型源，没有图，进画廊的「链接区」。 */
  async hackernews(n) {
    const queries = [
      encodeURIComponent('"design trends"'),
      encodeURIComponent('"landing page" design'),
    ];
    const results = await Promise.all(
      queries.map((q) =>
        fetchJson(
          `https://hn.algolia.com/api/v1/search_by_date?query=${q}&tags=story&hitsPerPage=${n}`,
        ).catch(() => ({ hits: [] })),
      ),
    );
    const seen = new Set();
    return results
      .flatMap((r) => r.hits ?? [])
      .filter((h) => h.title && !seen.has(h.objectID) && seen.add(h.objectID))
      .slice(0, n)
      .map((h) => ({
        source: "hackernews",
        sourceLabel: "Hacker News · 讨论",
        title: h.title,
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        date: h.created_at,
        summary: `${h.points ?? 0} 分 · ${h.num_comments ?? 0} 评论`,
      }));
  },

  /** GitHub：设计灵感聚合仓库；og 卡片图由 GitHub 现生成，每仓必有图。 */
  async github(n) {
    const queries = [
      "topic:landing-page+pushed:>2025-06-01",
      "topic:design-inspiration+pushed:>2025-06-01",
    ];
    const results = await Promise.all(
      queries.map((q) =>
        fetchJson(
          `https://api.github.com/search/repositories?q=${q}&sort=updated&per_page=${n}`,
        ).catch(() => ({ items: [] })),
      ),
    );
    const seen = new Set();
    return results
      .flatMap((r) => r.items ?? [])
      .filter((r) => !seen.has(r.full_name) && seen.add(r.full_name))
      .slice(0, n)
      .map((r) => ({
        source: "github",
        sourceLabel: "GitHub · 聚合仓库",
        title: `${r.full_name} · ★${r.stargazers_count}`,
        url: r.html_url,
        date: r.pushed_at,
        image: `https://opengraph.githubassets.com/radar/${r.full_name}`,
        summary: (r.description ?? "").slice(0, 200),
      }));
  },
};

/** 资讯类源的相关性过滤：标题命中任一关键词才算设计情报。 */
const NEWS_KEYWORDS =
  /\b(design|typograph|font|css|ui|ux|layout|landing|portfolio|trend|gradient|brutal|minimal|color|animation|web ?design|hero|bento|glass|grain|illustration)\b|设计|排版|字体|配色|落地页|趋势|作品集/i;
const CURATED = new Set(["one-page-love", "recent-design", "landingfolio", "awwwards"]);

function relevant(item) {
  if (CURATED.has(item.source)) return true;
  return NEWS_KEYWORDS.test(item.title) || NEWS_KEYWORDS.test(item.summary ?? "");
}

/* ── 图片下载（带缓存） ──────────────────────────────────────── */

/**
 * 下载前把 CDN 参数改小：画廊截图本来就是缩略图用途，
 * imgix / OnePageLove 的 CDN 都支持 URL 参数，不用装任何图像库。
 */
function shrunk(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("imgix.net")) {
      u.searchParams.set("w", "800");
      u.searchParams.set("q", "72");
      u.searchParams.set("fm", "jpg");
      return u.toString();
    }
    if (u.hostname.includes("onepagelove.com")) {
      u.searchParams.set("width", "720");
      u.searchParams.set("height", "540");
      u.searchParams.set("quality", "72");
      return u.toString();
    }
    return url;
  } catch {
    return url;
  }
}

async function downloadImage(item) {
  if (!item.image) return;
  const url = shrunk(item.image);
  const hash = createHash("sha1").update(url).digest("hex").slice(0, 10);
  const ext =
    extname(new URL(item.image).pathname).replace(/[^.a-z0-9]/gi, "") || ".jpg";
  const file = join(IMG_DIR, `${item.source}-${hash}${ext.length > 6 ? ".jpg" : ext}`);
  if (existsSync(file)) {
    item.imageFile = `img/${file.split("/").pop()}`;
    return;
  }
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA },
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 2000) throw new Error("图太小，多半是占位图");
    await writeFile(file, buf);
    item.imageFile = `img/${file.split("/").pop()}`;
  } catch (err) {
    item.imageError = String(err.message ?? err);
  }
}

/* ── 画廊生成：自包含 contact sheet ─────────────────────────── */

function esc(s = "") {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderIndex(data) {
  const cards = data.items
    .map((it, i) => {
      const img = it.shotFile ?? it.imageFile;
      const visual = img
        ? `<img loading="lazy" src="${esc(img)}" alt="${esc(it.title)}" onerror="this.closest('.card').classList.add('broken')">`
        : `<div class="nopic">${it.imageError ? "图没拿到" : "无图 · 可用 design-shot 补"}<span>${esc(it.source)}</span></div>`;
      const date = it.date
        ? new Date(it.date).toISOString().slice(0, 10)
        : "本轮抓取";
      const tags = (it.tags ?? [])
        .map((t) => `<button class="chip tag" data-tag="${esc(t)}">${esc(t)}</button>`)
        .join("");
      return `<figure class="card" data-source="${esc(it.source)}" data-idx="${i}">
        <a class="visual" href="${esc(it.url)}" target="_blank" rel="noreferrer">${visual}<span class="open">↗</span></a>
        <figcaption>
          <div class="row"><span class="src">${esc(it.sourceLabel)}</span><time>${date}</time></div>
          <a class="title" href="${esc(it.url)}" target="_blank" rel="noreferrer">${esc(it.title)}</a>
          ${it.summary ? `<p class="sum">${esc(it.summary)}</p>` : ""}
          <div class="chips">${tags}</div>
        </figcaption>
      </figure>`;
    })
    .join("\n");

  const kept = {};
  for (const it of data.items) kept[it.source] = (kept[it.source] ?? 0) + 1;
  const sources = data.sourceStatus
    .map((s) => ({ ...s, count: kept[s.id] ?? 0 }))
    .filter((s) => s.count > 0)
    .map(
      (s) =>
        `<button class="chip src-chip" data-src="${esc(s.id)}">${esc(s.label)} (${s.count})</button>`,
    )
    .join("");

  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>设计情报雷达 · ${data.items.length} 条</title>
<style>
  :root { --paper:#f7f5f0; --card:#fff; --line:#e9e3d6; --ink:#14171e; --soft:#7c7a72; --accent:#2f6f5e; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { background:var(--paper); color:var(--ink); font:15px/1.6 "PingFang SC","Hiragino Sans GB",system-ui,sans-serif; padding:32px 24px 64px; }
  header { max-width:1400px; margin:0 auto 18px; }
  h1 { font:400 clamp(24px,3vw,34px)/1.2 Georgia,"Songti SC",serif; }
  .meta { color:var(--soft); font:12px/1.6 ui-monospace,Menlo,monospace; margin-top:6px; }
  .bar { max-width:1400px; margin:0 auto 22px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .chip { border:1px solid var(--line); background:var(--card); border-radius:999px; padding:4px 12px; font:12px ui-monospace,Menlo,monospace; color:var(--ink); cursor:pointer; }
  .chip:hover { border-color:var(--ink); }
  .chip.on { background:var(--ink); color:#fff; border-color:var(--ink); }
  input[type=search] { flex:1; min-width:220px; border:1px solid var(--line); border-radius:999px; padding:7px 16px; font:13px/1 sans-serif; background:var(--card); }
  .wall { max-width:1400px; margin:0 auto; columns:4 260px; column-gap:16px; }
  .card { break-inside:avoid; background:var(--card); border:1px solid var(--line); border-radius:12px; overflow:hidden; margin-bottom:16px; display:flex; flex-direction:column; }
  .card.hidden { display:none; }
  .visual { display:block; position:relative; background:#efece5; }
  .visual img { width:100%; display:block; }
  .open { position:absolute; right:8px; top:8px; width:24px; height:24px; display:grid; place-items:center; background:rgba(20,23,30,.82); color:#fff; border-radius:999px; font-size:13px; opacity:0; transition:opacity .15s; }
  .visual:hover .open { opacity:1; }
  .nopic { display:grid; place-items:center; gap:4px; aspect-ratio:16/9; color:var(--soft); font-size:13px; padding:12px; text-align:center; }
  .nopic span { font:10px ui-monospace,monospace; letter-spacing:.1em; text-transform:uppercase; opacity:.7; }
  .card.broken .visual img { display:none; }
  .card.broken .visual::after { content:"图挂了 · 点 ↗ 看原页"; display:grid; place-items:center; aspect-ratio:16/9; color:var(--soft); font-size:13px; }
  figcaption { padding:12px 14px 14px; display:flex; flex-direction:column; gap:8px; }
  .row { display:flex; justify-content:space-between; gap:8px; font:10.5px ui-monospace,Menlo,monospace; color:var(--soft); letter-spacing:.06em; text-transform:uppercase; }
  .title { font-size:14px; font-weight:600; line-height:1.45; color:var(--ink); text-decoration:none; }
  .title:hover { text-decoration:underline; text-underline-offset:3px; }
  .sum { font-size:12.5px; color:var(--soft); line-height:1.55; }
  .chips { display:flex; flex-wrap:wrap; gap:6px; }
  .tag { font-size:10.5px; padding:2px 9px; color:var(--accent); border-color:var(--accent); cursor:pointer; }
  footer { max-width:1400px; margin:28px auto 0; color:var(--soft); font-size:12.5px; }
  code { font:11.5px ui-monospace,Menlo,monospace; background:#eee9dd; padding:2px 6px; border-radius:5px; }
</style></head><body>
<header>
  <h1>设计情报雷达</h1>
  <p class="meta">${data.items.length} 条 · 采集于 ${esc(data.generatedAt)} · 重新采集：<code>pnpm radar</code> · 无图条目补全页截图：<code>node scripts/design-shot.mjs</code></p>
</header>
<div class="bar">
  <button class="chip src-chip on" data-src="all">全部</button>
  ${sources}
  <input type="search" placeholder="搜标题 / 标签…（回车清筛选）">
</div>
<div class="wall" id="wall">${cards}</div>
<footer>
  点图跳原页 · 标签来自标题自动识别 · 这个页面是纯静态离线文件，随仓库走。<br>
  方法与源清单见 <code>docs/styles/README.md</code> 第五节。
</footer>
<script>
  let src = "all", q = "";
  const apply = () => {
    document.querySelectorAll(".card").forEach((c) => {
      const i = +c.dataset.idx, item = window.__items[i];
      const okSrc = src === "all" || c.dataset.source === src;
      const hay = (item.title + " " + (item.tags || []).join(" ")).toLowerCase();
      const okQ = !q || hay.includes(q);
      c.classList.toggle("hidden", !(okSrc && okQ));
    });
  };
  document.querySelectorAll(".src-chip").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".src-chip").forEach((x) => x.classList.remove("on"));
    b.classList.add("on"); src = b.dataset.src; apply();
  }));
  document.querySelectorAll(".tag").forEach((b) => b.addEventListener("click", () => {
    const input = document.querySelector("input[type=search]");
    input.value = b.dataset.tag; q = b.dataset.tag.toLowerCase(); apply();
  }));
  document.querySelector("input[type=search]").addEventListener("input", (e) => {
    q = e.target.value.trim().toLowerCase(); apply();
  });
  window.__items = ${JSON.stringify(data.items)};
</script>
</body></html>`;
}

/* ── 主流程 ──────────────────────────────────────────────────── */

async function collect() {
  const names = Object.keys(COLLECTORS);
  const settled = await Promise.allSettled(
    names.map((name) => COLLECTORS[name](PER_SOURCE)),
  );
  const status = [];
  const items = [];
  for (let i = 0; i < names.length; i += 1) {
    const name = names[i];
    const s = settled[i];
    if (s.status === "fulfilled") {
      const got = s.value.filter(relevant);
      status.push({
        id: name,
        label: got[0]?.sourceLabel ?? name,
        count: got.length,
        error: undefined,
      });
      items.push(...got.slice(0, PER_SOURCE));
    } else {
      status.push({ id: name, label: name, count: 0, error: String(s.reason?.message ?? s.reason) });
    }
  }
  return { status, items };
}

function dedupe(items) {
  const seen = new Set();
  return items.filter((it) => {
    const key = it.image ?? it.url ?? it.title;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function main() {
  await mkdir(IMG_DIR, { recursive: true });

  let data;
  if (RENDER_ONLY) {
    data = JSON.parse(await readFile(JSON_PATH, "utf8"));
    console.log(`--render-only：用现有 radar.json（${data.items.length} 条）重建画廊`);
  } else {
    const { status, items } = await collect();
    const cut = Date.now() - DAYS * 86400000;
    const filtered = dedupe(items).filter(
      (it) => !it.date || new Date(it.date).getTime() >= cut,
    );
    console.log(
      `采集 ${items.length} 条 → 去重/近 ${DAYS} 天后 ${filtered.length} 条`,
    );
    const kept = {};
    for (const it of filtered) kept[it.source] = (kept[it.source] ?? 0) + 1;
    for (const s of status) {
      console.log(
        `  ${s.error ? "✗" : "✓"} ${s.id.padEnd(13)} ${String(s.count).padStart(2)} 条 → 进库 ${String(kept[s.id] ?? 0).padStart(2)} 条${s.error ? ` · ${s.error}` : ""}`,
      );
    }

    if (!NO_IMAGES) {
      const need = filtered.filter((it) => it.image);
      console.log(`下载示意图：${need.length} 张（已有缓存的跳过）`);
      const pool = [...need];
      const workers = Array.from({ length: 6 }, async () => {
        while (pool.length) {
          const it = pool.shift();
          if (it) await downloadImage(it);
        }
      });
      await Promise.all(workers);
      const got = filtered.filter((it) => it.imageFile).length;
      console.log(`拿到图：${got}/${filtered.length}（无图的可用 design-shot 兜底）`);
    }

    for (const it of filtered) it.tags = detectTags(it);
    data = {
      generatedAt: new Date().toISOString(),
      days: DAYS,
      perSource: PER_SOURCE,
      sourceStatus: status,
      items: filtered,
    };
    await writeFile(JSON_PATH, `${JSON.stringify(data, null, 2)}\n`);
  }

  await writeFile(HTML_PATH, renderIndex(data));
  console.log(`\n素材库：\n  ${JSON_PATH}\n  ${HTML_PATH}`);
  console.log("用浏览器打开 index.html 即可看图筛参考。");
}

main().catch((err) => {
  console.error("radar 失败：", err);
  process.exit(1);
});
