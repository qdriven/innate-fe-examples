import type { Metadata } from "next";

import { DocFrame } from "@/components/doc-frame";

export const metadata: Metadata = {
  title: "设计风格图鉴",
  description:
    "31 款设计风格的实拍样张：近十年 13 款、1920s—今天 10 款、2026 新起来 8 款。站内 /styles/<slug>/ 每款风格的落地版都出自这份图鉴。",
};

/**
 * 设计风格图鉴（docs/styles/design-styles.html 的站内路由）。
 *
 * 原文是手写的自包含单文件 HTML，站内路由内嵌它。
 */
export default function StyleAtlasPage() {
  return (
    <DocFrame
      eyebrow="Docs / 设计风格"
      title="设计风格图鉴"
      note="原文 docs/styles/design-styles.html：31 款风格的实拍样张（含 16 款字体与实测数字）。站内 /styles/<slug>/ 每一页的修饰层都出自这份图鉴。"
      src="../../docs/styles/design-styles.html"
    />
  );
}
