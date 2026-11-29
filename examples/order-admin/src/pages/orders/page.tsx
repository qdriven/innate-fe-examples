import { useState } from "react"
import { RefreshCwIcon } from "lucide-react"
import { toast } from "sonner"
import PageContainer from "@innate/admin-composites/page-container"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Skeleton,
  Spinner,
} from "@innate/ui"
import { CancelOrderDialog } from "../../components/orders/cancel-order-dialog"
import { BulkCancelOrdersDialog } from "../../components/orders/bulk-cancel-orders-dialog"
import { OrderPeekSheet } from "../../components/orders/order-peek-sheet"
import { OrdersTable } from "../../components/orders/orders-table"
import {
  bulkCancelOrders,
  listOrders,
  transitionOrderStatus,
} from "../../lib/orders/service"
import type { Order } from "../../lib/orders/types"
import { AsyncTimeoutError, useAsync } from "../../lib/use-async"

/** 加载超过该时长仍未返回 → 骨架屏保留，并追加「加载较慢」提示。 */
export const ORDERS_LOAD_SLOW_MS = 1000
/** 加载超过该时长仍未返回 → 判定超时，转错误态（给重试入口）。 */
export const ORDERS_LOAD_TIMEOUT_MS = 10000

function OrdersTableSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-9 w-full max-w-72" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-5 w-40" />
    </div>
  )
}

/**
 * 加载偏慢时的提示：骨架屏继续占位（结构不跳动），另给一句「仍在加载」。
 * 只放文案不放计时器——动画的 Spinner 已经承担了「没卡死」的信号。
 */
function SlowLoadingNotice() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm"
    >
      <Spinner aria-hidden="true" />
      <span>
        加载较慢（已超过 {ORDERS_LOAD_SLOW_MS / 1000} 秒），仍在继续加载，请稍候。
      </span>
    </div>
  )
}

export function OrdersPage() {
  const { data, loading, error, slow, reload } = useAsync(() => listOrders(), [], {
    slowAfterMs: ORDERS_LOAD_SLOW_MS,
    timeoutMs: ORDERS_LOAD_TIMEOUT_MS,
  })
  const [cancelling, setCancelling] = useState<Order | null>(null)
  const [bulkTargets, setBulkTargets] = useState<readonly Order[] | null>(null)
  // 抽屉查看：持有目标订单与 Sheet 开关（同 CancelOrderDialog 的持有模式）
  const [peeking, setPeeking] = useState<Order | null>(null)
  const [peekOpen, setPeekOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const handlePeek = (order: Order) => {
    setPeeking(order)
    setPeekOpen(true)
  }

  const handleCancel = async () => {
    if (!cancelling) return
    setBusy(true)
    try {
      await transitionOrderStatus(cancelling.id, "cancelled")
      toast.success(`订单 ${cancelling.id} 已取消`)
      setCancelling(null)
      reload()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "取消失败")
    } finally {
      setBusy(false)
    }
  }

  const handleBulkCancel = async () => {
    if (!bulkTargets) return
    setBusy(true)
    try {
      const result = await bulkCancelOrders(
        bulkTargets.map((order) => order.id)
      )
      if (result.skipped.length > 0) {
        toast.warning(
          `已取消 ${result.cancelled.length} 笔，${result.skipped.length} 笔被跳过：${result.skipped
            .map((skip) => `${skip.id}（${skip.reason}）`)
            .join("、")}`
        )
      } else {
        toast.success(`已取消 ${result.cancelled.length} 笔订单`)
      }
      setBulkTargets(null)
      reload()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "批量取消失败")
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageContainer
      pageTitle="订单管理"
      pageDescription="黄金样例：列表、筛选、状态流转。"
    >
      {loading ? (
        <div className="space-y-3">
          {slow ? <SlowLoadingNotice /> : null}
          <OrdersTableSkeleton />
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>
            {error instanceof AsyncTimeoutError ? "订单加载超时" : "订单加载失败"}
          </AlertTitle>
          <AlertDescription>
            {error instanceof AsyncTimeoutError
              ? `等待超过 ${ORDERS_LOAD_TIMEOUT_MS / 1000} 秒仍未返回，请重试。`
              : error.message}
          </AlertDescription>
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCwIcon data-icon />
              重试
            </Button>
          </div>
        </Alert>
      ) : (
        <OrdersTable
          orders={data ?? []}
          onCancel={setCancelling}
          onBulkCancel={setBulkTargets}
          onPeek={handlePeek}
        />
      )}
      <OrderPeekSheet
        order={peeking}
        open={peekOpen}
        onOpenChange={(open) => {
          setPeekOpen(open)
          // 关闭后清空订单，避免退出动画期间内容闪走
          if (!open) setPeeking(null)
        }}
      />
      <CancelOrderDialog
        order={cancelling}
        busy={busy}
        onClose={() => setCancelling(null)}
        onConfirm={() => void handleCancel()}
      />
      <BulkCancelOrdersDialog
        orders={bulkTargets}
        busy={busy}
        onClose={() => setBulkTargets(null)}
        onConfirm={() => void handleBulkCancel()}
      />
    </PageContainer>
  )
}
