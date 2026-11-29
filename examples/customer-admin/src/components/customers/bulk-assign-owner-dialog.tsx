import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "@innate/ui"
import {
  CUSTOMER_OWNERS,
  type Customer,
} from "../../lib/customers/types"

const PREVIEW_LIMIT = 5

/**
 * 批量改负责人二次确认：先选口径（负责人），再列出将被改动的客户
 * （超过 5 个只预览前 5 个）。锁定 / 已流失的客户已在行选阶段排除。
 */
export function BulkAssignOwnerDialog({
  customers,
  owner,
  busy = false,
  onOwnerChange,
  onClose,
  onConfirm,
}: {
  customers: readonly Customer[] | null
  /** 当前选择的负责人口径。 */
  owner: string
  busy?: boolean
  onOwnerChange: (owner: string) => void
  onClose: () => void
  onConfirm: () => void
}) {
  const count = customers?.length ?? 0
  const preview = (customers ?? []).slice(0, PREVIEW_LIMIT)

  return (
    <AlertDialog
      open={customers !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>批量改负责人（{count} 个客户）？</AlertDialogTitle>
          <AlertDialogDescription>
            改后这批客户的负责人统一调整，历史跟进记录不变。
            {preview.length > 0 ? (
              <span className="mt-1 block">
                {preview.map((customer) => customer.name).join("、")}
                {count > preview.length ? ` 等 ${count} 个` : ""}
              </span>
            ) : null}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">选择新的负责人</p>
          <RadioGroup
            value={owner}
            onValueChange={(value) => onOwnerChange(String(value))}
            className="gap-2"
          >
            {CUSTOMER_OWNERS.map((candidate) => (
              <div key={candidate} className="flex items-center gap-2">
                <RadioGroupItem
                  value={candidate}
                  id={`assign-owner-${candidate}`}
                />
                <Label htmlFor={`assign-owner-${candidate}`}>{candidate}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>再想想</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={busy}>
            确认改负责人
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
