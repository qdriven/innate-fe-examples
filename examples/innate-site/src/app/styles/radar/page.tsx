import type { Metadata } from "next";

import { DocFrame } from "@/components/doc-frame";

export const metadata: Metadata = {
  title: "设计情报雷达",
  description:
    "把「看画廊找参考」代码化：采集画廊条目、下载截图、汇成可离线浏览的 contact sheet。",
};

/**
 * 设计情报雷达（docs/styles/radar/index.html 的站内路由）。
 *
 * 产物由 `pnpm radar` 重新生成，生成后跑一次 `pnpm sync:docs` 同步过来。
 */
export default function DesignRadarPage() {
  return (
    <DocFrame
      eyebrow="Docs / 雷达"
      title="设计情报雷达"
      note="原文 docs/styles/radar/index.html：按来源与风格标签可筛的参考图 contact sheet。跑 `pnpm radar` 重新采集，跑 `pnpm sync:docs` 同步到站内。"
      src="../../docs/styles/radar/index.html"
    />
  );
}
