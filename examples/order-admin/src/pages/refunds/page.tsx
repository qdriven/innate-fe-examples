import { useState } from "react"
import { RefreshCwIcon } from "lucide-react"
import { toast } from "sonner"
import PageContainer from "@innate/admin-composites/page-container"
import { SceneIntro } from "@innate/scene-catalog/scene-blocks"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Skeleton,
} from "@innate/ui"
import { BulkUrgeRefundsDialog } from "../../components/refunds/bulk-urge-refunds-dialog"
import { RefundsTable } from "../../components/refunds/refunds-table"
import { listRefunds, urgeRefunds } from "../../lib/orders/service"
import type { RefundOrder } from "../../lib/orders/refunds"
import { useAsync } from "../../lib/use-async"

function RefundsTableSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-full max-w-72" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-5 w-40" />
    </div>
  )
}

const EMPTY_REFUNDS: readonly RefundOrder[] = []

/**
 * 退款单列表页（/order-admin/refunds）：
 * SceneIntro → 筛选栏 + 表格 + 分页（筛选与分页在 RefundsTable 内部）→
 * 批量催办二次确认。
 *
 * 催办只记催办痕迹，不改退款单状态；部分失败用 toast.warning 列出被跳过的 id 与原因。
 */
export function RefundsPage() {
  const { data, loading, error, reload } = useAsync(() => listRefunds(), [])
  const [urgeTargets, setUrgeTargets] = useState<readonly RefundOrder[] | null>(
    null
  )
  const [busy, setBusy] = useState(false)

  const refunds = data ?? EMPTY_REFUNDS

  const handleUrge = async () => {
    if (!urgeTargets) return
    setBusy(true)
    try {
      const result = await urgeRefunds(urgeTargets.map((refund) => refund.id))
      if (result.skipped.length > 0) {
        toast.warning(
          `已催办 ${result.urged.length} 笔，${result.skipped.length} 笔被跳过：${result.skipped
            .map((skip) => `${skip.id}（${skip.reason}）`)
            .join("、")}`
        )
      } else {
        toast.success(`已催办 ${result.urged.length} 笔退款单`)
      }
      setUrgeTargets(null)
      reload()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "批量催办失败")
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageContainer
      pageTitle="退款单"
      pageDescription="按状态筛选退款单，对待处理退款单批量催办。"
    >
      <div className="flex flex-col gap-[var(--spacing-section)]">
        <SceneIntro
          title="退款与催办"
          description="退款单与订单正交：申请退款不改订单状态，催办只记录催办痕迹。"
          chips={["退款单", "状态筛选", "批量催办", "二次确认"]}
        />
        {loading ? (
          <RefundsTableSkeleton />
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>退款单加载失败</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={reload}>
                <RefreshCwIcon data-icon />
                重试
              </Button>
            </div>
          </Alert>
        ) : (
          <RefundsTable refunds={refunds} onBulkUrge={setUrgeTargets} />
        )}
      </div>
      <BulkUrgeRefundsDialog
        refunds={urgeTargets}
        busy={busy}
        onClose={() => setUrgeTargets(null)}
        onConfirm={() => void handleUrge()}
      />
    </PageContainer>
  )
}
