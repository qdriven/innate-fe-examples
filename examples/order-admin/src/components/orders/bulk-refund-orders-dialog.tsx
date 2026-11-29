import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@innate/ui"
import { orderTotal, type Order } from "../../lib/orders/types"

const PREVIEW_LIMIT = 5

/**
 * 批量退款二次确认：列出将生成退款单的订单（超过 5 笔只预览前 5 笔）+ 退款金额合计。
 */
export function BulkRefundOrdersDialog({
  orders,
  busy = false,
  onClose,
  onConfirm,
}: {
  /** 为 null 时对话框关闭。 */
  orders: readonly Order[] | null
  busy?: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const count = orders?.length ?? 0
  const preview = (orders ?? []).slice(0, PREVIEW_LIMIT)
  const amount = (orders ?? []).reduce(
    (sum, order) => sum + orderTotal(order),
    0
  )
  return (
    <AlertDialog
      open={orders !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>批量退款 {count} 笔订单？</AlertDialogTitle>
          <AlertDialogDescription>
            将按订单金额生成退款单（待处理），合计 ¥
            {amount.toFixed(2)}；订单状态不变，退款单另行处理。
            {preview.length > 0 ? (
              <span className="mt-1 block">
                {preview.map((order) => order.id).join("、")}
                {count > preview.length ? ` 等 ${count} 笔` : ""}
              </span>
            ) : null}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>再想想</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={busy || count === 0}
          >
            确认批量退款
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
