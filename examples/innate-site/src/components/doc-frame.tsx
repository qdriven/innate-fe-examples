import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

/**
 * 资料页外壳。
 *
 * docs/ 下那几份页面（设计风格图鉴 / 字体图鉴 / A/B 对照 / 好价雷达 /
 * 雷达素材库）是手写的自包含单文件 HTML，自带样式与脚本。站内路由用
 * iframe 内嵌它们（见 scripts/sync-docs.mjs：docs/ → public/docs/），
 * 这层外壳只做三件事：
 *
 *   1. 给一条回站内的路（图鉴首页）
 *   2. 说清这一页是什么、原文在哪
 *   3. 把剩余高度让给 iframe，让它自己滚
 *
 * src 一律用相对路径：站点部署在 /plugins/innate-site/ 子路径下时，
 * 相对路径同样能解析到 public/docs/ 里的同名文件。
 */
export function DocFrame({
  eyebrow,
  title,
  note,
  src,
}: {
  eyebrow: string;
  title: string;
  /** 页面说明：这一页是什么、跟站内的什么对应。 */
  note: string;
  /** 被内嵌页面的相对地址，例如 ../../docs/styles/design-styles.html */
  src: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border/80 px-3 text-[13px] transition-colors duration-200 hover:border-foreground/25 hover:bg-accent/60"
          >
            <ArrowLeft className="size-3.5" />
            图鉴
          </Link>
          <span className="h-3 w-px bg-border" aria-hidden="true" />
          <span className="eyebrow">{eyebrow}</span>
          <span className="text-[13px] font-medium tracking-tight">{title}</span>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border/80 px-3 text-[12.5px] text-muted-foreground transition-colors duration-200 hover:border-foreground/25 hover:text-foreground"
          >
            <ExternalLink className="size-3.5" />
            单独打开
          </a>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        <iframe
          src={src}
          title={title}
          className="min-h-[70vh] w-full flex-1 border-0 bg-background"
          loading="lazy"
        />
      </div>

      <footer className="border-t border-border/60">
        <p className="mx-auto max-w-[1360px] px-5 py-5 text-[12.5px] leading-[1.6] text-muted-foreground sm:px-8">
          {note}
        </p>
      </footer>
    </div>
  );
}
