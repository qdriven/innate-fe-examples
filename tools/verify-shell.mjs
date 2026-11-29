/**
 * 验收脚本（只读观察）：用真实浏览器打开宿主壳，把渲染出来的插件入口抓出来。
 *
 * 用法：
 *   node tools/verify-shell.mjs http://localhost:4021/
 */
import { createRequire } from "node:module"

const require = createRequire(
  "/Users/patrick/innate/innate-apps/innate-fe-examples/node_modules/.pnpm/playwright@1.65.0/node_modules/"
)
const { chromium } = require("playwright")

const base = process.argv[2] ?? "http://localhost:4021/"

const browser = await chromium.launch()
const page = await browser.newPage()

const failed = []
const errors = []
page.on("requestfailed", (r) => failed.push(`${r.url()} — ${r.failure()?.errorText}`))
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text())
})
page.on("pageerror", (e) => errors.push(String(e)))

const resp = await page.goto(base, { waitUntil: "networkidle", timeout: 60_000 })
await page.waitForTimeout(3000)

console.log(`GET ${base} -> ${resp?.status()}`)
console.log(`title: ${await page.title()}`)

const nav = await page.evaluate(() =>
  Array.from(document.querySelectorAll("a"))
    .map((a) => ({
      label: (a.textContent ?? "").replace(/\s+/g, " ").trim(),
      href: a.getAttribute("href") ?? "",
    }))
    .filter((x) => x.label.length > 0)
)
const seen = new Set()
const uniq = nav.filter((x) => {
  const k = `${x.label}|${x.href}`
  if (seen.has(k)) return false
  seen.add(k)
  return true
})
console.log(`\n--- 渲染出来的链接（${uniq.length}）---`)
for (const x of uniq) console.log(`  ${x.label}  ->  ${x.href}`)

const headings = await page.evaluate(() =>
  Array.from(document.querySelectorAll("h1,h2,h3"))
    .map((h) => (h.textContent ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
)
console.log(`\n--- 标题（${headings.length}）---`)
for (const h of headings) console.log(`  ${h}`)

if (failed.length) {
  console.log(`\n--- 失败请求（${failed.length}）---`)
  for (const f of failed.slice(0, 15)) console.log(`  ${f}`)
}
if (errors.length) {
  console.log(`\n--- 控制台错误（${errors.length}）---`)
  for (const e of errors.slice(0, 15)) console.log(`  ${e}`)
}

await page.screenshot({ path: "tools/shell-home.png", fullPage: true })
console.log("\n截图: tools/shell-home.png")

await browser.close()
