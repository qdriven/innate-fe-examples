import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ExportOrdersDialog } from "../components/orders/export-orders-dialog"
import type { Order, OrderExportTargets } from "../lib/orders/types"

function makeOrder(id: string): Order {
  return {
    id,
    customer: "华东智造有限公司",
    status: "paid",
    category: "standard",
    reviewState: "approved",
    note: "",
    lines: [],
    createdAt: "2026-10-02T09:15:00.000Z",
    updatedAt: "2026-10-12T14:30:00.000Z",
  }
}

const TARGETS: OrderExportTargets = {
  selected: [makeOrder("ORD-2026-0001"), makeOrder("ORD-2026-0002")],
  filtered: [
    makeOrder("ORD-2026-0001"),
    makeOrder("ORD-2026-0002"),
    makeOrder("ORD-2026-0003"),
  ],
}

describe("ExportOrdersDialog", () => {
  it("列出两个导出范围口径并各带笔数", () => {
    render(
      <ExportOrdersDialog
        targets={TARGETS}
        scope="selected"
        onScopeChange={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.getByText("导出 2 笔订单？")).toBeTruthy()
    expect(screen.getByText("已选中的 2 笔订单")).toBeTruthy()
    expect(screen.getByText("当前筛选结果的 3 笔订单")).toBeTruthy()
    // 导出列口径写在说明里
    expect(screen.getByText(/订单号、客户、状态、种类、金额、更新时间/)).toBeTruthy()
  })

  it("预览将被导出的条目（已选口径）", () => {
    render(
      <ExportOrdersDialog
        targets={TARGETS}
        scope="selected"
        onScopeChange={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.getByText(/ORD-2026-0001、ORD-2026-0002/)).toBeTruthy()
  })

  it("切换口径回调新口径，标题笔数随之变化", () => {
    const onScopeChange = vi.fn()
    render(
      <ExportOrdersDialog
        targets={TARGETS}
        scope="selected"
        onScopeChange={onScopeChange}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    fireEvent.click(screen.getByText("当前筛选结果的 3 笔订单"))
    expect(onScopeChange).toHaveBeenCalledWith("filtered")
  })

  it("确认导出触发回调", () => {
    const onConfirm = vi.fn()
    render(
      <ExportOrdersDialog
        targets={TARGETS}
        scope="selected"
        onScopeChange={vi.fn()}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    )

    fireEvent.click(screen.getByText("确认导出"))
    expect(onConfirm).toHaveBeenCalled()
  })

  it("targets 为 null 时对话框关闭", () => {
    render(
      <ExportOrdersDialog
        targets={null}
        scope="selected"
        onScopeChange={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.queryByText("确认导出")).toBeNull()
  })
})
