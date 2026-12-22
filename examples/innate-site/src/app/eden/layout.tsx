import type { ReactNode } from "react";

/**
 * Eden 变体路由的独立布局。
 *
 * 只多装一个思源宋体的样式表（Google Fonts 按 unicode-range 分片，
 * 浏览器只会下载 H1 那几个字所在的片）。默认版不碰这个字体。
 */
export default function EdenLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/*
        App Router 里 layout 渲染的 <link rel="stylesheet"> 会被 React 19
        自动提升进 <head>（产物里已验证同时生成了 preload 和 stylesheet 两条），
        所以只在这一条路由上生效。@next/next/no-page-custom-font 是
        Pages Router 时代的规则，不适用，这里显式关掉。
      */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400&display=swap"
      />
      {children}
    </>
  );
}
