import Link from "next/link";

import { About } from "@/components/about";
import { Capability } from "@/components/capability";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { SiteHeader } from "@/components/site-header";
import { WorkGallery } from "@/components/work-gallery";

/**
 * Eden 变体 —— 和默认版逐行对照用的 A/B 页面。
 *
 * 与默认版的差别只有三处（都在 .v-eden 里定义）：
 *   1. 大标题换成衬线（思源宋体）
 *   2. 首屏线网格换成点阵网格
 *   3. 标题里的「重点词」换成得意黑做重音
 * 版式、配色、动效、内容全部沿用，所以差异是可归因的。
 */
export default function EdenVariant() {
  return (
    <div className="v-eden">
      <SiteHeader />

      {/* A/B 提示条：只在变体页出现，默认版没有 */}
      <div className="relative z-40 border-b border-border/60 bg-ink text-paper">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-2 sm:px-8">
          <p className="font-mono text-[11px] tracking-[0.08em]">
            A/B 变体 · EDEN
            <span className="hidden sm:inline">
              {" "}
              · 衬线标题 + 点阵网格 + 重点词
            </span>
          </p>
          <span className="flex shrink-0 items-center gap-4">
            <Link
              href="/default/"
              className="font-mono text-[11px] tracking-[0.08em] underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              ← 回到默认版
            </Link>
            <Link
              href="/"
              className="font-mono text-[11px] tracking-[0.08em] underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              风格图鉴
            </Link>
          </span>
        </div>
      </div>

      <main className="flex-1">
        <Hero />
        <WorkGallery />
        <About />
        <Capability />
        <Contact />
      </main>
    </div>
  );
}
