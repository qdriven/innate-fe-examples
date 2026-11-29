import { Badge } from "@innate/ui"
import { REFUND_STATUS_LABELS, type RefundStatus } from "../../lib/orders/refunds"

const STATUS_VARIANTS: Readonly<
  Record<RefundStatus, "default" | "secondary" | "outline" | "destructive">
> = {
  pending: "secondary",
  succeeded: "outline",
  failed: "destructive",
}

export function RefundStatusBadge({ status }: { status: RefundStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>
      {REFUND_STATUS_LABELS[status]}
    </Badge>
  )
}
