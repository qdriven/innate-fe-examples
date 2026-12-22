#!/usr/bin/env node
/**
 * 把 docs/ 下的自包含 HTML 资料页同步到 public/docs/。
 *
 * 为什么需要这一步：这五份页面（设计风格图鉴 / 字体图鉴 / A/B 对照 /
 * 好价雷达 / 设计情报雷达）是手写的单文件 HTML，各自带样式与脚本，
 * 不是 React 组件。站内路由（src/app 下的 page.tsx）用 iframe 内嵌它们，
 * 所以它们必须以静态文件形式出现在 public/ 下才能被站点访问。
 *
 * docs/ 仍然是事实源：改内容改 docs/，然后跑一次本脚本；
 * 雷达脚本（pnpm radar / pnpm deals-radar）重新生成产物后也跑一次。
 *
 * 用法：
 *   node scripts/sync-docs.mjs           # 同步
 *   node scripts/sync-docs.mjs --check   # 只校验是否最新（有差异则退出码 1）
 */

import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK_ONLY = process.argv.includes("--check");

/**
 * 要同步的清单。目录递归拷贝，文件按字节比对。
 *
 * 相对路径从项目根算起；to 一律落在 public/docs/ 下，与 docs/ 同构，
 * 便于页面里用相对链接（../../docs/...）在 basePath 下也能解析对。
 */
const ENTRIES = [
  { from: "docs/styles/design-styles.html", to: "public/docs/styles/design-styles.html" },
  { from: "docs/styles/type-atlas.html", to: "public/docs/styles/type-atlas.html" },
  { from: "docs/styles/compare.html", to: "public/docs/styles/compare.html" },
  // compare.html 里的整页截图
  { from: "docs/styles/preview", to: "public/docs/styles/preview" },
  { from: "docs/styles/radar/index.html", to: "public/docs/styles/radar/index.html" },
  { from: "docs/styles/radar/img", to: "public/docs/styles/radar/img" },
  { from: "docs/styles/radar/shots", to: "public/docs/styles/radar/shots" },
  { from: "docs/deals/index.html", to: "public/docs/deals/index.html" },
];

/** 递归列出目录下所有文件（相对该目录）。 */
function listFiles(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(p, base));
    else out.push(relative(base, p));
  }
  return out;
}

function sameBytes(a, b) {
  return readFileSync(a).equals(readFileSync(b));
}

let changed = 0;
let missing = 0;

for (const entry of ENTRIES) {
  const src = join(ROOT, entry.from);
  const dest = join(ROOT, entry.to);

  if (!existsSync(src)) {
    // 产物类目录（radar/img、deals/index.html）可能还没生成过：不算错。
    console.warn(`  – ${entry.from}（不存在，跳过）`);
    missing += 1;
    continue;
  }

  const isDir = statSync(src).isDirectory();

  if (CHECK_ONLY) {
    if (!existsSync(dest)) {
      console.error(`  ✗ ${entry.to} 缺失（public/docs 未同步）`);
      changed += 1;
      continue;
    }
    if (isDir) {
      const srcFiles = listFiles(src);
      const destFiles = listFiles(dest);
      const stale = srcFiles.filter((f) => {
        const d = join(dest, f);
        return !existsSync(d) || !sameBytes(join(src, f), d);
      });
      const extra = destFiles.filter((f) => !existsSync(join(src, f)));
      if (stale.length || extra.length) {
        console.error(
          `  ✗ ${entry.to} 与源不一致（${stale.length} 个过期${extra.length ? `，${extra.length} 个多余` : ""}）`,
        );
        changed += 1;
      }
    } else if (!sameBytes(src, dest)) {
      console.error(`  ✗ ${entry.to} 与源不一致`);
      changed += 1;
    }
    continue;
  }

  if (isDir) {
    // 先清掉目标目录，避免源里删掉的文件残留
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(src, dest, { recursive: true });
    console.log(`  ✓ ${entry.from} → ${entry.to}（目录）`);
  } else {
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(src, dest);
    console.log(`  ✓ ${entry.from} → ${entry.to}`);
  }
  changed += 1;
}

if (CHECK_ONLY) {
  if (changed > 0) {
    console.error(
      `\npublic/docs 与 docs/ 不同步（${changed} 处）。跑 node scripts/sync-docs.mjs。`,
    );
    process.exit(1);
  }
  console.log(`\npublic/docs 已是最新（${ENTRIES.length - missing} 项）。`);
} else {
  console.log(`\n已同步 ${changed} 项到 public/docs/。`);
}
