import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { CoverArt } from "@/components/cover-art";
import { Reveal } from "@/components/reveal";
import { projects, profile } from "@/lib/content";

/**
 * 首屏终端：里面每条命令都来自真实仓库
 * （spark git clone / vytdl download / vytdl records / pnpm build）。
 * 不写不存在的命令，也不编造输出。
 */
const SHELL_BLOCKS: {
  lines: { kind: "cmd" | "ok" | "out"; text: string }[];
}[] = [
  {
    lines: [
      { kind: "cmd", text: "spark git clone qdriven/innate-vytdl" },
      { kind: "ok", text: "✓ cloned → ~/dev/innate-vytdl" },
      { kind: "cmd", text: 'vytdl download "https://youtu.be/…"' },
      { kind: "ok", text: "✓ 1080p · merged via ffmpeg" },
      { kind: "cmd", text: "vytdl records" },
      { kind: "out", text: "18 条记录 · 最近 2 条成功" },
    ],
  },
  {
    lines: [
      { kind: "cmd", text: "pnpm build" },
      { kind: "ok", text: "✓ Generating static pages (4/4)" },
    ],
  },
];

/** 首屏那三张小封面：用的就是作品区同一套生成式插图，先打个照面。 */
const HERO_COVERS = [
  { id: "fire-skills", label: "skills" },
  { id: "innate-vytdl", label: "cli" },
  { id: "dsh-innate-agent", label: "agent" },
];

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-border/60"
    >
      {/* 纸面网格：给首屏一个底，不喧宾夺主 */}
      <div
        aria-hidden="true"
        className="grid-paper pointer-events-none absolute inset-0 opacity-[0.55]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,color-mix(in_oklch,var(--foreground)_5%,transparent),transparent_60%)]"
      />
      {/* 右侧给一点有色重心，让视觉锚点站得住 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-full w-1/2 bg-[radial-gradient(70%_60%_at_60%_35%,oklch(0.62_0.13_268_/_0.16),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1360px] px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24">
        {/* ── 顶部一行细信息 ── */}
        <Reveal
          className="flex items-center justify-between gap-4 border-b border-border/60 pb-3"
          style={{ "--reveal-delay": "0ms" } as React.CSSProperties}
        >
          <span className="eyebrow">{profile.latin}</span>
          <span className="eyebrow hidden sm:block">
            {projects.length} 件作品 · {profile.since} 至今
          </span>
          <span className="eyebrow">{profile.location}</span>
        </Reveal>

        {/* ── 主句 + 视觉锚点 ── */}
        <div className="mt-12 grid grid-cols-12 items-start gap-x-6 gap-y-12 sm:mt-16">
          <Reveal
            className="col-span-12 flex flex-col lg:col-span-7"
            style={{ "--reveal-delay": "60ms" } as React.CSSProperties}
          >
            <h1 className="display text-[clamp(2.15rem,5.4vw,4.75rem)]">
              把 AI 装进
              <br />
              <span className="emph">真能用的</span>
              工具里。
            </h1>

            <p className="prose-note mt-7 max-w-[46ch] text-[1.0625rem]">
              {profile.intro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <a
                href="#work"
                className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-foreground/85"
              >
                看看做了什么
                <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-[13px] font-medium transition-colors duration-200 hover:border-foreground/25 hover:bg-accent"
              >
                github.com/qdriven
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </Reveal>

          {/* ── 视觉锚点：终端 + 封面条 ── */}
          <div className="col-span-12 flex flex-col gap-3 lg:col-span-5">
            <Reveal
              style={{ "--reveal-delay": "140ms" } as React.CSSProperties}
            >
              <figure className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_2px_6px_rgba(0,0,0,0.04),0_24px_56px_-28px_rgba(0,0,0,0.32)]">
                <figcaption className="flex items-center gap-2 border-b border-border/70 bg-muted/40 px-4 py-2.5">
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="ml-2 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                    ~/innate — zsh
                  </span>
                </figcaption>

                <div className="divide-y divide-border/50 font-mono text-[11px] leading-[1.75] sm:text-[12px]">
                  {SHELL_BLOCKS.map((block, bi) => (
                    <div key={bi} className="px-4 py-3 sm:px-5">
                      {block.lines.map((line, li) => (
                        <div
                          key={li}
                          className="flex gap-2.5 overflow-hidden whitespace-nowrap"
                        >
                          {line.kind === "cmd" ? (
                            <span className="shrink-0 text-muted-foreground select-none">
                              $
                            </span>
                          ) : (
                            <span className="shrink-0 w-0" aria-hidden="true" />
                          )}
                          <span
                            className={
                              line.kind === "cmd"
                                ? "truncate text-foreground"
                                : line.kind === "ok"
                                  ? "truncate text-[var(--signal)]"
                                  : "truncate text-muted-foreground"
                            }
                          >
                            {line.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2.5 border-t border-border/70 px-4 py-3 font-mono text-[11px] sm:px-5">
                  <span className="shrink-0 text-muted-foreground select-none">
                    $
                  </span>
                  <span className="inline-block h-[1.05em] w-[7px] translate-y-[2px] bg-foreground/70" />
                </div>
              </figure>
            </Reveal>

            {/* 三张小封面 —— 作品区那套生成式插图，先在这里露个面 */}
            <Reveal
              delay={210}
              className="grid grid-cols-3 gap-2.5"
            >
              {HERO_COVERS.map((cover) => (
                <a
                  key={cover.id}
                  href="#work"
                  className="group block overflow-hidden rounded-lg border border-border/70 bg-card transition-colors duration-200 hover:border-foreground/25"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <CoverArt
                      motif={
                        projects.find((p) => p.id === cover.id)?.motif ?? "grid"
                      }
                      seed={cover.id}
                      slice
                      className="absolute inset-0 size-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="flex items-center justify-between px-2.5 py-1.5 font-mono text-[9.5px] tracking-[0.06em] text-muted-foreground uppercase">
                    {cover.label}
                    <ArrowDownRight className="size-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  </span>
                </a>
              ))}
            </Reveal>
          </div>
        </div>

        {/* ── 底部一行事实 ── */}
        <Reveal
          as="dl"
          className="mt-16 grid grid-cols-2 gap-y-6 border-t border-border/60 pt-6 sm:mt-20 md:grid-cols-4"
          style={{ "--reveal-delay": "240ms" } as React.CSSProperties}
        >
          {[
            { k: "在做的方向", v: "Agent 工具链" },
            { k: "常用语言", v: "Go / TypeScript / Python" },
            { k: "工作方式", v: "独立推进 · 长期维护" },
            { k: "合作方式", v: "开源项目 / 技术咨询" },
          ].map((item) => (
            <div key={item.k}>
              <dt className="eyebrow">{item.k}</dt>
              <dd className="mt-2 text-[15px] tracking-tight">{item.v}</dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
