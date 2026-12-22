import { Reveal } from "@/components/reveal";
import { capabilities, experience } from "@/lib/content";

/**
 * 能力与经历放在同一块反相区块里。
 * 反相是全站唯一一次大面积换底色，用来切分节奏。
 */
export function Capability() {
  return (
    <section
      id="capability"
      className="relative scroll-mt-20 overflow-hidden bg-[var(--canvas-invert)] text-[var(--canvas-invert-foreground)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklch, var(--canvas-invert-foreground) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, var(--canvas-invert-foreground) 6%, transparent) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      {/* 纸纹：深色面上加一点颗粒，避免大面积纯色显得平 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <span className="eyebrow text-[color-mix(in_oklch,var(--canvas-invert-foreground)_58%,transparent)]">
              Capability / 能力
            </span>
            <h2 className="display mt-3 text-[clamp(1.65rem,3.2vw,2.6rem)]">
              四块长期在练的<span className="emph">手艺</span>
            </h2>
          </div>
          <p className="max-w-[46ch] text-[14px] leading-[1.6] text-[color-mix(in_oklch,var(--canvas-invert-foreground)_62%,transparent)]">
            真正花时间的地方不多，但每一块都能独立接活，也能拼在一起。
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[color-mix(in_oklch,var(--canvas-invert-foreground)_18%,transparent)] bg-[color-mix(in_oklch,var(--canvas-invert-foreground)_14%,transparent)] sm:grid-cols-2">
          {capabilities.map((item, i) => (
            <Reveal
              key={item.index}
              className="group relative bg-[var(--canvas-invert)] p-6 transition-colors duration-300 hover:bg-[color-mix(in_oklch,var(--canvas-invert-foreground)_4%,var(--canvas-invert))] sm:p-8"
              delay={i * 70}
            >
              <div data-cap className="flex h-full flex-col">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono text-[11px] text-[var(--signal)]">
                  {item.index}
                </span>
                <span className="eyebrow text-[color-mix(in_oklch,var(--canvas-invert-foreground)_45%,transparent)]">
                  {item.output}
                </span>
              </div>
              <h3 className="mt-8 text-[clamp(1.3rem,2.1vw,1.75rem)] leading-[1.1] font-medium tracking-[-0.035em]">
                {item.title}
              </h3>
              <p className="mt-3.5 max-w-[42ch] text-[14px] leading-[1.62] text-[color-mix(in_oklch,var(--canvas-invert-foreground)_70%,transparent)]">
                {item.body}
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-2">
                {item.methods.map((method) => (
                  <li
                    key={method}
                    className="rounded-full border border-[color-mix(in_oklch,var(--canvas-invert-foreground)_20%,transparent)] px-2.5 py-1 font-mono text-[10.5px] leading-none text-[color-mix(in_oklch,var(--canvas-invert-foreground)_72%,transparent)]"
                  >
                    {method}
                  </li>
                ))}
              </ul>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ── 经历 ── */}
        <div id="experience" className="mt-20 scroll-mt-24">
          <Reveal className="flex items-end justify-between gap-6 border-b border-[color-mix(in_oklch,var(--canvas-invert-foreground)_16%,transparent)] pb-5">
            <div>
              <span className="eyebrow text-[color-mix(in_oklch,var(--canvas-invert-foreground)_58%,transparent)]">
                Experience / 经历
              </span>
              <h2 className="display mt-3 text-[clamp(1.35rem,2.4vw,2rem)]">
                一路走过来的几段
              </h2>
            </div>
          </Reveal>

          <ol className="mt-2">
            {experience.map((stage, i) => (
              <Reveal
                as="li"
                key={stage.period}
                className="group grid grid-cols-12 gap-x-6 gap-y-2 border-b border-[color-mix(in_oklch,var(--canvas-invert-foreground)_12%,transparent)] py-7 transition-colors duration-300 hover:bg-[color-mix(in_oklch,var(--canvas-invert-foreground)_3%,transparent)]"
                delay={i * 60}
              >
                <span className="col-span-12 font-mono text-[11px] tracking-[0.08em] text-[color-mix(in_oklch,var(--canvas-invert-foreground)_50%,transparent)] sm:col-span-3">
                  {stage.period}
                </span>
                <div className="col-span-12 sm:col-span-9">
                  <h3 className="text-[19px] leading-[1.2] font-medium tracking-[-0.03em] sm:text-[21px]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 max-w-[62ch] text-[14px] leading-[1.62] text-[color-mix(in_oklch,var(--canvas-invert-foreground)_62%,transparent)]">
                    {stage.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
