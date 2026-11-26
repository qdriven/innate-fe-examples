import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/reveal";
import { StyleSpecimen } from "@/components/style-specimen";
import { ThemeToggle } from "@/components/theme-toggle";
import { profile } from "@/lib/content";
import { designStyles } from "@/lib/design-styles";

export const metadata: Metadata = {
  title: "设计风格图鉴 — 同一份首页，31 种修饰层",
  description:
    "把 docs/styles/design-styles.html 的 31 款设计风格落成真的页面：骨架与内容不变，只换形状、色值、字体和阴影。每一格都能点进完整首页。",
};

/**
 * 设计风格图鉴（首页）。
 *
 * 这里的骨架是本站自己的「产品级克制」：内容是图鉴本身。
 * 每一格 = 一款风格的迷你样张 + 元数据，点进去是
 * /styles/<slug>/ 下那份用该款风格渲染的完整首页。
 */
export default function DesignStylesHome() {
  return (
    <>
      {/* 图鉴自己的顶栏：不使用 SiteHeader（那套导航锚点是首页内容区的） */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="grid size-5 place-items-center rounded-full bg-primary font-mono text-[9px] font-semibold tracking-tight text-primary-foreground">
              IN
            </span>
            <span className="text-[13px] font-medium tracking-tight">
              {profile.name}
            </span>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <span className="text-[13px] text-muted-foreground">
              设计风格图鉴
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-4 font-mono text-[11px] tracking-[0.08em] text-muted-foreground sm:flex">
              <Link
                href="/default/"
                className="transition-colors hover:text-foreground"
              >
                默认版
              </Link>
              <Link
                href="/eden/"
                className="transition-colors hover:text-foreground"
              >
                Eden 变体
              </Link>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ── 图鉴首屏 ── */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            aria-hidden="true"
            className="grid-paper pointer-events-none absolute inset-0 opacity-[0.55]"
          />
          <div className="relative mx-auto max-w-[1360px] px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
            <Reveal>
              <span className="eyebrow">Design Styles / 设计风格图鉴</span>
              <h1 className="display mt-4 max-w-[24ch] text-[clamp(2.15rem,5.4vw,4.5rem)]">
                同一份首页，
                <br />
                <span className="emph">{designStyles.length} 种</span>修饰层。
              </h1>
            </Reveal>
            <Reveal delay={80}>
              <p className="prose-note mt-6 max-w-[62ch] text-[15.5px]">
                落地 docs/styles/design-styles.html 里那 {designStyles.length}{" "}
                款风格的结论：风格之间
                的差别主要在形状、色值、字体和阴影，不在骨架。所以这里每一款
                都用<strong>同一份首页内容</strong>（与默认版逐字一致）重新着装——
                骨架是瑞士网格 + 发丝线，不动；换的只是修饰层。
              </p>
            </Reveal>
            <Reveal
              delay={140}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground"
            >
              <span>{designStyles.length} 款 · 三批 · 1920s—2026</span>
              <span>点任意一格进入完整首页</span>
              <Link
                href="/default/"
                className="link-underline transition-colors hover:text-foreground"
              >
                本站现状（产品级克制）→ /default/
              </Link>
            </Reveal>
          </div>
        </section>

        {/* ── 23 格图鉴 ── */}
        <section id="styles" className="border-b border-border/60">
          <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 sm:py-20">
            <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border/60 pb-5">
              <div>
                <span className="eyebrow">Styles / 风格格片</span>
                <h2 className="display mt-3 text-[clamp(1.65rem,3.2vw,2.6rem)]">
                  每格一款，点进去看整页
                </h2>
              </div>
              <p className="max-w-[46ch] text-[14px] leading-[1.6] text-muted-foreground">
                样张用的是同一句主句「把 AI 装进真能用的工具里」——先在
                130 像素里比出性格，再进整页看它怎么接住真实内容。
              </p>
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {designStyles.map((style, i) => (
                <Reveal key={style.slug} delay={(i % 3) * 55}>
                  <Link
                    href={`/styles/${style.slug}/`}
                    className="lift group flex h-full flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.025)]"
                  >
                    <div className="border-b border-border/60 p-3">
                      <StyleSpecimen style={style} />
                    </div>

                    <div className="flex flex-1 flex-col gap-2.5 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
                          {style.num} · {style.en}
                        </span>
                        <ArrowUpRight className="size-3.5 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>
                      <h3 className="text-[17px] font-medium tracking-[-0.03em]">
                        {style.name}
                      </h3>
                      <p className="prose-note text-[13px]">{style.tagline}</p>
                      <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                        {style.tokens.map((token) => (
                          <span
                            key={token}
                            className="inline-flex items-center rounded-full border border-border/70 px-2 py-[3px] font-mono text-[10px] leading-none text-muted-foreground"
                          >
                            {token}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11.5px] leading-[1.5] text-muted-foreground">
                        适合 {style.fit}
                        <span className="mx-1.5 text-border">·</span>
                        风险 {style.risk}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 对照入口 ── */}
        <section className="border-b border-border/60">
          <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 sm:py-16">
            <Reveal className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  href: "/default/",
                  eyebrow: "Default / 默认版",
                  title: "产品级克制",
                  note: "本站所属的一支。图鉴里第 04 款就是这个——默认版原样保留在这里。",
                },
                {
                  href: "/eden/",
                  eyebrow: "Eden / A/B 变体",
                  title: "衬线 + 点阵 + 重音",
                  note: "对照实验的另一半：只改三处（标题字体、网格、重点词），差异可归因。",
                },
                {
                  href: "/styles/atlas/",
                  eyebrow: "Source / 出处",
                  title: "docs/styles/",
                  note: "设计风格图鉴的原文（design-styles.html）就在站内，31 款风格的样张与实测数字。",
                },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                  className="lift group flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.025)]"
                >
                  <span className="flex items-center justify-between">
                    <span className="eyebrow">{item.eyebrow}</span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                  <span className="text-[16px] font-medium tracking-[-0.02em]">
                    {item.title}
                  </span>
                  <span className="prose-note text-[13px]">{item.note}</span>
                </a>
              ))}
            </Reveal>
          </div>
        </section>

        {/* ── 站内资料页 ── */}
        <section className="border-b border-border/60">
          <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 sm:py-16">
            <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border/60 pb-5">
              <div>
                <span className="eyebrow">Docs / 站内资料</span>
                <h2 className="display mt-3 text-[clamp(1.65rem,3.2vw,2.6rem)]">
                  调研资料，也住在站内
                </h2>
              </div>
              <p className="max-w-[46ch] text-[14px] leading-[1.6] text-muted-foreground">
                这几页原本是 docs/ 下自包含的单文件 HTML（双击即可打开）。
                现在它们各有自己的路由，不用离开站点就能翻。
              </p>
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  href: "/styles/atlas/",
                  eyebrow: "Design / 设计",
                  title: "设计风格图鉴",
                  note: "31 款风格的实拍样张。站内 /styles/<slug>/ 每款修饰层的出处。",
                },
                {
                  href: "/styles/type-atlas/",
                  eyebrow: "Type / 字体",
                  title: "字体图鉴",
                  note: "16 款字体的实拍与 2026 十条趋势。风格页按需加载对应字体。",
                },
                {
                  href: "/styles/compare/",
                  eyebrow: "Compare / 对照",
                  title: "A/B 对照",
                  note: "默认版 / Eden / Brutalism 三个版本并排，附整页截图。",
                },
                {
                  href: "/styles/radar/",
                  eyebrow: "Radar / 雷达",
                  title: "设计情报雷达",
                  note: "把刷画廊找参考代码化，汇成可筛的 contact sheet。",
                },
                {
                  href: "/deals/",
                  eyebrow: "Deals / 好价",
                  title: "好价情报雷达",
                  note: "降价信息逐条验证：价格解析、时效、基线对比、风险标记。",
                },
              ].map((item) => (
                <Reveal key={item.href}>
                  <a
                    href={item.href}
                    className="lift group flex flex-col gap-2 rounded-xl border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.025)]"
                  >
                    <span className="flex items-center justify-between">
                      <span className="eyebrow">{item.eyebrow}</span>
                      <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </span>
                    <span className="text-[16px] font-medium tracking-[-0.02em]">
                      {item.title}
                    </span>
                    <span className="prose-note text-[13px]">{item.note}</span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 页脚 ── */}
        <footer>
          <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground">
              © {new Date().getFullYear()} {profile.name.toUpperCase()} ·{" "}
              {profile.latin}
            </p>
            <p className="max-w-[52ch] text-[12.5px] leading-[1.5] text-muted-foreground">
              {designStyles.length}{" "}
              款风格页共用同一套组件（Hero / WorkGallery / About / Capability /
              Contact），差异全部收在 design-styles.ts 的 token 与
              style-themes.css 的签名块里。
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
