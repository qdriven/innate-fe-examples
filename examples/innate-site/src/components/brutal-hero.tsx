import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { profile } from "@/lib/content";
import { realSession, realShots } from "@/lib/terminal";

/**
 * Soft Brutalism 版首屏。
 *
 * 和默认版 / Eden 版不同，这一版的首屏是**为粗野骨架单独写的**：
 *   - 大标语：Archivo 900 + 思源黑体 900，压满整行
 *   - 真实终端：本机跑出来的 spark / gh 输出，逐字照抄
 *   - 真实截图：这三个工具自己的界面，不是生成的装饰图
 *   - 生成式装饰：下面那排 CoverArt，和作品区同一套算法
 */
export function BrutalHero() {
  return (
    <section id="top" className="relative overflow-hidden border-b-2 border-ink">
      <div
        aria-hidden="true"
        className="grid-paper pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto max-w-[1360px] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20">
        {/* ── 顶部信息条：粗野版是一整块，而不是一行细字 ── */}
        <Reveal className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 border-ink pb-4">
          <span className="eyebrow">{profile.latin}</span>
          <span className="eyebrow">{profile.location}</span>
          <span className="eyebrow">{profile.since} — 至今</span>
        </Reveal>

        {/* ── 大标语：压满整行 ── */}
        <Reveal
          as="h1"
          className="display mt-10 text-[clamp(2.4rem,6.2vw,5.4rem)]"
          style={{ "--reveal-delay": "60ms" } as React.CSSProperties}
        >
          把 AI 装进
          <br />
          真能用的工具里。
        </Reveal>

        {/* ── 说明 + CTA ── */}
        <Reveal
          className="mt-10 grid grid-cols-12 items-start gap-x-6 gap-y-8"
          style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
        >
          <div className="col-span-12 lg:col-span-5">
            <p className="prose-note max-w-[46ch] text-[1.0625rem]">
              {profile.intro}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="group inline-flex h-12 items-center gap-2.5 rounded-xl border-2 border-ink bg-ink px-6 text-[14px] font-semibold text-paper shadow-[4px_4px_0_var(--ink)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] active:translate-x-1 active:translate-y-1 active:shadow-[1px_1px_0_var(--ink)]"
              >
                看看做了什么
                <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex h-12 items-center gap-2 rounded-xl border-2 border-ink bg-card px-6 text-[14px] font-semibold shadow-[4px_4px_0_var(--ink)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] active:translate-x-1 active:translate-y-1 active:shadow-[1px_1px_0_var(--ink)]"
              >
                github.com/qdriven
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* ── 真实终端：黑框硬投影 ── */}
          <div className="col-span-12 lg:col-span-7">
            <figure className="overflow-hidden rounded-xl border-2 border-ink bg-ink shadow-[7px_7px_0_var(--ink)]">
              <figcaption className="flex items-center justify-between gap-3 border-b-2 border-paper/20 px-4 py-2.5">
                <span className="font-mono text-[10.5px] tracking-[0.12em] text-paper/70 uppercase">
                  ~/innate — zsh
                </span>
                <span className="font-mono text-[10.5px] text-paper/45">
                  真实输出 · 2026-11-17
                </span>
              </figcaption>
              <div className="grid gap-0 px-4 py-4 font-mono text-[11.5px] leading-[1.75] text-paper/90 sm:text-[12.5px]">
                {realSession.map((line, i) =>
                  line.kind === "gap" ? (
                    <div key={i} className="h-2" />
                  ) : line.kind === "cmd" ? (
                    <div key={i} className="flex gap-2.5 overflow-hidden">
                      <span className="shrink-0 text-paper/40 select-none">$</span>
                      <span className="truncate text-paper">{line.text}</span>
                    </div>
                  ) : (
                    <div key={i} className="overflow-hidden whitespace-pre">
                      <span className="text-paper/55">{line.text}</span>
                    </div>
                  ),
                )}
                <div className="flex gap-2.5">
                  <span className="shrink-0 text-paper/40 select-none">$</span>
                  <span className="inline-block h-[1.05em] w-[7px] translate-y-[2px] bg-paper/70" />
                </div>
              </div>
            </figure>

            {/* ── 真实产品截图 ── */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {realShots.map((shot) => (
                <a
                  key={shot.src}
                  href={shot.src}
                  target="_blank"
                  rel="noreferrer"
                  className="group overflow-hidden rounded-lg border-2 border-ink bg-card shadow-[4px_4px_0_var(--ink)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--ink)]"
                >
                  <span className="block aspect-[16/10] overflow-hidden border-b-2 border-ink">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.src}
                      alt={`${shot.label} — ${shot.note}`}
                      className="size-full object-cover object-top-left transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="flex items-baseline justify-between gap-2 px-2.5 py-2">
                    <span className="font-mono text-[10.5px] font-semibold tracking-tight">
                      {shot.label}
                    </span>
                    <span className="font-mono text-[9.5px] text-muted-foreground">
                      {shot.note}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
