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
import type { RefundOrder } from "../../lib/orders/refunds"

const PREVIEW_LIMIT = 5

/**
 * 批量催办二次确认：列出将被催办的退款单（超过 5 笔只预览前 5 笔）+ 退款金额合计。
 *
 * 催办只记一次催办痕迹（次数 + 时间），不改退款单状态。
 */
export function BulkUrgeRefundsDialog({
  refunds,
  busy = false,
  onClose,
  onConfirm,
}: {
  /** 为 null 时对话框关闭。 */
  refunds: readonly RefundOrder[] | null
  busy?: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const count = refunds?.length ?? 0
  const preview = (refunds ?? []).slice(0, PREVIEW_LIMIT)
  const amount = (refunds ?? []).reduce((sum, refund) => sum + refund.amount, 0)
  return (
    <AlertDialog
      open={refunds !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>批量催办 {count} 笔退款单？</AlertDialogTitle>
          <AlertDialogDescription>
            将为待处理退款单记录一次催办（不改变退款单状态），合计 ¥
            {amount.toFixed(2)}。
            {preview.length > 0 ? (
              <span className="mt-1 block">
                {preview.map((refund) => refund.id).join("、")}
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
            确认批量催办
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
