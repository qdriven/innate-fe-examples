import type { ReactNode } from "react";

/**
 * Soft Brutalism 变体路由的独立布局。
 *
 * 只多装两个字重：
 *   - Archivo 500–900（拉丁大标语）
 *   - Noto Sans SC 400/700/900（中文大标语）
 * 都是 Google Fonts 的 unicode-range 分片，浏览器只下实际用到的那几片。
 * 默认版与 Eden 版不碰这两个字体。
 */
export default function BrutalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/*
        App Router 里 layout 渲染的 <link rel="stylesheet"> 会被 React 19
        自动提升进 <head>。@next/next/no-page-custom-font 是 Pages Router
        时代的规则，不适用，这里显式关掉。
      */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Archivo:wght@500..900&family=Noto+Sans+SC:wght@400;700;900&display=swap"
      />
      {children}
    </>
  );
}
