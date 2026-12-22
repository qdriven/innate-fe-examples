import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { About } from "@/components/about";
import { Capability } from "@/components/capability";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { SiteHeader } from "@/components/site-header";
import { WorkGallery } from "@/components/work-gallery";
import {
  designStyles,
  findDesignStyle,
  neighborStyles,
  styleVars,
} from "@/lib/design-styles";

/**
 * 风格实验 —— 23 款修饰层各占一个路由，内容与默认版首页完全一致。
 *
 * 与 /eden 的思路相同：骨架与文案不动，差异收在
 *   1. 该款注册在 design-styles.ts 里的 token（inline CSS vars）
 *   2. style-themes.css 里 .st-<slug> 的签名手法块
 * 所以任何一款与默认版的差异都是可归因、可拆装的。
 */

export function generateStaticParams() {
  return designStyles.map((style) => ({ slug: style.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const style = findDesignStyle(slug);
  if (!style) return { title: "没有这款风格" };
  return {
    title: `${style.num} · ${style.name} ${style.en}`,
    description: `${style.tagline} —— 同一份首页内容，换了一层修饰。`,
  };
}

export default async function StyleVariantPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const style = findDesignStyle(slug);
  if (!style) notFound();

  const { prev, next } = neighborStyles(style);

  return (
    <div
      className={`st-page st-${style.slug}`}
      style={styleVars(style)}
      data-style={style.slug}
    >
      {/*
        该款需要的展示字体只在这一条路由上加载。
        App Router 里 React 19 会把 <link rel="stylesheet"> 提升进 <head>
        （/eden 的思源宋体同款做法，产物里已验证）。
      */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      {style.fonts.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}

      <SiteHeader showThemeToggle={false} />

      {/* 风格条：这一页是实验场，标明当前款与相邻款，随时跳回图鉴 */}
      <div className="relative z-40 border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
          <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground">
            风格实验 {style.num}/{designStyles.length} ·{" "}
            <span className="text-foreground">
              {style.name} {style.en}
            </span>
            <span className="hidden sm:inline"> · {style.tagline}</span>
          </p>
          <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] tracking-[0.08em]">
            <Link
              href={`/styles/${prev.slug}/`}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              ← {prev.num}
            </Link>
            <Link
              href="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              图鉴
            </Link>
            <Link
              href={`/styles/${next.slug}/`}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {next.num} →
            </Link>
          </div>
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
