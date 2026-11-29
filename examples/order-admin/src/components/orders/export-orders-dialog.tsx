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
import { ORDER_EXPORT_COLUMNS } from "../../lib/orders/export"
import type {
  OrderExportScope,
  OrderExportTargets,
} from "../../lib/orders/types"

const PREVIEW_LIMIT = 5

/**
 * 批量导出的二次确认：明确导出范围口径（已选 / 当前筛选结果）+ 导出列口径，
 * 并预览将被导出的条目（超过 5 笔只预览前 5 笔）。
 */
export function ExportOrdersDialog({
  targets,
  scope,
  onScopeChange,
  busy = false,
  onClose,
  onConfirm,
}: {
  /** 为 null 时对话框关闭。 */
  targets: OrderExportTargets | null
  /** 当前导出范围口径。 */
  scope: OrderExportScope
  onScopeChange: (scope: OrderExportScope) => void
  busy?: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const selectedCount = targets?.selected.length ?? 0
  const filteredCount = targets?.filtered.length ?? 0
  const scoped =
    scope === "selected" ? (targets?.selected ?? []) : (targets?.filtered ?? [])
  const count = scoped.length
  const preview = scoped.slice(0, PREVIEW_LIMIT)

  return (
    <AlertDialog
      open={targets !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>导出 {count} 笔订单？</AlertDialogTitle>
          <AlertDialogDescription>
            导出为 CSV 文件（前端生成，不打后端）。导出列：
            {ORDER_EXPORT_COLUMNS.join("、")}。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <RadioGroup
          value={scope}
          onValueChange={(value) => onScopeChange(value as OrderExportScope)}
        >
          <Label
            htmlFor="export-scope-selected"
            className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md border p-3"
          >
            <RadioGroupItem value="selected" id="export-scope-selected" />
            <div className="grid gap-0.5">
              <span className="text-sm font-medium">
                已选中的 {selectedCount} 笔订单
              </span>
              <span className="text-muted-foreground text-xs">
                只导出列表里勾选的那一批
              </span>
            </div>
          </Label>
          <Label
            htmlFor="export-scope-filtered"
            className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md border p-3"
          >
            <RadioGroupItem value="filtered" id="export-scope-filtered" />
            <div className="grid gap-0.5">
              <span className="text-sm font-medium">
                当前筛选结果的 {filteredCount} 笔订单
              </span>
              <span className="text-muted-foreground text-xs">
                按当前搜索与筛选导出全部结果（含分页）
              </span>
            </div>
          </Label>
        </RadioGroup>
        {preview.length > 0 ? (
          <p className="text-muted-foreground text-xs">
            将导出：{preview.map((order) => order.id).join("、")}
            {count > preview.length ? ` 等 ${count} 笔` : ""}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>再想想</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={busy || count === 0}
          >
            确认导出
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
