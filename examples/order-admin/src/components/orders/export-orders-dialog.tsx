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
  RadioGroup,
  RadioGroupItem,
} from "@innate/ui"
import type { Order } from "../../lib/orders/types"

/** 导出范围口径：勾选的订单，或当前筛选命中的全部订单。 */
export type ExportScope = "selected" | "filtered"

/** 两种口径的候选订单（由列表在点击「导出订单」时算出）。 */
export interface ExportCandidates {
  readonly selected: readonly Order[]
  readonly filtered: readonly Order[]
}

function defaultScope(candidates: ExportCandidates | null): ExportScope {
  if (!candidates) return "filtered"
  // 勾选过就默认导出勾选项，没勾选默认导出筛选结果
  return candidates.selected.length > 0 ? "selected" : "filtered"
}

/**
 * 导出订单弹窗：只让用户选「导出范围」，其余动作交给页面。
 *
 * 口径选择用 RadioGroup + Label（见 fe-page/references/scenes.md
 * 「批量动作常要用户选一个口径」）。
 */
export function ExportOrdersDialog({
  candidates,
  busy = false,
  onClose,
  onConfirm,
}: {
  /** null 表示未打开；打开时携带两种口径的候选订单。 */
  candidates: ExportCandidates | null
  busy?: boolean
  onClose: () => void
  onConfirm: (orders: readonly Order[]) => void
}) {
  const [scope, setScope] = useState<ExportScope>(defaultScope(candidates))
  // 每次打开都是新的候选集：渲染期同步默认值（不用 useEffect）
  const [lastCandidates, setLastCandidates] = useState(candidates)
  if (candidates !== lastCandidates) {
    setLastCandidates(candidates)
    setScope(defaultScope(candidates))
  }

  const selectedCount = candidates?.selected.length ?? 0
  const filteredCount = candidates?.filtered.length ?? 0
  const scopeOrders =
    scope === "selected" ? candidates?.selected : candidates?.filtered
  const exportable = (scopeOrders?.length ?? 0) > 0

  return (
    <Dialog
      open={candidates !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>导出订单</DialogTitle>
          <DialogDescription>
            选择导出范围，导出为 CSV 文件（一行一笔订单）。
          </DialogDescription>
        </DialogHeader>
        <RadioGroup
          value={scope}
          onValueChange={(value) => setScope(value as ExportScope)}
          className="gap-2"
        >
          <Label
            htmlFor="export-scope-selected"
            className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md border p-3"
          >
            <RadioGroupItem
              value="selected"
              id="export-scope-selected"
              disabled={selectedCount === 0}
              className="mt-0.5"
            />
            <div className="grid gap-0.5">
              <span className="text-sm font-medium">已选订单</span>
              <span className="text-muted-foreground text-xs">
                {selectedCount === 0
                  ? "尚未勾选订单"
                  : `只导出勾选的 ${selectedCount} 笔订单`}
              </span>
            </div>
          </Label>
          <Label
            htmlFor="export-scope-filtered"
            className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md border p-3"
          >
            <RadioGroupItem
              value="filtered"
              id="export-scope-filtered"
              disabled={filteredCount === 0}
              className="mt-0.5"
            />
            <div className="grid gap-0.5">
              <span className="text-sm font-medium">当前筛选结果</span>
              <span className="text-muted-foreground text-xs">
                {filteredCount === 0
                  ? "当前筛选没有命中订单"
                  : `导出筛选命中的全部 ${filteredCount} 笔订单`}
              </span>
            </div>
          </Label>
        </RadioGroup>
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button
            disabled={busy || !exportable}
            onClick={() => {
              if (scopeOrders) onConfirm(scopeOrders)
            }}
          >
            导出 CSV
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
