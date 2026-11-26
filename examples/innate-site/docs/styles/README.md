# 设计风格与字体 · 索引

这里收着跟「这个站长什么样」有关的所有东西。**所有内容都是实测的**——
字体是真的加载渲染的，体积是 fonttools 量出来的，GitHub 数据是 API 拉的。

```
docs/styles/
  README.md              ← 本文件：文字版索引，可 grep
  design-styles.html     ← 设计风格图鉴：31 款风格实拍样张（分三批）
  type-atlas.html        ← 字体图鉴：16 款字体实拍 + 2026 十条趋势
  compare.html           ← A/B 对照页：三个版本并排
  radar/
    index.html           ← 情报雷达素材库：离线瀑布流缩略图，可按来源/标签筛
    radar.json           ← 结构化条目（脚本可继续加工）
    img/ shots/          ← 下载的示意图与兜底截图
  preview/
    design-styles-preview.png   风格图鉴整页
    type-atlas-preview.png      字体图鉴整页
    ab-compare.png              三版并排对照
    ab-default-hero.png         默认版首屏
    ab-eden-hero.png            Eden 版首屏
    ab-eden-full.png            Eden 版整页
    ab-eden-dark.png            Eden 版深色模式
    ab-eden-mobile.png          Eden 版移动端
    ab-brutal-hero.png          Soft Brutalism 版首屏
    ab-brutal-full.png          Soft Brutalism 版整页
    ab-brutal-mobile.png        Soft Brutalism 版移动端
```

打开方式：直接双击 HTML 即可（自包含单文件，不依赖构建）。
`design-styles.html` 与 `type-atlas.html` 需要联网取字体（Google Fonts / jsDelivr）。
`compare.html` 需要本地预览服务在跑（`http://127.0.0.1:4179`）才能并排渲染两版。

---

## 一、31 款设计风格（`design-styles.html`）

分三批。第一批偏近十年，第二批往前推到 1920 年代，**第三批是 2026 新起来的 8 款**
——前两批里有些已经过时了（玻璃拟态、极光），第三批基本就是替代它们的那批。

### 第一批（13 款）

| # | 风格 | 一眼特征 | 适合 / 风险 |
|---|------|---------|-----------|
| 1 | **瑞士国际主义** Swiss | 严格网格、左对齐、无装饰、客观摄影 | 作品集、展览、机构站 / 太冷，内容不够强时像 PPT |
| 2 | **编辑 / 杂志** Editorial | 衬线大标题 + 双栏 + 首字下沉 + 克制配色 | 长文、专栏、人物专访 / 中文衬线小字号发虚，移动端要重做 |
| 3 | **新粗野主义** Neo-brutalism | 粗边框、硬投影、高饱和色块、贴纸感 | 工具、开发者产品、社交传播 / 和「去 AI 味」目标相反 |
| 4 | **产品级克制** Quiet minimalism ← **本站所属** | 近黑墨 + 暖纸 + 发丝线 + 紧字距 | 开发者个人站、产品官网 / 没强视觉时显单薄 |
| 5 | **包豪斯 / 构成主义** Bauhaus | 原色圆、三角、斜线切割、粗几何字体 | 文化类、活动页 / 太响，和「克制」冲突 |
| 6 | **孟菲斯 / 波普** Memphis | 撞色、波浪线、圆点、歪掉的标题 | 消费级产品、音乐 / 极易滑向廉价感 |
| 7 | **玻璃拟态** Glassmorphism | backdrop-blur + 半透明白 + 细高光边 | 仪表盘、音频、天气 / 可读性与性能双输，已过时 |
| 8 | **极光 / 网格渐变** Aurora | 深底 + 大半径模糊色块 + 发光文字 | AI/SaaS、发布会 / **正是「AI slop」**，同质化极重 |
| 9 | **新拟态 / 软 UI** Neomorphism | 同色底 + 正反两向柔和阴影 | 音乐播放器、智能硬件 / 对比度不足，表单几乎不可用 |
| 10 | **终端 / 赛博** Terminal | 近黑底、等宽字、单一荧光绿、扫描线 | CLI、基础设施、开发者工具 / 整站都用会累，比例要控制 |
| 11 | **蓝图 / 工程制图** Blueprint | 深蓝底、白色细线、标注尺度与圆弧 | 工程、架构、硬件 / 细节密度高，中文长文会乱 |
| 12 | **孔版 / 独立杂志** Risograph | 纸色底、双色油墨、故意错位、颗粒噪点 | 写作站、播客、小出版 / 正文可读性要靠颜色克制 |
| 13 | **生成式 / 算法** Generative ← **本站封面属于这一支** | 图形由规则算出，不是画出来的 | 个人站、作品集 / 没有系统就散成随机装饰 |

### 第二批（10 款）

| # | 风格 | 一眼特征 | 适合 / 风险 |
|---|------|---------|-----------|
| 14 | **装饰艺术** Art Deco | 扇形、阶梯、金色细线、几何对称 | 奢侈品牌、酒店、典藏 / 字体和符号必须成套 |
| 15 | **原子时代** Atomic Age | 原子、轨道、乳白塑料感、乐观未来主义 | 科技品牌、航天 / 插画难自产 |
| 16 | **千禧复古** Y2K / Vaporwave | 铬渐变、霓虹粉蓝、透视网格地面 | 音乐、潮牌 / 太挑受众且已过气 |
| 17 | **原始粗野主义网页** Brutalist Web | Times New Roman、表格、蓝下划线链接、访问过变紫 | 独立博客、反骨实验 / 可访问性和移动端基本不可用 |
| 18 | **扁平化** Flat Design | 纯色块、零阴影零渐变、图标即图形 | Windows 应用 / 层级感太弱，现在显廉价 |
| 19 | **Material You** | 大圆角、投影分层、动态取色、FAB 悬浮钮 | 安卓应用、企业后台 / 大圆角+大投影容易显廉价 |
| 20 | **液态玻璃** Liquid Glass | 真实折射、镜面高光、边缘散色 | 系统组件、沉浸式界面 / 可读性靠压暗底色救，成本高 |
| 21 | **黏土 3D** Claymorphism | 圆角方块、硬边投影、糖果渐变 | 教育、金融、大众产品 / 极易滑向廉价 Q 版 |
| 22 | **便当盒布局** Bento Grid | 不等大的圆角模块拼贴 | 产品首页 / **它是版式不是风格**，跟任何风格都能混 |
| 23 | **侘寂 / 日式极简** Wabi-sabi | 素色、大量留白、一点不完美的手作痕迹 | 陶艺、茶器、手作品牌 / 对内容密度要求极高，撑不住就空 |

### 第三批（8 款）—— 2026 新起来的

| # | 风格 | 一眼特征 | 适合 / 风险 |
|---|------|---------|-----------|
| 24 | **软粗野主义** Soft Brutalism | 粗野的骨架 + 圆角 + 饱和但有品味的色板 + 暴露的网格 | 开发者产品、作品集 / 字重不够会散架 |
| 25 | **拨号上网风** Dial-Up Design | 酸绿 + 热粉、像素字、闪粉光标、访问计数器 | 音乐、潮牌、怀旧产品 / 受众极挑，中文像素字难找 |
| 26 | **拼贴 / 混合媒介** Collage | 撕边、错位、胶带、半调网点 | 写作站、独立杂志 / 中文排版在拼贴里很容易乱 |
| 27 | **极繁主义** Maximalism | 反同质化的核弹，什么都不减叠到满 | 时尚、实验性品牌 / 内容不够杂就是纯乱 |
| 28 | **颗粒渐变** Grainy Gradients | 抖动 + 噪点滤镜盖在渐变上 | 初创、AI 产品 / 跟极光一样容易撞脸 |
| 29 | **手绘插画** Hand-drawn | 歪线条、可见铅笔痕、不规整的字 | 教育、手作品牌 / 产量低，做整套成本高 |
| 30 | **动态排版** Kinetic Typography | 字自己动；纯 CSS `animation-timeline: view()` 就能做 | 品牌发布页、agent 类产品 / 做过头会晕 |
| 31 | **空间层次** Spatial / Depth-First | 视差、透视、层叠 z-index | 作品集、3D 产品 / 移动端性能吃紧 |

### 三个跨风格的结论

**1. 风格在更替，更替的是「修饰层」，骨架没变。**
1990s 的表格页 → 2025 的液态玻璃，表格会变圆角、会变模糊、会变折射，
但「模块 + 分栏 + 一张主视觉」这个骨架从 1995 到现在没动过。
所以判断一个风格值不值得学，问的是：**它的骨架能不能承载我的内容？**

**2. 换修饰层成本最低，换骨架才是真换风格。**
骨架撑得住、内容偏轻 → 换色、换圆角、换材质就行。
骨架撑不住 → 换成网格 / 杂志栏 / 终端，那才是换风格。

**3. 本站的选择。**
骨架是**瑞士网格 + 发丝线**——那 23 款里寿命最长、承载力最强的一档。
所以能加的只有修饰层和编辑感（编号、图注、栏宽），**不该换骨架**。

---

## 二、字体（`type-atlas.html`）

### 2026 的十条趋势

| 趋势 | 代表字体 |
|------|---------|
| 01 有性格的衬线回来（最大转向） | Fraunces · Instrument Serif · Gloock · Newsreader |
| 02 带墨陷的怪诞体 | Bricolage Grotesque · Space Grotesk · Syne |
| 03 安静的 sans 回潮 | Inter · Geist · Onest · Hanken Grotesk |
| 04 可访问性优先 | Luciole · Source Serif 4 · Public Sans |
| 05 窄体与宽体展示字 | Druk Wide · Archivo Expanded |
| 06 斜体当强调用 | Instrument Serif Italic · Newsreader Italic |
| 07 圆润无衬线 | Outfit · Figtree · Nunito Sans |
| 08 等宽字体当品牌声音 | Geist Mono · JetBrains Mono · Commit Mono |
| 09 手写体反 AI | Caveat · Kalam · Architects Daughter |
| 10 可变字体彻底成熟 | Fraunces 的 WONK 轴 · Recursive |

**正在退潮**：纯几何极简的统治（Inter/Geist 一家独大）· 霓虹故障风 ·
臃肿 display 大字 · 只有一个字重的「设计师字体」

### 样张里的字体

**拉丁 10 款**：Geist · Instrument Serif · Fraunces · Bricolage Grotesque ·
Space Grotesk · Syne · Onest · JetBrains Mono · Commit Mono · Inter

**中文 6 款**：系统中文（PingFang SC / 微软雅黑）· 得意黑 Smiley Sans ·
霞鹜文楷 LXGW WenKai · 霞鹜文楷 Mono · 思源黑体 Noto Sans SC · 思源宋体 Noto Serif SC

### 两个坑

**体积。** 中文整包十几 MB 起步。正确做法不是「压缩」，是 **unicode-range 分片**——
把字拆成上百个小文件，浏览器只下载当前屏幕用到的那几片（7–62 KB 一片）。
`lxgw-wenkai-webfont` 这个 npm 包就是这么做的。

**授权。** 系统自带的宋体 / 黑体 / 仿宋 / 楷体 / 微软雅黑，授权只允许
「随正版系统显示和打印」，拿去做商单是另一回事。公开判例量级：
《九层妖塔》七个字赔 14 万，家乐福蜂蜜包装四个字赔 2 万，
《魔兽世界》客户端五款字体二审赔 200 万。
OFL 协议还有一条红线：**禁止改字体名后重新发布**。

---

## 三、实测数据（本站）

| 项 | 值 | 怎么来的 |
| --- | --- | --- |
| 唯一汉字 | 585 → **598**（加了 /eden 提示条文案后） | 扫 `src/` 全量文案去重 |
| 唯一拉丁字母 | 50 | 同上 |
| 得意黑全量 woff2 | 1,097 KB | npm `@fontpkg/smiley-sans@2.0.4` |
| **得意黑子集 woff2** | **79.5 KB**（658 字形） | fonttools `pyftsubset` 实测 |
| 霞鹜文楷分片 | 每片 7–62 KB | `lxgw-wenkai-webfont@1.7.0` 文件清单 |
| 思源黑体整包 | ≈ 8 MB | — |

子集文件：`docs/fonts/smiley-subset.woff2`，重新生成的命令见
`docs/fonts/README.md`。它同时被复制到 `public/fonts/` 供站点使用。

---

## 四、A/B 对照（`compare.html`）

三个版本跑在同一份代码里，差异全部收在 `globals.css` 的 `.v-eden` / `.v-brutal` 里。

| | 默认版 `/` | Eden 变体 `/eden` | Soft Brutalism `/brutal` |
| --- | --- | --- | --- |
| 大标题 | Geist 新怪诞体 | 思源宋体（Noto Serif SC） | Archivo 800 + 思源黑体 900 |
| 背景网格 | 72px 线网格 / 13% 墨色 | 12px 点阵 / 9% 墨色 | 48px 暴露网格 / 26% 墨色 |
| 重点词 | 无（完全继承原样） | 得意黑做重音 | — |
| 卡片 | 发丝线 + 极浅投影 | 发丝线 + 极浅投影 | **2px 粗边框 + 5px 硬投影** |
| 首屏视觉 | 终端卡 + 3 张生成式封面 | 同左 | **真实终端输出 + 3 张真实产品截图** |
| 明暗 | 跟随系统 | 跟随系统 | **强制纸面（浅色）** |

版式、配色、动效、内容在三者之间保持一致，所以差异是可归因的。

**`/brutal` 的真实素材**：
- 终端里是本机真跑出来的 `spark version` / `spark git url` / `gh repo list qdriven`，
  逐字照抄，原始捕获文件在 `public/shots/terminal-session.txt`
- 三张截图是 Spark CLI / Innate Daily / Innate Feeds **自己的界面**，
  从 `innate-daily/public/collections-covers/` 取的

**参考对象**：[eden.so](https://eden.so/) —— 实测参数：
H1 用 EB Garamond 400 / 65.6px，正文用 Figtree 400–800，
底色 `rgb(252,252,250)`，点阵 `radial-gradient(rgba(17,17,17,0.09) 1px, transparent 1px)` @ 12px，
CTA 纯黑 pill radius 10px。它的标志性手法是**罗马体 + 斜体的「重点词」**
（`one place to *sell dig*`），中文里没有斜体传统，所以本站用
**得意黑的斜切**来替代——斜度即重音。

**另一个值得记的名字**：Pantone 2026 年度色是 **PANTONE 11-4201 Cloud Dancer**
（2025-12-04 官宣），官方定义是「a lofty white」，理由是「喧嚣世界里的一声安静」。
跟「反 AI 味」是同一个信号：2026 的答案是**减法 + 一块真实的白**，不是加法 + 一层渐变。

---

## 五、情报雷达（`scripts/design-radar.mjs`）—— 汇总收集的方法层

`docs/resources.md` 里那 20 个站逐个人工翻太辛苦，而且设计参考的核心是
**要看到实际的示意图**，不是看链接标题。所以把「找参考」代码化成三层：

```
采集（RSS / JSON / sitemap / 列表页抠条目）
  → 示意图（og:image / imgix / data-srcset 直接下载，下载不到的交给无头浏览器）
    → 素材库（docs/styles/radar/：radar.json + index.html 离线 contact sheet）
```

产出 `docs/styles/radar/index.html`：瀑布流缩略图 + 来源筛选 + 标签筛选 +
标题搜索，纯静态离线文件，点图跳原页。**缩略图就是画廊自己存的站点截图**——
这正是「变成自己的素材」：不用再回原站翻，仓库里就是你的参考库。

### 运行

```bash
pnpm radar                        # 采集 + 下载示意图 + 重建画廊（图片有本地缓存）
node scripts/design-radar.mjs --days 14      # 只保留近两周
node scripts/design-radar.mjs --no-images    # 只采条目不下载图
node scripts/design-radar.mjs --render-only  # 用现有 radar.json 重建画廊
node scripts/design-shot.mjs                 # 给无图条目补全页截图（见下）
```

建议节奏：每周跑一次。配 crontab 的话周一早上跑即可
（`0 9 * * 1 cd ~/innate/innate-apps/innate-site && node scripts/design-radar.mjs`）。

### 源清单（2026-11-17 实测，全部零依赖可达）

| 源 | 通道 | 示意图怎么来的 | 实测 |
|---|------|---------------|------|
| **One Page Love** | RSS `onepagelove.com/feed` | feed 里每条自带 1200px 站点截图（CDN 参数改小到 720 下载） | ✓ 8 条 8 图 |
| **Recent（原 Godly）** | sitemap → `/i/<id>` 详情页 | 每个详情页的 `og:image` 就是站点截图 PNG | ✓ 8 条 8 图 |
| **Landingfolio** | 首页 HTML 正则 | 卡片 `title` 属性 + imgix 截图 URL 配对（imgix 参数瘦身） | ✓ 8 条 8 图 |
| **Awwwards SOTD** | SOTD 列表页 HTML | 真图在懒加载的 `data-srcset`（src 是 1px base64 占位） | ✓ 8 条 8 图 |
| **Smashing Magazine** | RSS | `content:encoded` 里第一张配图 | ✓（文章图，非站点截图） |
| **CSS-Tricks** | RSS | 同上，个别条目无图 | ✓ |
| **dev.to** | 公开 JSON API（tag=css） | `cover_image` 字段 | ✓ |
| **Hacker News** | Algolia 公开 JSON API | 无图——讨论型源，进画廊的链接区，想看就点 ↗ | ✓ |
| **GitHub** | Search API（topic:landing-page / design-inspiration） | `opengraph.githubassets.com` 现生成的仓库卡片图 | ✓ |

**代码可达但不进雷达的**：Codrops RSS（Cloudflare 拦 curl，403——人工看，
它的 demo 代码质量最高）· Land-book / Lapa Ninja（403 反爬）· FWA / Httpster /
Minimal Gallery（无 feed）。这几家留在 `docs/resources.md` 里当人工浏览用。

### 兜底：无图条目 → 真实页面截图

画廊 og 图拿不到的条目（HN、部分文章）想看实际样子，用无头浏览器截首屏：

```bash
node scripts/design-shot.mjs                  # 给 radar.json 里所有无图条目补截图
node scripts/design-shot.mjs --all            # 全部条目都截
node scripts/design-shot.mjs https://a.com    # 截任意 URL
npx playwright install chromium               # 首次需要装一次内核（~150MB）
node scripts/design-radar.mjs --render-only   # 截完重建画廊
```

截图落在 `docs/styles/radar/shots/`，画廊里无图卡会自动换成真截图。

### 为什么是 og:image 而不是全页截图

画廊（Awwwards / Recent / Landingfolio / OPL）的 og 图**本来就是它们的站点
截图**，直接下载 = 零浏览器、几秒钟出全库。全页截图（design-shot）是给
「画廊没图 + 想看真实首屏」的场景兜底的，跑一次要开 47 个页面，没必要常跑。

### 局限（诚实记录）

- 图片约 7MB / 40 张，会随每次采集增长——`docs/styles/radar/img/` 不想入库
  可以加进 `.gitignore`，只留 `radar.json` + `index.html`（画廊会显示缺图占位）。
- sitemap 顺序即新鲜度的源（Recent / Awwwards / Landingfolio）没有发布日期，
  画廊里标「本轮抓取」。
- Awwwards / Landingfolio 靠列表页正则，站点改版会静默失效——`sourceStatus`
  里哪个源 count=0 就去人工看一眼它的页面结构。

---

## 相关的其它文档

- `docs/resources.md` —— 风格素材站 Top 20 + GitHub 开源 Agent Skills Top 20（实测状态与授权）
- `docs/fonts/README.md` —— 得意黑子集的重新生成命令与注意事项
- 根目录 `README.md` —— 站点本身的架构与约定
