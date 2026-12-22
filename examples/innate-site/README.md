# innate-site

个人站：首页是设计风格图鉴（23 款风格的入口），下面挂着默认版 landing
（`/default/`，画廊式作品墙 + 简介 + 能力与经历 + 联系方式）和 23 个风格变体页。

- **框架**：Next.js 16（App Router）+ React 19
- **样式**：Tailwind CSS v4 + shadcn/ui（radix-nova preset，Lucide 图标）
- **字体**：Geist（拉丁）+ 系统中文（PingFang SC / 微软雅黑）
- **产物**：静态导出（`output: "export"`），构建结果在 `out/`

## 开发

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # 静态导出到 out/
pnpm lint
pnpm verify     # 产物体检：交互嵌套 / 锚点遮挡 / 邮箱泄漏 / 产物完整性
pnpm sync:docs  # 把 docs/ 下的资料页同步到 public/docs/
pnpm check:docs # 只校验 public/docs 是否与 docs/ 一致（CI 用）
```

> 构建走 webpack 而不是 turbopack：`tw-animate-css` 的 `exports` 只声明了
> `style` 条件，turbopack 的 CSS 解析器匹配不到。Tailwind v4 因此改用
> `@tailwindcss/postcss`（见 `postcss.config.mjs`）。

## 目录

```
src/
  app/
    layout.tsx          字体、metadata、明暗主题的内联脚本
    globals.css         设计 token、纸面网格、纸纹、动效
    style-themes.css    31 款风格的签名样式（.st-<slug>）+ 图鉴迷你样张
    page.tsx            首页：设计风格图鉴
    default/page.tsx    默认版 landing（原首页，原样保留）
    styles/[slug]/      31 个风格页：同一份首页内容，各自的修饰层
    styles/atlas/       资料页：设计风格图鉴（docs/styles/design-styles.html）
    styles/type-atlas/  资料页：字体图鉴（docs/styles/type-atlas.html）
    styles/compare/     资料页：A/B 对照（docs/styles/compare.html）
    styles/radar/       资料页：设计情报雷达（docs/styles/radar/index.html）
    deals/              资料页：好价情报雷达（docs/deals/index.html）
    icon.svg            favicon
  components/
    site-header.tsx     顶部导航（移动端走 shadcn Sheet）
    theme-toggle.tsx    明暗切换（CSS 驱动，无 React state）
    style-specimen.tsx  图鉴格子里的迷你样张（标记统一，长相交给风格 token）
    doc-frame.tsx       资料页外壳：回站内的路 + 内嵌自包含 HTML
    reveal.tsx          一次性淡入上移
    hero.tsx            首屏
    work-gallery.tsx    精选作品
    project-card.tsx    作品卡片（grid / wide 两种版式）
    about.tsx           简介
    capability.tsx      能力与经历（反相区块）
    contact.tsx         联系方式 + 页脚
    cover-art.tsx       作品封面（按主题生成的确定性 SVG）
  lib/
    content.ts          站点全部文案与作品数据
    design-styles.ts    31 款风格注册表：元数据 + token（inline CSS vars）+ 字体
    hue.ts              名字 → 色相（标签与封面共用）
    utils.ts
scripts/
  sync-docs.mjs         docs/ 的自包含 HTML → public/docs/（build 前自动跑）
```


## 首屏

首屏右侧是视觉锚点：一张终端卡 + 三张生成式封面小图。

终端里每条命令都来自真实仓库 —— `spark git clone`、`vytdl download`、
`vytdl records`、`pnpm build`，不写不存在的命令，也不编造输出。改内容时
保持这个原则。

三张小封面用的是作品区同一套 `CoverArt`，等于把插图系统先亮个相。

## 路由总览

| 路由 | 说明 |
| --- | --- |
| `/` | 设计风格图鉴（首页）：31 格迷你样张，每格链到对应风格页 |
| `/styles/<slug>/` | 31 个风格页：同一份首页内容 × 各自的修饰层 |
| `/default/` | 默认版 landing（图鉴第 04 款「产品级克制」的本体，原样保留） |
| `/eden/` | Eden A/B 变体。衬线大标题（思源宋体）+ 12px 点阵网格 + 得意黑「重点词」 |
| `/brutal/` | Soft Brutalism A/B 变体（第三档对照实验） |
| `/styles/atlas/` | 资料页：设计风格图鉴（31 款实拍样张） |
| `/styles/type-atlas/` | 资料页：字体图鉴（16 款字体 + 2026 十条趋势） |
| `/styles/compare/` | 资料页：A/B 对照（三个版本并排 + 整页截图） |
| `/styles/radar/` | 资料页：设计情报雷达（可筛的参考图 contact sheet） |
| `/deals/` | 资料页：好价情报雷达（逐条验证过的降价清单） |

## 资料页：docs/ 的自包含 HTML 怎么住进站内

`docs/` 下有五份手写的单文件 HTML（设计风格图鉴 / 字体图鉴 / A/B 对照 /
好价雷达 / 雷达素材库）——它们自带样式与脚本，双击即可打开，不是 React 组件。

现在它们各有自己的站内路由，做法是**原样搬进 `public/` 再由路由内嵌**：

```
docs/styles/design-styles.html   ─┐
docs/styles/type-atlas.html      ├─▶ pnpm sync:docs ─▶ public/docs/ ─▶ 静态导出到 out/docs/
docs/styles/compare.html         │
docs/styles/radar/               │
docs/deals/index.html            ─┘

src/app/styles/atlas/page.tsx  ──▶ <iframe src="../../docs/styles/design-styles.html">
```

- **事实源仍是 `docs/`**：`scripts/sync-docs.mjs` 在 `pnpm build` / `pnpm dev`
  前把内容同步到 `public/docs/`；`public/docs/` 是生成物，不入库。
- **链接一律用相对路径**：站点被壳嵌在 `/plugins/innate-site/` 子路径下时，
  `../../docs/...` 依然能解析到同一份文件（`public/` 的资源在 basePath 下同前缀）。
- **改内容改 `docs/`**，然后 `pnpm sync:docs`；跑完 `pnpm radar` /
  `pnpm deals-radar` 也要再同步一次。
- 原始 HTML 里写死的本机预览地址（`http://127.0.0.1:4179/default/`）已改成
  相对路径 `../../default/`，站内点「单独打开」直接跳到对应风格页。

要升级成「重写成 React 组件」（不再用 iframe），见
`docs/plan-nextjs-conversion.md` 的路线 B2。


## 设计风格实验：31 款修饰层

`docs/styles/design-styles.html` 图鉴的落地版（三批：近十年 13 款 +
1920s—今天 10 款 + 2026 新起来 8 款）。骨架不动——Hero / WorkGallery /
About / Capability / Contact 五个区块的文案与默认版逐字一致；每款风格只做两件事：

1. **token**（`src/lib/design-styles.ts`）—— 颜色 / 圆角 / 字体栈以 inline CSS
   vars 写在 `.st-<slug>` 作用域容器上，Tailwind 的 `bg-card`、`border-border`、
   `rounded-xl`（calc 自 `--radius`）会自动跟上；
2. **签名手法**（`src/app/style-themes.css`）—— 每款一块 `.st-<slug>` CSS：
   终端的扫描线、孔版的错位油墨与噪点、千禧复古的铬渐变标题与透视网格地面、
   粗野的硬投影、编辑杂志的首字下沉与双栏、侘寂的卡片退场与翻倍留白、
   拨号上网的星点与计数器、颗粒渐变的抖动噪点、手绘的不规则圆角框、
   动态排版的偏移叠影、空间层次的透视平面……
   图鉴格子里那块迷你样张（`StyleSpecimen`）也吃同一套 token，所以样张即
   整页的缩略。

需要展示字体的款式（DM Serif Display、Cinzel、JetBrains Mono、Noto Serif SC、
Archivo、Press Start 2P / VT323、Caveat 等）只在对应路由上加载 Google Fonts
（React 19 会把 `<link rel="stylesheet">` 提升进 `<head>`，与 `/eden` 的
思源宋体同款做法）。

改这款实验：加一款就往 `designStyles` 里添一条 + `style-themes.css` 加一块
`.st-<slug>`；删一款去掉注册表条目即可（路由由 `generateStaticParams` 生成）。

## A/B 对照（三个版本）

| 路由 | 骨架 |
| --- | --- |
| `/default/` | 默认版：Geist 新怪诞体大标题 + 72px 线网格 + 发丝线卡片 |
| `/eden/` | Eden 变体：衬线大标题（思源宋体）+ 12px 点阵网格 + 得意黑「重点词」 |
| `/brutal/` | Soft Brutalism：粗边框硬投影 + 暴露网格 + 大标语 + **真实终端输出与产品截图** |

三者**共用同一批区块组件**，差异全部收在 `globals.css` 的 `.v-eden` /
`.v-brutal` 里，所以差异是可归因的：

1. `.v-eden .display` → 衬线字体
2. `.v-eden .grid-paper` → 点阵网格替掉线网格
3. `.v-eden .emph` → 标题里的重点词换成得意黑（它的斜切本身就是重音）
4. `.v-brutal` → 整套 token 强制纸面（浅色）+ 2px 粗边框 + 5px 硬投影 + 48px 暴露网格

「重点词」这套句式在五个标题里重复（真能用的 / 东西 / 麻烦 / 手艺 / 具体的），
和 Eden 用 `one place to *sell dig*` 的手法一致。

默认版不受影响：`.emph` 在默认版没有任何样式，完全继承原样。

> **变体层必须放在 `@layer` 之外**（unlayered）——cascade layer 里 utilities
> 永远压过 components，而且无层级的 `:root` / `.dark` 也会盖掉 layer 内的
> token 覆盖。变体要压得住 Tailwind 工具类、也要能重定义 token，就得提到
> 无层级作用域。

### `/brutal` 的真实素材

- 终端里是**本机真跑出来**的 `spark version` / `spark git url` /
  `gh repo list qdriven`，逐字照抄。原始捕获文件在
  `public/shots/terminal-session.txt`，改内容时两边保持一致
- 三张截图是 Spark CLI / Innate Daily / Innate Feeds **自己的界面**，
  从 `innate-daily/public/collections-covers/` 取的真实产品图

得意黑子集（79.5 KB）只在 `/eden` 用到，放在 `public/fonts/`。
重新生成见 `docs/fonts/README.md`。

## 设计风格资料

跟「这个站长什么样」有关的所有调研都在 `docs/styles/`：

| 文件 | 内容 |
| --- | --- |
| `docs/styles/README.md` | 文字版索引：31 款风格 + 16 款字体 + 实测数字，可 grep |
| `docs/styles/design-styles.html` | 设计风格图鉴：31 款风格实拍样张（分三批） |
| `docs/styles/type-atlas.html` | 字体图鉴：16 款字体实拍 + 2026 十条趋势 |
| `docs/styles/compare.html` | A/B 对照页（三个版本并排，需本地预览服务在跑） |
| `docs/styles/preview/` | 上面几份的截图，以及三个版本的对照图 |
| `docs/resources.md` | 风格素材站 Top 20 + GitHub 开源 Agent Skills Top 20 |

两个「情报雷达」脚本（把人工刷站代码化，产物都是随仓库走的离线页面）：

| 脚本 | 说明 |
| --- | --- |
| `scripts/design-radar.mjs`（`pnpm radar`） | 设计情报雷达：汇总画廊截图成离线素材库（`docs/styles/radar/`），方法见 `docs/styles/README.md` 第五节 |
| `scripts/deals-radar.mjs`（`pnpm deals-radar`） | 好价情报雷达：聚合红酒降价/二手奢品信息（`docs/deals/`），逐条验证（价格解析/时效/价格基线对比/风险标记），商家主体核验方法见 `docs/deals/README.md` |

三个 HTML 都是自包含单文件，双击即可打开（字体走 CDN，需联网）。
站点自身的整页预览在根目录 `preview/`。

> `docs/styles/design-styles.html` 已补到 **31 款**（新增第三批 8 款：
> 软粗野主义 / 拨号上网风 / 拼贴 / 极繁主义 / 颗粒渐变 / 手绘插画 /
> 动态排版 / 空间层次）。
> 应用内的 `/styles/<slug>/` 目前是 23 款——两边要同步的话，往
> `designStyles` 添条目 + `style-themes.css` 加一块 `.st-<slug>` 即可。

## 两套要维护的约定

### 1. 封面插图是「生成」的，不是素材

`cover-art.tsx` 按作品主题（terminal / graph / feed / writing / loop / stack /
grid）画确定性 SVG：同一个项目名永远得到同一张图，同一个项目的标签底色与
封面主色也来自同一套 hash，所以颜色能互相呼应。

换构图就在 `CoverMotif` 上加一支，在 `src/lib/content.ts` 里给项目指定
`motif` 即可。

### 2. 颜色不来自主题色，来自作品

全站只有近黑墨色 + 微暖纸面 + 一枚信号绿，彩色只出现在两处：作品封面的
主色，和作品标签的 chip。两者都由 `hue.ts` 算出来。

## 动效

只保留两件事：悬停时 1—2px 的位移与边框变化，以及进入视口时一次性的淡入
上移（`.reveal` + `Reveal` 组件）。`prefers-reduced-motion` 下全部关掉，
没有 JS 时内容照常显示（`html.motion-ready` 才启用隐藏初始状态）。

## 内容来源

`src/lib/content.ts` 里的项目信息来自 `innate-apps/registry/apps.json`，
改内容先改登记表，再同步到 `content.ts`。

**邮箱不公开**：站内所有联系入口都走 GitHub。邮箱只保留在 `content.ts` 的
`privateContact` 里（不渲染到任何页面），需要时从那儿取。

## 预览

```bash
pnpm build
cd out && python3 -m http.server 4179
# http://127.0.0.1:4179/
```

`preview/` 里是三张整页截图（桌面浅色 / 桌面深色 / 移动端），用来对照改动效果。
`public/og.png` 是分享卡片，由 `scripts/og-preview.html` 渲染：改那张 HTML，
再用无头浏览器按 1200×630 截一张，覆盖 `public/og.png`。

## 发布

产物是纯静态的 `out/`，带根 `index.html`，可以直接托管到任意静态服务。
