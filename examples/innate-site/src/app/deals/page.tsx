import type { Metadata } from "next";

import { DocFrame } from "@/components/doc-frame";

export const metadata: Metadata = {
  title: "好价情报雷达",
  description:
    "把「刷 App 找优惠」代码化：聚合降价信息，逐条做价格解析、时效判断、基线对比与风险标记。",
};

/**
 * 好价情报雷达（docs/deals/index.html 的站内路由）。
 *
 * 产物由 `pnpm deals-radar` 重新生成，生成后跑一次 `pnpm sync:docs` 同步过来。
 */
export default function DealsPage() {
  return (
    <DocFrame
      eyebrow="Docs / 好价"
      title="好价情报雷达"
      note="原文 docs/deals/index.html：逐条验证过的降价清单（价格解析 / 时效 / 基线对比 / 平台信任档位 / 风险标记）。跑 `pnpm deals-radar` 重新采集，跑 `pnpm sync:docs` 同步到站内。"
      src="../docs/deals/index.html"
    />
  );
}
