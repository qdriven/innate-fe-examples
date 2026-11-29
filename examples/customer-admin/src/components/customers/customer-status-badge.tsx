import { Badge } from "@innate/ui"
import { CUSTOMER_STATUS_LABELS, type CustomerStatus } from "../../lib/customers/types"

const STATUS_VARIANTS: Readonly<
  Record<CustomerStatus, "default" | "secondary" | "outline" | "destructive">
> = {
  prospect: "secondary",
  onboarding: "outline",
  active: "default",
  risk: "destructive",
  churned: "outline",
}

/** 客户状态徽章：颜色 + 文案同时表达状态（不单靠颜色）。 */
export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>
      {CUSTOMER_STATUS_LABELS[status]}
    </Badge>
  )
}
