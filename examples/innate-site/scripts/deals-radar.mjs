#!/usr/bin/env node
/**
 * 好价情报雷达 —— 红酒降价 / 二手奢侈品信息的聚合 + 真实性验证。
 *
 * 与 design-radar 同一思路：把「人工刷 App 找优惠」代码化成三层
 * （方法与源清单见 docs/deals/README.md）：
 *
 *   1. 采集   SMZDM（什么值得买）关键词订阅——全网好价的最大公约数，
 *             走 RSSHub 适配（直连会被瑞数 WAF 拦，实测见文档）。
 *             关键词默认覆盖：红酒 / 葡萄酒 / 得物 / 红布林 / 二手奢侈品。
 *   2. 验证   每条好价做五项检查：
 *             a. 价格解析（标题里的到手价 + 券/满减等折扣条件）
 *             b. 时效（好价会过期，超过窗口的降权/标灰）
 *             c. 基线对比（price-history.json 累积每次价格，第二次起自动
 *                判断「真实降价 / 持平 / 涨价 / 首次记录」）
 *             d. 平台识别（京东/天猫/得物/红布林…）与信任档位
 *             e. 风险标记（身份声明未经核验 / 奢品需第三方鉴定 / 拼单凑单）
 *   3. 素材库 docs/deals/：radar.json + index.html（可筛可搜的降价清单）
 *             + price-history.json（价格基线，随每次运行累积）
 *
 * 用法：
 *   node scripts/deals-radar.mjs                          # 默认关键词
 *   node scripts/deals-radar.mjs --keywords 红酒,茅台,爱马仕
 *   node scripts/deals-radar.mjs --hours 24               # 只保留 24h 内
 *   node scripts/deals-radar.mjs --render-only            # 重建画廊
 *
 * env：
 *   DEALS_RSSHUB_BASE   RSSHub 基址，默认按备用列表自动探测
 *                       （自建 RSSHub + SMZDM_COOKIE 最稳，见 README）
 *
 * 零依赖：Node 18+ 全局 fetch。
 */

import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "deals");
const JSON_PATH = join(OUT, "radar.json");
const HTML_PATH = join(OUT, "index.html");
const HISTORY_PATH = join(OUT, "price-history.json");

/* ── CLI / env ───────────────────────────────────────────────── */

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const strArg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const KEYWORDS = (strArg("keywords", "红酒,葡萄酒,得物,红布林,二手奢侈品,奢侈品")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean));
const HOURS = Number(strArg("hours", 48));
const RENDER_ONLY = flag("render-only");

const RSSHUB_BASES = (
  process.env.DEALS_RSSHUB_BASE ??
  "https://rsshub.rss.tips,https://rsshub.ktachibana.party,https://rsshub.rssforever.com"
)
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""));

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 deals-radar/0.1";

/* ── 基础工具 ────────────────────────────────────────────────── */

async function fetchText(url, timeoutMs = 25000) {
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

function plain(s = "") {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    /* RSSHub 的描述常被双重转义（&lt;br&gt;），先解码再剥标签、再解码一遍 */
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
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

function parseRss(xml) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/(item|entry)>/g) ?? [];
  return blocks.map((block) => {
    const title = first(/<title[^>]*>([\s\S]*?)<\/title>/i, block) ?? "";
    const link =
      first(/<link[^>]*>([\s\S]*?)<\/link>/i, block) ??
      first(/<link[^>]*href="([^"]+)"/i, block) ??
      first(/<guid[^>]*>([\s\S]*?)<\/guid>/i, block);
    const dateRaw = first(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i, block);
    const descRaw =
      first(/<description[^>]*>([\s\S]*?)<\/description>/i, block) ?? "";
    /* 描述常被双重转义，先解码一次再抽 <img>；正文交给 plain() 再走完整清洗 */
    const decoded = descRaw
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&amp;/g, "&");
    return {
      title: plain(title),
      url: plain(link),
      date: dateRaw ? new Date(plain(dateRaw)).toISOString() : undefined,
      summary: plain(descRaw),
      image: first(/<img[^>]+src=["']?(https?:\/\/[^"'\s>]+)/i, decoded),
    };
  });
}

const first = (re, s) => {
  const m = re.exec(s);
  return m ? m[1].trim() : undefined;
};

/* ── 验证层 ──────────────────────────────────────────────────── */

const PLATFORMS = [
  ["京东", /京东|jd\.com/],
  ["天猫", /天猫|tmall/],
  ["淘宝", /淘宝|taobao/],
  ["拼多多", /拼多多|pdd/],
  ["得物", /得物|dewu|毒/],
  ["红布林", /红布林/],
  ["寺库", /寺库|secoo/],
  ["闲鱼", /闲鱼/],
  ["苏宁", /苏宁/],
  ["唯品会", /唯品会/],
  ["酒云", /酒云|vinehoo|wineyun/],
  ["1919", /\b1919\b|1919.cn/],
  ["小米有品", /小米有品/],
];

/** 奢侈品品牌词：命中即挂「建议第三方鉴定」提示。 */
const LUXURY_BRANDS =
  /爱马仕|香奈儿|路易威登|LV|古驰|Gucci|普拉达|Prada|迪奥|Dior|劳力士|Rolex|欧米伽|OMEGA|卡地亚|Cartier|宝格丽|梵克雅宝|芬迪|Fendi|巴黎世家|Balenciaga|YSL|圣罗兰|bvlgari/i;

const COUPON_FLAGS = /需用券|需领券|需首购|首购金|前\d+(件|名|小时)|返卡|返券|满减|补贴|百亿补贴|plus|会员价|拼团|第二件|满\s*\d+件/i;

/** 自报身份但站上无法核验的营销话术：标记「需进一步验货」。 */
const UNVERIFIED_CLAIMS = /假一赔\w|专柜正品|正品保证|支持验货|代购|海淘|平行进口/i;

function verify(item) {
  const checks = [];
  // a. 价格解析
  const priceMatch = first(/[-–—]\s*¥?\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*元/, item.title);
  const price = priceMatch ? Number(priceMatch.replace(/,/g, "")) : undefined;
  const conditions = item.title.match(/（[^）]*(需用券|需首购|前\d+|返卡|满[^）]*|补贴|会员)[^）]*）/g) ?? [];
  checks.push({
    id: "price",
    label: "价格解析",
    ok: price !== undefined,
    detail: price !== undefined
      ? `到手价 ${price} 元${conditions.length ? ` · 条件：${conditions.map((c) => c.slice(1, -1)).join("、")}` : ""}`
      : "标题里没有明确的到手价，需点原文确认",
  });

  // b. 时效
  const ageHours = item.date ? (Date.now() - new Date(item.date).getTime()) / 3600000 : undefined;
  checks.push({
    id: "fresh",
    label: "时效",
    ok: ageHours !== undefined && ageHours <= HOURS,
    detail: ageHours !== undefined
      ? `发布于 ${ageHours < 1 ? "1 小时内" : `${Math.round(ageHours)} 小时前`}（窗口 ${HOURS}h${ageHours > HOURS ? "，已超窗" : ""}）`
      : "无发布时间",
  });

  // c. 平台识别 + 信任档位
  const platform = PLATFORMS.find(([, re]) => re.test(`${item.title} ${item.summary}`))?.[0];
  checks.push({
    id: "platform",
    label: "平台",
    ok: platform !== undefined,
    detail: platform
      ? `${platform}（SMZDM 爆料/好价经平台编辑审核，来源可信度中高）`
      : "未识别平台，点原文看具体渠道",
  });

  // d. 风险标记
  const risks = [];
  if (UNVERIFIED_CLAIMS.test(`${item.title} ${item.summary}`))
    risks.push("商品页自称「正品/专柜/验货」，但属商家自述，未经核验");
  if (LUXURY_BRANDS.test(item.title))
    risks.push("奢侈品：建议走第三方鉴定（得物鉴别 / 中检 / 优奢易拍）后再确认收货");
  if (COUPON_FLAGS.test(item.title))
    risks.push("到手价依赖券/活动条件，过期或拼单失败价会变");
  checks.push({
    id: "risk",
    label: "风险标记",
    ok: risks.length === 0,
    detail: risks.length ? risks.join("；") : "未发现明显风险信号",
  });

  return { price, conditions: conditions.map((c) => c.slice(1, -1)), platform, ageHours, checks, risks };
}

/** 基线对比：同一个商品（去价格归一化的标题）跨次运行的价格变化。 */
function baselineCompare(item, verified, history) {
  const key = item.title
    .replace(/[-–—]\s*¥?\s*[0-9][0-9,]*(?:\.[0-9]+)?\s*元[^]*$/, "")
    .trim()
    .toLowerCase();
  const prev = history[key];
  history[key] = { price: verified.price, date: item.date ?? new Date().toISOString(), url: item.url };
  if (verified.price === undefined) {
    return { verdict: "无价格", detail: "没有可比价格" };
  }
  if (!prev || prev.price === undefined) {
    return { verdict: "首次记录", detail: "进入基线库，下次运行起自动对比" };
  }
  const delta = verified.price - prev.price;
  const pct = prev.price ? Math.round((delta / prev.price) * 1000) / 10 : 0;
  if (delta < 0)
    return { verdict: "较上次更低", detail: `${prev.price} → ${verified.price} 元（${pct}%），连续走低可入` };
  if (delta === 0) return { verdict: "与上次持平", detail: `${prev.price} 元` };
  return { verdict: "较上次更高", detail: `${prev.price} → ${verified.price} 元（+${pct}%），等回落` };
}

/* ── 采集 ────────────────────────────────────────────────────── */

async function pickRsshubBase() {
  for (const base of RSSHUB_BASES) {
    try {
      const xml = await fetchText(`${base}/smzdm/keyword/${encodeURIComponent(KEYWORDS[0])}`, 20000);
      if (xml.includes("<item")) return base;
    } catch {
      /* 换下一个 */
    }
  }
  throw new Error(
    `所有 RSSHub 实例都拿不到 SMZDM 关键词订阅（${RSSHUB_BASES.join(", ")}）。` +
      `公共实例经常被 SMZDM 的 WAF 挡掉，最稳的做法是自建：` +
      `docker run -d -p 1200:1200 -e SMZDM_COOKIE=<浏览器复制的 cookie> diygod/rsshub，` +
      `然后用 DEALS_RSSHUB_BASE=http://127.0.0.1:1200 重跑。方法见 docs/deals/README.md。`,
  );
}

async function collect(base) {
  const keywordStatus = [];
  const items = [];
  for (const kw of KEYWORDS) {
    try {
      const xml = await fetchText(`${base}/smzdm/keyword/${encodeURIComponent(kw)}`);
      const parsed = parseRss(xml).filter((it) => it.url && it.title);
      keywordStatus.push({ keyword: kw, count: parsed.length, error: undefined });
      for (const it of parsed) items.push({ ...it, keyword: kw });
    } catch (err) {
      keywordStatus.push({ keyword: kw, count: 0, error: String(err.message ?? err) });
    }
  }
  return { keywordStatus, items };
}

function dedupe(items) {
  const seen = new Set();
  return items.filter((it) => {
    const key = it.url.split("?")[0];
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/* ── 画廊 ────────────────────────────────────────────────────── */

function esc(s = "") {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function verdictClass(v) {
  if (v.includes("更低")) return "good";
  if (v.includes("更高")) return "bad";
  if (v === "首次记录") return "new";
  return "";
}

function renderIndex(data) {
  const cards = data.items
    .map((it, i) => {
      const v = it.baseline ?? {};
      const checkRows = it.verify.checks
        .map(
          (c) =>
            `<li class="${c.ok ? "ok" : "warn"}"><b>${esc(c.label)}</b> ${esc(c.detail)}</li>`,
        )
        .join("");
      return `<article class="deal" data-kw="${esc(it.keyword)}" data-platform="${esc(it.verify.platform ?? "")}" data-idx="${i}">
      <div class="head">
        <span class="kw">${esc(it.keyword)}</span>
        <span class="verdict ${verdictClass(v.verdict)}">${esc(v.verdict ?? "")}</span>
        <time>${it.date ? esc(it.date.slice(0, 16).replace("T", " ")) : ""}</time>
      </div>
      <a class="title" href="${esc(it.url)}" target="_blank" rel="noreferrer">${esc(it.title)}</a>
      ${it.image ? `<img class="thumb" loading="lazy" src="${esc(it.image)}" alt="" onerror="this.remove()">` : ""}
      ${it.summary && it.summary !== it.title ? `<p class="sum">${esc(it.summary.slice(0, 180))}</p>` : ""}
      <ul class="checks">${checkRows}</ul>
      <div class="foot"><span>${esc(it.verify.platform ?? "平台未识别")}</span><a href="${esc(it.url)}" target="_blank" rel="noreferrer">原文 ↗</a></div>
    </article>`;
    })
    .join("\n");

  const kwChips = data.keywordStatus
    .filter((k) => k.count > 0)
    .map(
      (k) =>
        `<button class="chip kw-chip" data-kw="${esc(k.keyword)}">${esc(k.keyword)} (${k.count})</button>`,
    )
    .join("");

  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>好价情报雷达 · ${data.items.length} 条</title>
<style>
  :root { --paper:#f7f5f0; --card:#fff; --line:#e9e3d6; --ink:#14171e; --soft:#7c7a72; --good:#2f6f5e; --warn:#a03123; --accent:#2f6f5e; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { background:var(--paper); color:var(--ink); font:15px/1.6 "PingFang SC","Hiragino Sans GB",system-ui,sans-serif; padding:32px 24px 64px; }
  header { max-width:1080px; margin:0 auto 18px; }
  h1 { font:400 clamp(24px,3vw,34px)/1.2 Georgia,"Songti SC",serif; }
  .meta { color:var(--soft); font:12px/1.7 ui-monospace,Menlo,monospace; margin-top:6px; }
  .meta b { color:var(--ink); }
  .bar { max-width:1080px; margin:0 auto 20px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .chip { border:1px solid var(--line); background:var(--card); border-radius:999px; padding:4px 12px; font:12px ui-monospace,Menlo,monospace; cursor:pointer; }
  .chip.on { background:var(--ink); color:#fff; border-color:var(--ink); }
  input[type=search] { flex:1; min-width:220px; border:1px solid var(--line); border-radius:999px; padding:7px 16px; font:13px/1 sans-serif; background:var(--card); }
  .list { max-width:1080px; margin:0 auto; display:flex; flex-direction:column; gap:14px; }
  .deal { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:14px 16px 12px; }
  .deal.hidden { display:none; }
  .head { display:flex; align-items:baseline; gap:10px; font:11px ui-monospace,Menlo,monospace; color:var(--soft); }
  .head .kw { color:var(--accent); letter-spacing:.08em; }
  .verdict { padding:1px 9px; border-radius:999px; border:1px solid var(--line); }
  .verdict.good { color:var(--good); border-color:var(--good); }
  .verdict.bad { color:var(--warn); border-color:var(--warn); }
  .verdict.new { color:#7c6cf0; border-color:#7c6cf0; }
  .head time { margin-left:auto; }
  .title { display:block; margin-top:8px; font-size:15.5px; font-weight:600; line-height:1.5; color:var(--ink); text-decoration:none; }
  .title:hover { text-decoration:underline; text-underline-offset:3px; }
  .thumb { margin-top:10px; max-width:100%; max-height:280px; border-radius:8px; border:1px solid var(--line); display:block; }
  .sum { margin-top:6px; font-size:13px; color:var(--soft); line-height:1.6; }
  .checks { margin-top:10px; list-style:none; display:grid; gap:4px; }
  .checks li { font-size:12.5px; color:var(--soft); padding-left:18px; position:relative; }
  .checks li::before { content:"✓"; position:absolute; left:2px; color:var(--good); }
  .checks li.warn::before { content:"!"; color:var(--warn); font-weight:700; }
  .checks li.warn { color:#7a4a12; }
  .foot { margin-top:10px; padding-top:8px; border-top:1px solid var(--line); display:flex; justify-content:space-between; font:12px ui-monospace,Menlo,monospace; color:var(--soft); }
  .foot a { color:var(--accent); text-decoration:none; }
  footer { max-width:1080px; margin:26px auto 0; color:var(--soft); font-size:12.5px; line-height:1.7; }
  code { font:11.5px ui-monospace,Menlo,monospace; background:#eee9dd; padding:2px 6px; border-radius:5px; }
</style></head><body>
<header>
  <h1>好价情报雷达</h1>
  <p class="meta"><b>${data.items.length}</b> 条 · 关键词 ${esc(data.keywords.join(" / "))} · 采集于 ${esc(data.generatedAt)} · 时效窗口 ${data.hours}h<br>
  验证：价格解析 ✓ 时效 ✓ 平台档位 ✓ 基线对比（自动累积 price-history.json） ✓ 风险标记 ✓ · 商家主体核验：天眼查（方法见 docs/deals/README.md）</p>
</header>
<div class="bar">
  <button class="chip kw-chip on" data-kw="all">全部</button>
  ${kwChips}
  <input type="search" placeholder="搜标题 / 平台…">
</div>
<div class="list" id="list">${cards}</div>
<footer>
  验证说明：SMZDM 好价经平台编辑审核（可信度中高），但「到手价」依赖券/活动条件，下单前点原文核对；
  奢侈品一律建议第三方鉴定后再确认收货；红酒看防伪码与官方授权。<br>
  源清单与验证方法：<code>docs/deals/README.md</code> · 价格基线：<code>docs/deals/price-history.json</code>（随每次运行累积，第二次起自动判断真实降价）
</footer>
<script>
  let kw = "all", q = "";
  const apply = () => document.querySelectorAll(".deal").forEach((c) => {
    const item = window.__items[+c.dataset.idx];
    const hay = (item.title + " " + (item.verify.platform ?? "")).toLowerCase();
    c.classList.toggle("hidden", !(kw === "all" || c.dataset.kw === kw) || (q && !hay.includes(q)));
  });
  document.querySelectorAll(".kw-chip").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".kw-chip").forEach((x) => x.classList.remove("on"));
    b.classList.add("on"); kw = b.dataset.kw; apply();
  }));
  document.querySelector("input[type=search]").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); apply(); });
  window.__items = ${JSON.stringify(data.items)};
</script>
</body></html>`;
}

/* ── 主流程 ──────────────────────────────────────────────────── */

async function main() {
  await mkdir(OUT, { recursive: true });

  let data;
  if (RENDER_ONLY) {
    data = JSON.parse(await readFile(JSON_PATH, "utf8"));
    console.log(`--render-only：用现有 radar.json（${data.items.length} 条）重建画廊`);
  } else {
    const base = await pickRsshubBase();
    console.log(`RSSHub 实例：${base}`);
    const { keywordStatus, items } = await collect(base);
    for (const k of keywordStatus) {
      console.log(`  ${k.error ? "✗" : "✓"} ${k.keyword.padEnd(8)} ${String(k.count).padStart(2)} 条${k.error ? ` · ${k.error}` : ""}`);
    }

    const cut = Date.now() - HOURS * 3600000;
    const fresh = dedupe(items).filter(
      (it) => !it.date || new Date(it.date).getTime() >= cut,
    );
    console.log(`去重 + ${HOURS}h 时效窗口后：${fresh.length} 条`);

    const history = existsSync(HISTORY_PATH)
      ? JSON.parse(await readFile(HISTORY_PATH, "utf8"))
      : {};
    for (const it of fresh) {
      it.verify = verify(it);
      it.baseline = baselineCompare(it, it.verify, history);
    }
    await writeFile(HISTORY_PATH, `${JSON.stringify(history, null, 2)}\n`);

    const verdicts = {};
    for (const it of fresh) {
      const v = it.baseline.verdict;
      verdicts[v] = (verdicts[v] ?? 0) + 1;
    }
    console.log(`验证结论：${JSON.stringify(verdicts)}`);

    data = {
      generatedAt: new Date().toISOString(),
      keywords: KEYWORDS,
      hours: HOURS,
      rsshubBase: base,
      keywordStatus,
      items: fresh,
    };
    await writeFile(JSON_PATH, `${JSON.stringify(data, null, 2)}\n`);
  }

  await writeFile(HTML_PATH, renderIndex(data));
  console.log(`\n素材库：\n  ${JSON_PATH}\n  ${HTML_PATH}`);
}

main().catch((err) => {
  console.error("deals-radar 失败：", err.message ?? err);
  process.exit(1);
});
