import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { BulkRefundOrdersDialog } from "../components/orders/bulk-refund-orders-dialog"
import type { Order } from "../lib/orders/types"

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: "ORD-2026-0001",
    customer: "华东智造有限公司",
    status: "paid",
    category: "standard",
    reviewState: "approved",
    note: "",
    lines: [
      {
        id: "ORD-2026-0001-L1",
        sku: "SKU-1001",
        name: "工业传感器 S-200",
        quantity: 2,
        unitPrice: 320,
      },
    ],
    createdAt: "2026-10-02T09:15:00.000Z",
    updatedAt: "2026-10-12T14:30:00.000Z",
    ...overrides,
  }
}

const ORDERS: readonly Order[] = [
  makeOrder(),
  makeOrder({ id: "ORD-2026-0002", customer: "临港装备集团", status: "draft" }),
]

describe("BulkRefundOrdersDialog", () => {
  it("列出待退款的订单与金额合计，并可确认", async () => {
    const onConfirm = vi.fn()
    render(
      <BulkRefundOrdersDialog
        orders={ORDERS}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    )
    expect(await screen.findByText("批量退款 2 笔订单？")).toBeTruthy()
    expect(screen.getByText(/ORD-2026-0001、ORD-2026-0002/)).toBeTruthy()
    // 金额合计：两笔各 2 × 320 = 640，合计 1280
    expect(screen.getByText(/¥1280.00/)).toBeTruthy()
    fireEvent.click(screen.getByText("确认批量退款"))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("超过 5 笔只预览前 5 笔并标注总笔数", async () => {
    const many = Array.from({ length: 7 }, (_, index) =>
      makeOrder({ id: `ORD-2026-${String(index + 1).padStart(4, "0")}` })
    )
    render(
      <BulkRefundOrdersDialog
        orders={many}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    )
    expect(await screen.findByText("批量退款 7 笔订单？")).toBeTruthy()
    expect(screen.getByText(/ORD-2026-0001、ORD-2026-0002/)).toBeTruthy()
    expect(screen.queryByText(/ORD-2026-0006/)).toBeNull()
    expect(screen.getByText(/等 7 笔/)).toBeTruthy()
  })

  it("没有待退款订单时不渲染确认框", () => {
    render(
      <BulkRefundOrdersDialog
        orders={null}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    )
    expect(screen.queryByText("确认批量退款")).toBeNull()
  })
})
