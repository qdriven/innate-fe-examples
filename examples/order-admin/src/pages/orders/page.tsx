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
} from "@innate/ui"
import { CancelOrderDialog } from "../../components/orders/cancel-order-dialog"
import { BulkCancelOrdersDialog } from "../../components/orders/bulk-cancel-orders-dialog"
import { BulkRefundOrdersDialog } from "../../components/orders/bulk-refund-orders-dialog"
import { ExportOrdersDialog } from "../../components/orders/export-orders-dialog"
import { OrderPeekSheet } from "../../components/orders/order-peek-sheet"
import { OrdersTable } from "../../components/orders/orders-table"
import { downloadTextFile } from "../../lib/download"
import {
  bulkCancelOrders,
  bulkRefundOrders,
  exportOrdersCsv,
  listOrders,
  transitionOrderStatus,
} from "../../lib/orders/service"
import type {
  Order,
  OrderExportScope,
  OrderExportTargets,
} from "../../lib/orders/types"
import { useAsync } from "../../lib/use-async"

function OrdersTableSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-9 w-full max-w-72" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-5 w-40" />
    </div>
  )
}

export function OrdersPage() {
  const { data, loading, error, reload } = useAsync(() => listOrders(), [])
  const [cancelling, setCancelling] = useState<Order | null>(null)
  const [bulkTargets, setBulkTargets] = useState<readonly Order[] | null>(null)
  // 批量退款：待生成退款单的订单集合
  const [refundTargets, setRefundTargets] = useState<readonly Order[] | null>(
    null
  )
  // 批量导出：目标集合（两个口径）+ 当前口径 + 导出中
  const [exportTargets, setExportTargets] =
    useState<OrderExportTargets | null>(null)
  const [exportScope, setExportScope] = useState<OrderExportScope>("selected")
  const [exporting, setExporting] = useState(false)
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

  const handleBulkExport = (targets: OrderExportTargets) => {
    // 批量入口进来的默认口径是「已选中」
    setExportScope("selected")
    setExportTargets(targets)
  }

  const handleBulkRefund = async () => {
    if (!refundTargets) return
    setBusy(true)
    try {
      const result = await bulkRefundOrders(
        refundTargets.map((order) => order.id)
      )
      if (result.skipped.length > 0) {
        toast.warning(
          `已生成 ${result.refunded.length} 笔退款单，${result.skipped.length} 笔被跳过：${result.skipped
            .map((skip) => `${skip.id}（${skip.reason}）`)
            .join("、")}`
        )
      } else {
        toast.success(`已生成 ${result.refunded.length} 笔退款单`)
      }
      setRefundTargets(null)
      // 退款不改订单行（订单状态不变），列表无需重载
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "批量退款失败")
    } finally {
      setBusy(false)
    }
  }

  const handleExport = async () => {
    if (!exportTargets) return
    const scoped =
      exportScope === "selected"
        ? exportTargets.selected
        : exportTargets.filtered
    setExporting(true)
    try {
      const result = await exportOrdersCsv(scoped.map((order) => order.id))
      // 前端 Blob 下载，不打后端
      downloadTextFile(result.filename, result.csv)
      if (result.skipped.length > 0) {
        toast.warning(
          `已导出 ${result.exported.length} 笔，${result.skipped.length} 笔被跳过：${result.skipped
            .map((skip) => `${skip.id}（${skip.reason}）`)
            .join("、")}`
        )
      } else {
        toast.success(`已导出 ${result.exported.length} 笔订单`)
      }
      setExportTargets(null)
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "导出失败")
    } finally {
      setExporting(false)
    }
  }

  return (
    <PageContainer
      pageTitle="订单管理"
      pageDescription="黄金样例：列表、筛选、状态流转。"
    >
      {loading ? (
        <OrdersTableSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>订单加载失败</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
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
          onBulkExport={handleBulkExport}
          onBulkRefund={setRefundTargets}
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
      <BulkRefundOrdersDialog
        orders={refundTargets}
        busy={busy}
        onClose={() => setRefundTargets(null)}
        onConfirm={() => void handleBulkRefund()}
      />
      <ExportOrdersDialog
        targets={exportTargets}
        scope={exportScope}
        onScopeChange={setExportScope}
        busy={exporting}
        onClose={() => setExportTargets(null)}
        onConfirm={() => void handleExport()}
      />
    </PageContainer>
  )
}
