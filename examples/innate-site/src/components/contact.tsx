import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { profile } from "@/lib/content";

/** 站上不公开邮箱，联系入口都走 GitHub。 */
const CHANNELS = [
  {
    label: "GitHub 个人",
    value: "github.com/qdriven",
    href: profile.github,
    note: "提 issue、发消息、看代码",
  },
  {
    label: "GitHub 组织",
    value: "github.com/variableway",
    href: profile.githubOrg,
    note: "团队与产品线的公开仓库",
  },
];

export function Contact() {
  return (
    <footer id="contact" className="scroll-mt-20">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
        {/* ── 收尾主句 ── */}
        <Reveal className="border-b border-border/60 pb-12">
          <span className="eyebrow">Contact / 联系</span>
          <h2 className="display mt-4 max-w-[18ch] text-[clamp(2rem,5vw,4rem)]">
            有具体的事，聊<span className="emph">具体的</span>。
          </h2>
          <p className="prose-note mt-6 max-w-[52ch] text-[15px]">
            不太接泛泛的「帮忙看看」——但如果你手上有一个卡住的流程、一套想复用的做法，或者一个想一起做完的工具，把背景说清楚再开始通常更快。站内不留邮箱，GitHub 上直接找得到我。
          </p>
        </Reveal>

        {/* ── 联系方式 ── */}
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border/80 bg-border/80 sm:grid-cols-2">
          {CHANNELS.map((channel, i) => (
            <Reveal key={channel.label} delay={i * 70}>
              <a
                href={channel.href}
                target="_blank"
                rel="noreferrer"
                data-card
                className="group flex h-full flex-col justify-between gap-8 bg-card p-6 transition-colors duration-300 hover:bg-accent/50"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">{channel.label}</span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
                <div>
                  <p className="text-[15px] tracking-tight break-all">
                    {channel.value}
                  </p>
                  <p className="mt-2 text-[12.5px] leading-[1.5] text-muted-foreground">
                    {channel.note}
                  </p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        {/* ── 页脚 ── */}
        <div className="mt-12 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground">
            © {new Date().getFullYear()} {profile.name.toUpperCase()} ·{" "}
            {profile.latin}
          </p>
          <p className="max-w-[46ch] text-[12.5px] leading-[1.5] text-muted-foreground">
            站内插图是按项目生成的确定性图形，不是模板素材。技术栈 Next.js + Tailwind + shadcn/ui。
          </p>
        </div>
      </div>
    </footer>
  );
}
