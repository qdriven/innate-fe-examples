import { useState } from "react"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Textarea,
} from "@innate/ui"
import { orderTotal, type Order } from "../../lib/orders/types"

/**
 * 详情页「申请退款」对话框：填退款原因 + 确认。
 *
 * 生成的是**待处理退款单**（独立实体），订单状态不变；可退判定在 service
 * （requestRefundForOrder），这里只负责收集原因与二次确认。
 */
export function RefundOrderDialog({
  order,
  open,
  busy = false,
  onOpenChange,
  onConfirm,
}: {
  /** 为 null 时不渲染（订单未加载出来）。 */
  order: Order | null
  open: boolean
  busy?: boolean
  onOpenChange: (open: boolean) => void
  /** 回传退款原因（空串时由 service 落默认原因）。 */
  onConfirm: (reason: string) => void
}) {
  const [reason, setReason] = useState("")

  if (!order) return null

  const handleOpenChange = (next: boolean) => {
    // 关闭时清空原因，下次打开是干净的一次申请
    if (!next) setReason("")
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>申请退款 · {order.id}</DialogTitle>
          <DialogDescription>
            将按订单金额 ¥{orderTotal(order).toFixed(2)}
            生成退款单（待处理），订单状态不变，退款单由退款流程另行处理。
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="refund-reason">退款原因</Label>
          <Textarea
            id="refund-reason"
            rows={3}
            value={reason}
            placeholder="如：客户反馈到货破损"
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => handleOpenChange(false)}
          >
            取消
          </Button>
          <Button
            disabled={busy}
            onClick={() => onConfirm(reason.trim())}
          >
            确认申请退款
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
