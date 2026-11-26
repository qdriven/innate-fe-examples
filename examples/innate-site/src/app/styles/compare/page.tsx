import type { Metadata } from "next";

import { DocFrame } from "@/components/doc-frame";

export const metadata: Metadata = {
  title: "A/B 对照",
  description:
    "默认版 / Eden 变体 / Soft Brutalism 三个版本并排对照：同一份内容、三种骨架。",
};

/**
 * A/B 对照页（docs/styles/compare.html 的站内路由）。
 *
 * 这一页里的三个「单独打开」链接原本写死到本机预览端口
 * http://127.0.0.1:4179/，已改成相对路径 —— 站内路由下它们指向
 * /default/、/eden/、/brutal/，部署到子路径时同样成立。
 */
export default function ComparePage() {
  return (
    <DocFrame
      eyebrow="Docs / 对照"
      title="A/B 对照"
      note="原文 docs/styles/compare.html：默认版 / Eden 变体 / Soft Brutalism 三个版本并排，附三张整页截图与逐条差异说明。"
      src="../../docs/styles/compare.html"
    />
  );
}
