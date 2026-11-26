import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { nowPlaying, profile } from "@/lib/content";

const FACTS = [
  { k: "关注方向", v: "Agent 工具链 · 开发者体验" },
  { k: "常驻地点", v: "中国 · 远程协作" },
  { k: "工作语言", v: "中文 / English" },
  { k: "写代码", v: "自 2016 年起" },
];

export function About() {
  return (
    <section id="about" className="scroll-mt-20 border-b border-border/60">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-5">
            <span className="eyebrow">About / 简介</span>
            <h2 className="display mt-4 text-[clamp(1.65rem,3.2vw,2.6rem)]">
              大多从自己的<span className="emph">麻烦</span>开始
            </h2>
            <div className="prose-note mt-6 max-w-[46ch] space-y-4 text-[15px]">
              <p>
                写第一个工具是因为脚本太长；写第一个网站是因为找不到一个顺手的记录方式。后来越写越偏同一个方向：把重复的活儿交给机器，把不确定的活儿留给人。
              </p>
              <p>
                现在手上的项目基本都跟 agent 有关，但不是把模型套进界面里就完事——是先把一件事拆成可执行、可验收的步骤，再让模型去跑其中确定的部分。
              </p>
            </div>
            <a
              href={profile.githubOrg}
              target="_blank"
              rel="noreferrer"
              className="group mt-7 inline-flex items-center gap-2 text-[14px] text-foreground"
            >
              <span className="link-underline">variableway 组织下的项目</span>
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </Reveal>

          <div className="col-span-12 flex flex-col gap-10 lg:col-span-6 lg:col-start-7">
            <Reveal delay={70}>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border/60 pt-6">
                {FACTS.map((fact) => (
                  <div key={fact.k}>
                    <dt className="eyebrow">{fact.k}</dt>
                    <dd className="mt-2 text-[15px] tracking-tight">{fact.v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={130}>
              <div
                data-panel
                className="rounded-xl border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.025)]"
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--signal)] opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-[var(--signal)]" />
                  </span>
                  <span className="eyebrow">{nowPlaying.label}</span>
                </div>
                <ol className="mt-4 grid gap-0">
                  {nowPlaying.items.map((item, i) => (
                    <li
                      key={item}
                      className="flex gap-4 border-t border-border/60 py-3.5 last:pb-0 first:border-t-0 first:pt-0"
                    >
                      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                        0{i + 1}
                      </span>
                      <span className="text-[14px] leading-[1.55] text-foreground/85">
                        {item}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
