import Link from "next/link";

import { About } from "@/components/about";
import { BrutalHero } from "@/components/brutal-hero";
import { Capability } from "@/components/capability";
import { Contact } from "@/components/contact";
import { SiteHeader } from "@/components/site-header";
import { WorkGallery } from "@/components/work-gallery";

/**
 * Soft Brutalism 变体 —— 第三档 A/B 页面。
 *
 * 与默认版 / Eden 版的差别：
 *   1. 骨架换成粗野：粗边框、硬投影、厚圆角、暴露的网格、大标语
 *   2. 首屏重写：真实终端输出 + 真实产品截图
 *   3. 装饰仍然是生成式的（作品封面那套 CoverArt 没动）
 */
export default function BrutalVariant() {
  return (
    <div className="v-brutal">
      <SiteHeader />

      {/* A/B 提示条 */}
      <div className="relative z-40 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
          <p className="font-mono text-[11px] tracking-[0.08em]">
            A/B 变体 · SOFT BRUTALISM
            <span className="hidden sm:inline">
              {" "}
              · 粗边框 + 硬投影 + 暴露网格 + 大标语
            </span>
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/eden"
              className="font-mono text-[11px] tracking-[0.08em] underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              /eden
            </Link>
            <Link
              href="/"
              className="font-mono text-[11px] tracking-[0.08em] underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              ← 默认版
            </Link>
          </div>
        </div>
      </div>

      <main className="flex-1">
        <BrutalHero />
        <WorkGallery />
        <About />
        <Capability />
        <Contact />
      </main>
    </div>
  );
}
