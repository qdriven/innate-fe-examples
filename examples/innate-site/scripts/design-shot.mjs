#!/usr/bin/env node
/**
 * 示意图兜底：给雷达里没有图的条目（或任意 URL）补一张真实页面截图。
 *
 * 原理：画廊的 og 图基本就是站点截图，radar 已经直接下载；
 * 但资讯类条目（HN / 部分文章）没有图，想「看到实际长什么样」
 * 就用无头浏览器截一张 1440×900 的首屏。
 *
 * 用法：
 *   node scripts/design-shot.mjs                  # 给 radar.json 里无图条目补截图
 *   node scripts/design-shot.mjs --all            # 全部条目都截一遍
 *   node scripts/design-shot.mjs https://a.com https://b.com   # 截指定 URL
 *
 * 依赖（一次性）：npx playwright install chromium
 *   —— 脚本走 `npx -y playwright screenshot`，首次运行会自动拉包；
 *      浏览器内核需要上面这条手动装一次。截图完成后重跑
 *      `node scripts/design-radar.mjs --render-only` 重建画廊。
 */

import { existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "styles", "radar");
const SHOT_DIR = join(OUT, "shots");
const JSON_PATH = join(OUT, "radar.json");

const argv = process.argv.slice(2);
const ALL = argv.includes("--all");
const urls = argv.filter((a) => !a.startsWith("--"));

const WAIT_MS = 7000; // 画廊首页动画多，多等一拍再截

function shot(url, out) {
  const res = spawnSync(
    "npx",
    [
      "-y",
      "playwright",
      "screenshot",
      "--browser=chromium",
      `--viewport-size=1440,900`,
      `--wait-for-timeout=${WAIT_MS}`,
      url,
      out,
    ],
    { stdio: "pipe", encoding: "utf8", timeout: 90000 },
  );
  if (res.status !== 0 || !existsSync(out)) {
    throw new Error((res.stderr || res.stdout || "spawn 失败").split("\n").slice(-3).join(" ").trim());
  }
}

function slugify(s) {
  return s
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .toLowerCase();
}

async function main() {
  mkdirSync(SHOT_DIR, { recursive: true });

  let targets = [];
  if (urls.length > 0) {
    targets = urls.map((u) => ({ url: u }));
  } else {
    if (!existsSync(JSON_PATH)) {
      console.error("先跑 pnpm radar 生成 radar.json");
      process.exit(1);
    }
    const data = JSON.parse(await readFile(JSON_PATH, "utf8"));
    targets = data.items.filter(
      (it) => ALL || (!it.imageFile && !it.shotFile && it.imageError !== "跳过"),
    );
    console.log(`待截图：${targets.length} 条${ALL ? "（--all）" : "（无图条目）"}`);
  }

  let ok = 0;
  let updated = null;
  if (existsSync(JSON_PATH)) updated = JSON.parse(await readFile(JSON_PATH, "utf8"));

  for (const t of targets) {
    const slug = slugify(t.url);
    const file = join(SHOT_DIR, `${slug}.png`);
    process.stdout.write(`截图 ${t.url} … `);
    try {
      shot(t.url, file);
      ok += 1;
      console.log(`✓ shots/${slug}.png`);
      if (updated) {
        const item = updated.items.find((it) => it.url === t.url);
        if (item) item.shotFile = `shots/${slug}.png`;
      }
    } catch (err) {
      console.log(`✗ ${err.message}`);
    }
  }

  if (updated) {
    await writeFile(JSON_PATH, `${JSON.stringify(updated, null, 2)}\n`);
    console.log(
      `\n完成 ${ok}/${targets.length}。重建画廊：node scripts/design-radar.mjs --render-only`,
    );
  } else {
    console.log(`\n完成 ${ok}/${targets.length}。`);
  }
  console.log(`首次使用如果报浏览器未装：npx playwright install chromium`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
