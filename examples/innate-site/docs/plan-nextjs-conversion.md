# innate-site「改造成 Next.js 项目」核查与计划

> 核查日期：2026-11-26　范围：`examples/innate-site/`（本仓 `??` 未入库目录）

## 一、核查结论：框架层面已经是 Next.js，无需改造

`examples/innate-site` **已经是** Next.js 16 App Router 项目，「改造成 Next.js 项目」这一句在框架层面是空操作。证据：

| 事实 | 证据位置 |
| --- | --- |
| Next.js 16.4.6 + React 19.3.1 | `package.json` dependencies |
| App Router 目录结构 | `src/app/{layout,page,default,eden,brutal,styles/[slug]}` |
| 构建走 webpack（非 turbopack） | `package.json` scripts：`next build --webpack` |
| 静态导出产物 | `next.config.ts` `output: "export"` → `out/`（含根 `index.html`） |
| 已是插件（iframe 轨道 B） | `plugin.json`（`innate.plugin.v1`）+ `plugins.registry.yaml` 3 处 profile 引用 |
| 源码规模 | `src/` 41 个文件 / 4287 行 TS+TSX；`design-styles.ts` 31 条风格注册、`style-themes.css` 247 行 `.st-*` 规则 |

**真正还不是 Next.js 的只有两块**：

1. `docs/` 下 5 份自包含单文件 HTML（合计 368 KB）：
   `docs/styles/design-styles.html`（92 KB）、`docs/styles/type-atlas.html`（38 KB）、
   `docs/styles/compare.html`（7 KB）、`docs/deals/index.html`（165 KB）、
   `docs/styles/radar/index.html`（66 KB）。
2. `examples/innate-site/human-md-next/` —— 一个**嵌套的独立 Next.js 应用**
   （自己的 package.json / lockfile / next.config.ts，`lenis` + `react-markdown` 滚动叙事引擎），
   不被主应用构建，且在主 `tsconfig.json` 里被 `exclude` 掉。

所以「改造」的真实含义只能是下面四条路线之一，先定方向再动手。

## 二、动手前必须知道的 6 条约束

1. **独立 pnpm workspace**：本仓根 `pnpm-workspace.yaml` 显式 `!examples/innate-site` 排除它
   （依赖版本与本仓 overrides 冲突，如 `@types/react ^19` vs 仓库 `18.3.31`）。
   → 不要试图把它并进主 workspace，也不要用本仓 `pnpm install` 给它装依赖。
2. **必须用 webpack**：`tw-animate-css` 的 `exports` 只声明 `style` 条件，turbopack 的 CSS 解析器匹配不到。
   Tailwind v4 因此走 `@tailwindcss/postcss`（`postcss.config.mjs`）。改构建器会直接炸。
3. **静态形态的 basePath**：`next.config.ts` 读 `PLUGIN_BASE_PATH`，注入 `basePath` + `assetPrefix`，
   让资产/页内链接挂到 `/plugins/innate-site/`。registry 的 buildCommand 就是
   `PLUGIN_BASE_PATH=/plugins/innate-site pnpm build`。
4. **CLI 装配链**：静态 iframe 由 `cli prepare` 执行 buildCommand（**在插件目录**跑），
   再把产物 import 进壳的 `public/plugins/<id>/`；live iframe 由 `cli dev` 起
   `pnpm --filter <pkg> dev`（cwd = 插件目录）。
5. **壳的 iframe 约束**：`shells/webshell/src/components/plugin-iframe-view.tsx`
   - sandbox = `allow-scripts allow-same-origin allow-popups allow-forms`
   - `iframeSrc` 的 origin 必须在 `plugin.json` 的 `origins` 白名单里，否则直接渲染「origin 被拒」错误态
   - postMessage 桥只认白名单 origin
6. **本目录尚未入库**：`git status` 显示 `?? examples/innate-site/`（整个目录未被跟踪）。
   任何改造都要先决定是否纳入版本控制；`out/`、`node_modules/` 已被 `.gitignore` 排除。

## 三、四条路线与各自的改动清单

### 路线 A · 静态导出 → live Next.js 服务（壳内热更新）

目标：像 `admin-nextjs`(:4012) / `skel-lean-ui`(:4011) 那样，`cli dev` 自动起 dev server，
改代码即时在壳里看到，不必每次 build + prepare。

改动清单：

1. `plugin.json`
   - `iframeSrc`: `/plugins/innate-site/index.html` → `http://localhost:4013/`
   - `origins`: `["self"]` → `["http://localhost:4013"]`
2. `package.json`
   - `dev`: `next dev --webpack` → `next dev --webpack --port 4013`（端口必须与 iframeSrc 一致；
     CLI 从 iframeSrc 解析端口用于健康检查）
   - `name` 保持 `innate-site`（CLI 用 `pnpm --filter <name> dev` 拉起）
3. `next.config.ts`
   - `output: "export"` 改为按 env 开关（参考 `admin-nextjs`：`NEXT_STATIC_EXPORT === "1"` 才导出），
     生产/Pages 部署仍可出静态产物
   - live 形态下不再需要 `basePath`/`assetPrefix`（`PLUGIN_BASE_PATH` 只在静态导出时传）
   - 加 `allowedDevOrigins`（保险起见；iframe 内的 `/_next/*` 与 HMR 本就同源，
     但壳若从 :4020 直接拉 dev 资源就需要）—— 参考本仓
     `scripts/next-allowed-dev-origins.js` 与 `admin-nextjs/next.config.js`
4. `plugins.registry.yaml`：3 处 profile（`examples-all` / 另两处）的 buildCommand 保留给生产静态产物；
   若要 dev 期直接走 live，需要区分 dev / prod 两套注册（当前 registry 只有一份）。
5. 验收：`bun scripts/cli.mjs dev --profile examples-all` 后
   - `curl -s -o /dev/null -w "%{http_code}" http://localhost:4013/` 应 200
   - 壳 `:4020/plugins/innate-site/` 能加载，且控制台无「origin 被拒」

风险：静态与 live 两套形态并存时，basePath 逻辑与 dev server 的路由前缀会打架；
`trailingSlash: true` 在 live 下会让 `/styles/xxx` 与 `/styles/xxx/` 行为不同，需统一。

### 路线 B · `docs/` 的 5 份 HTML 迁进 App Router

> **状态：已落地（B1 轻量版，2026-11-26）**。做法见下文「已落地」一节。

目标：让设计图鉴 / 字体图鉴 / A/B 对照 / 好价雷达成为站内路由，而不是外挂 HTML 文件。

两种做法，工作量差别大：

- **B1 轻量（推荐先做）**：保留 HTML 本体，放 `public/docs/`，新增路由组件用 `<iframe src>` 内嵌。
  改动小、样式零风险，但路由页只是壳。
- **B2 重写**：把 HTML 重写成 React 组件（Tailwind + 现有 token 体系）。
  产物可控、能复用站点主题与导航，但 368 KB HTML + 交互脚本的移植量很大，
  且这些页面目前靠 CDN 字体与自包含 CSS/JS，改写时要重建设计。

建议路由映射：
`/styles/atlas`（design-styles.html）、`/styles/type-atlas`、`/styles/compare`、
`/deals`、`/styles/radar`。

注意：`/styles/[slug]` 是动态路由（31 条已注册风格），新加的静态路由不能与它撞名
（`atlas` / `type-atlas` / `compare` / `radar` 四个 slug 均未被占用，已核对）。

### 路线 C · `human-md-next` 并入主应用

目标：把滚动叙事引擎变成 innate-site 的一个路由（如 `/read`），而不是塞在目录里的第二个 Next 应用。

改动清单：
1. 依赖：主应用需加 `lenis`、`react-markdown`、`remark-gfm`（当前都没有）
2. 内容：把 `human-md-next/content/human.md` 与 `src/lib/doc.ts` 的解析器搬进 `src/lib/`
3. 组件：`Chrome.tsx` / `Experience.tsx` / `Stage.tsx` / `art/index.tsx` 搬进 `src/components/`
4. 样式：它有自己的 globals.css 与字体（Bricolage / Instrument / Cutive），
   与主站的 token 体系冲突 → 需要作用域隔离（如 `.mdn-*`）
5. `human-md-next/` 目录可整体删除，tsconfig 的 `exclude` 一并去掉

风险：两个项目都是 Next 16 + App Router，迁移本身不难；难点在样式与滚动引擎的隔离。

### 路线 D · 变成可独立部署的 Next.js 站点（SSR/ISR）

目标：从「插件 + 静态导出」升级为「独立站点」（`metadataBase` 已指向 `https://innate.site`）。

改动清单：
1. 去掉 `output: "export"`，改 `next start` / 容器部署
2. 内容层动态化：`src/lib/content.ts` 目前是硬编码常量，注释说明来源是
   `innate-apps/registry/apps.json` → 可改为构建期/运行期读取
3. 补 `sitemap.ts` / `robots.ts` / OG 图动态化
4. 与插件形态并存：同一份源码，两套 next.config（导出开关）

## 四、建议的执行顺序

若同时想做多件事，建议按「低风险先行」：

1. 先把 `examples/innate-site/` 纳入版本控制（现在整目录未跟踪）
2. 路线 B1（轻量）→ 立刻拿到可导航的站内路由，不动现有渲染　**← 已完成**
3. 路线 A（live 化）→ 解决开发体验，改动集中在 4 个配置文件
4. 路线 C（合并 human-md-next）→ 依赖多、样式冲突，独立一轮
5. 路线 D（独立部署）→ 形态决策，最后做

## 五、已落地：路线 B1（2026-11-26）

### 做了什么

| 文件 | 作用 |
| --- | --- |
| `scripts/sync-docs.mjs` | `docs/` → `public/docs/` 同步脚本（`--check` 只校验） |
| `src/components/doc-frame.tsx` | 资料页外壳：返回图鉴 + 标题 + 内嵌 iframe + 底部说明 |
| `src/app/styles/{atlas,type-atlas,compare,radar}/page.tsx` | 四个资料路由 |
| `src/app/deals/page.tsx` | 好价雷达路由 |
| `src/app/page.tsx` | 首页加「调研资料，也住在站内」入口区（5 张卡） |
| `docs/styles/compare.html` | 写死的 `http://127.0.0.1:4179/xxx/` 改成相对路径 `../../xxx/` |
| `package.json` | `build`/`dev` 前自动跑同步；新增 `sync:docs` / `check:docs` |
| `.gitignore` | `public/docs/` 是生成物，不入库 |

### 验证结果

- `next build --webpack`：✅ 44 个静态页，新路由全部 prerender
- `pnpm verify`（audit.mjs）：✅ 5 项全过（扫描 48 个页面，含 5 份内嵌 HTML）
- 壳内实测（:4020）：5 个新路由 + 5 份内嵌 HTML + 雷达图片全部 200
- 浏览器实测：`/styles/atlas/`、`/styles/compare/` 渲染正常；compare 里的
  「单独打开」指向站内 `/default/`、`/eden/`、`/brutal/`
- 截图：`preview/doc-route-atlas.png`、`preview/doc-route-home.png`、`preview/doc-route-compare.png`

### 过程中撞到的既有问题（不是本次改动引入的）

0. **原生 `<a>` 不吃 basePath**：Next 的 `basePath` 只作用于 `next/link`。
   资料区卡片一开始写成 `<a href="/styles/atlas/">`，静态产物里就是
   `/styles/atlas/`——站点嵌在 `/plugins/innate-site/` 子路径下时，点它会跳到**壳的根**。
   改成 `next/link` 后产物里是 `/plugins/innate-site/styles/atlas/` ✓。
   （首页原有的「默认版 / Eden 变体」两张卡也是同一个毛病，一并修了。）
1. **本机 `innate-fe-cli` 二进制过期**（`~/.local/bin/innate-fe-cli`，10/31）——
   早于 iframe `buildCommand` 支持，于是 `prepare` 用默认的
   `pnpm --filter innate-site build`，在 repo root 跑 → 「No projects matched」→
   **静默跳过构建**。注册表那条 `PLUGIN_BASE_PATH=/plugins/innate-site pnpm build`
   （在插件目录执行）才正确。新版 CLI 需要 bun，本机原先没装 bun。
2. **两份框架检出**：`plugins.registry.yaml` 的 `shell:` 指向
   `../../framework/innate-fe/shells/webshell`，而实际跑着的壳来自
   `../../base/innate-fe/shells/webshell` —— 其实 `framework/innate-fe` 是
   `base/innate-fe` 的**软链**，物理上是同一份；但 workspace glob 两条都命中，
   `pnpm --filter @innate/webshell exec vite` 会起**两个** vite（4020 / 4021）。
   注意：`cli dev` 是 fail-fast 的，kill 掉其中一个会连带把整组服务拆掉。
3. **`cli import` 写错目录**：它落到 `<repo>/shells/webshell/public/plugins/`，而不是
   profile 的 `shell:` 指向的那份——`prepare` 才会用 profile 的 shell 解析。
4. **`pnpm lint` 整体失败**：项目用 `typescript ^7`，typescript-eslint 还不支持 TS 7，
   eslint 直接报错退出（对未改动文件同样失败）。
5. **本机 `pnpm install` 会卡住**（多 agent 并发 + pnpm store 状态），
   本次验证用 npm 装依赖完成（构建脚本本身与包管理器无关）。

## 六、本地验证基线

```bash
cd examples/innate-site     # 独立 workspace，必须自己装
pnpm install                # 本仓 pnpm install 不覆盖它
pnpm build                  # 静态导出到 out/
pnpm verify                 # 产物体检：交互嵌套 / 锚点遮挡 / 邮箱泄漏
pnpm lint
```

壳内验收（全量 profile）：

```bash
cd <repo root>
bun scripts/cli.mjs dev --profile examples-all
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4020/plugins/innate-site/
```
