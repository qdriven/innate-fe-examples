import type { Metadata } from "next";

import { DocFrame } from "@/components/doc-frame";

export const metadata: Metadata = {
  title: "字体图鉴",
  description:
    "16 款字体的实拍样张与 2026 年十条设计趋势，从零字重、衬线到等宽与手写体。",
};

/**
 * 字体图鉴（docs/styles/type-atlas.html 的站内路由）。
 */
export default function TypeAtlasPage() {
  return (
    <DocFrame
      eyebrow="Docs / 字体"
      title="字体图鉴"
      note="原文 docs/styles/type-atlas.html：16 款字体的实拍样张与 2026 十条趋势。需要展示字体的风格页只在对应路由上按需加载 Google Fonts。"
      src="../../docs/styles/type-atlas.html"
    />
  );
}
