import { useState } from "react"
import type { ReactNode } from "react"
import {
  ArrowLeftIcon,
  PencilIcon,
  RefreshCwIcon,
  Undo2Icon,
  XCircleIcon,
} from "lucide-react"
import { toast } from "sonner"
import PageContainer from "@innate/admin-composites/page-container"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyTitle,
  Separator,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@innate/ui"
import { CancelOrderDialog } from "../../../components/orders/cancel-order-dialog"
import { OrderDetailSections } from "../../../components/orders/order-detail-sections"
import { OrderStatusBadge } from "../../../components/orders/order-status-badge"
import { RefundOrderDialog } from "../../../components/orders/refund-order-dialog"
import {
  getOrder,
  getRefundForOrder,
  OrderNotFoundError,
  requestRefundForOrder,
  transitionOrderStatus,
} from "../../../lib/orders/service"
import { REFUND_STATUS_LABELS } from "../../../lib/orders/refunds"
import {
  isRefundableStatus,
  ORDER_ACTION_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS,
  orderTotal,
  type OrderStatus,
} from "../../../lib/orders/types"
import { useParams, useRouter } from "../../../lib/routing"
import { useAsync } from "../../../lib/use-async"

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}

function InfoField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs">{label}</p>
      {children}
    </div>
  )
}

export function OrderDetailPage() {
  const { orderId } = useParams()
  const router = useRouter()
  const {
    data: order,
    loading,
    error,
    reload,
  } = useAsync(() => getOrder(orderId), [orderId])
  // 该订单已有的退款单（详情页「申请退款」入口要显式展示已有退款单）
  const {
    data: refund,
    loading: refundLoading,
    reload: reloadRefund,
  } = useAsync(() => getRefundForOrder(orderId), [orderId])
  const [busy, setBusy] = useState(false)
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [refundOpen, setRefundOpen] = useState(false)

  const transition = async (next: OrderStatus) => {
    if (!order) return
    setBusy(true)
    try {
      await transitionOrderStatus(order.id, next)
      toast.success(`订单 ${order.id}：${ORDER_ACTION_LABELS[next]}`)
      reload()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "操作失败")
    } finally {
      setBusy(false)
    }
  }

  const requestRefund = async (reason: string) => {
    if (!order) return
    setBusy(true)
    try {
      const created = await requestRefundForOrder(order.id, reason)
      toast.success(`已生成退款单 ${created.id}`)
      setRefundOpen(false)
      // 退款单状态变了：订单与退款单都要重载（入口据此切成「已有退款单」）
      reload()
      reloadRefund()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "申请退款失败")
    } finally {
      setBusy(false)
    }
  }

  const nextStatuses = order ? ORDER_TRANSITIONS[order.status] : []
  const forwardActions = nextStatuses.filter((status) => status !== "cancelled")
  const cancellable = nextStatuses.includes("cancelled")
  // 可退判定复用 lib/orders/types.ts 的单一谓词（与列表行勾选、service 同一出口）
  const refundable = order ? isRefundableStatus(order.status) : false
  // 订单不存在与加载失败要分开呈现（empty 与 error 两态）
  const notFound = error instanceof OrderNotFoundError

  return (
    <PageContainer
      pageTitle={order ? `订单 ${order.id}` : "订单详情"}
      pageDescription={order?.customer}
      pageHeaderAction={
        order ? (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/orders/${order.id}/edit`)}
            >
              <PencilIcon data-icon />
              编辑
            </Button>
            <Button variant="ghost" onClick={() => router.push("/orders")}>
              <ArrowLeftIcon data-icon />
              返回列表
            </Button>
          </div>
        ) : null
      }
    >
      {loading ? (
        <DetailSkeleton />
      ) : error && !notFound ? (
        <Alert variant="destructive">
          <AlertTitle>订单加载失败</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCwIcon data-icon />
              重试
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/orders")}
            >
              返回列表
            </Button>
          </div>
        </Alert>
      ) : !order ? (
        <Empty className="h-48">
          <EmptyTitle>订单不存在</EmptyTitle>
          <EmptyDescription>订单 {orderId} 不存在或已被删除。</EmptyDescription>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => router.push("/orders")}
          >
            返回列表
          </Button>
        </Empty>
      ) : (
        <div className="space-y-4">
          <Card size="sm">
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <InfoField label="状态">
                <OrderStatusBadge status={order.status} />
              </InfoField>
              <InfoField label="客户">
                <p className="text-sm font-medium">{order.customer}</p>
              </InfoField>
              <InfoField label="创建时间">
                <p className="text-sm">{order.createdAt.slice(0, 10)}</p>
              </InfoField>
              <InfoField label="更新时间">
                <p className="text-sm">{order.updatedAt.slice(0, 10)}</p>
              </InfoField>
              <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                <p className="text-muted-foreground text-xs">备注</p>
                <p className="text-sm">{order.note || "—"}</p>
              </div>
            </CardContent>
          </Card>

          {/* 主操作贴近摘要区（record-detail spec：主操作不散落在明细区） */}
          <div className="flex flex-wrap gap-2">
            {forwardActions.map((status) => (
              <Button
                key={status}
                disabled={busy}
                onClick={() => void transition(status)}
              >
                {ORDER_ACTION_LABELS[status]}
              </Button>
            ))}
            {cancellable ? (
              <Button
                variant="destructive"
                disabled={busy}
                onClick={() => setConfirmingCancel(true)}
              >
                <XCircleIcon data-icon />
                取消订单
              </Button>
            ) : null}
            {refund ? (
              <Button
                variant="outline"
                disabled
                aria-label={`已有退款单 ${refund.id}（${REFUND_STATUS_LABELS[refund.status]}）`}
                title={`已有退款单 ${refund.id}（${REFUND_STATUS_LABELS[refund.status]}）`}
              >
                <Undo2Icon data-icon />
                已有退款单
              </Button>
            ) : refundable ? (
              <Button
                variant="outline"
                disabled={busy || refundLoading}
                onClick={() => setRefundOpen(true)}
              >
                <Undo2Icon data-icon />
                申请退款
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled
                aria-label={`申请退款（当前状态「${ORDER_STATUS_LABELS[order.status]}」不可退款）`}
                title={`当前状态「${ORDER_STATUS_LABELS[order.status]}」不可退款`}
              >
                <Undo2Icon data-icon />
                申请退款
              </Button>
            )}
          </div>

          <OrderDetailSections order={order} />

          <Card size="sm">
            <CardHeader>
              <CardTitle>订单明细</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>品名</TableHead>
                    <TableHead className="text-right">数量</TableHead>
                    <TableHead className="text-right">单价</TableHead>
                    <TableHead className="text-right">小计</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.lines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>{line.sku}</TableCell>
                      <TableCell>{line.name}</TableCell>
                      <TableCell className="text-right">
                        {line.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        ¥{line.unitPrice.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        ¥{(line.quantity * line.unitPrice).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Separator className="my-3" />
              <p className="flex justify-end gap-4 text-sm">
                <span className="text-muted-foreground">合计</span>
                <span className="font-medium">
                  ¥{orderTotal(order).toFixed(2)}
                </span>
              </p>
            </CardContent>
          </Card>
        </div>
      )}
      <CancelOrderDialog
        order={confirmingCancel && order ? order : null}
        busy={busy}
        onClose={() => setConfirmingCancel(false)}
        onConfirm={() => {
          setConfirmingCancel(false)
          void transition("cancelled")
        }}
      />
      <RefundOrderDialog
        order={order ?? null}
        open={refundOpen}
        busy={busy}
        onOpenChange={setRefundOpen}
        onConfirm={(reason) => void requestRefund(reason)}
      />
    </PageContainer>
  )
}
