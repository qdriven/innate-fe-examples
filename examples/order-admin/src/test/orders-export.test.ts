import { beforeEach, describe, expect, it } from "vitest"
import {
  ORDER_EXPORT_COLUMNS,
  ordersExportFilename,
  ordersToCsv,
} from "../lib/orders/export"
import { resetOrders } from "../lib/orders/mock-data"
import { exportOrdersCsv } from "../lib/orders/service"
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
        quantity: 20,
        unitPrice: 320,
      },
    ],
    createdAt: "2026-10-02T09:15:00.000Z",
    updatedAt: "2026-10-12T14:30:00.000Z",
    ...overrides,
  }
}

beforeEach(() => {
  resetOrders()
})

describe("exportOrdersCsv", () => {
  it("首行是导出列表头，其后每笔订单一行", async () => {
    const result = await exportOrdersCsv(["ORD-2026-0001"])

    const lines = result.csv.split("\n")
    expect(lines[0]).toBe(ORDER_EXPORT_COLUMNS.join(","))
    // 种子 0001：框架协议单，20 × 320 + 2 × 1480 = 9360.00
    expect(lines[1]).toBe(
      "ORD-2026-0001,华东智造有限公司,已支付,框架协议单,9360.00,2026-10-12"
    )
    expect(result.exported).toHaveLength(1)
    expect(result.skipped).toEqual([])
    expect(result.filename).toMatch(/^orders-\d{8}-\d{4}\.csv$/)
  })

  it("不存在的 id 被跳过并回报原因，不影响其余订单", async () => {
    const result = await exportOrdersCsv(["ORD-2026-0001", "ORD-NOT-EXIST"])

    expect(result.exported.map((order) => order.id)).toEqual(["ORD-2026-0001"])
    expect(result.skipped).toEqual([
      { id: "ORD-NOT-EXIST", reason: "订单不存在" },
    ])
    expect(result.csv.split("\n")).toHaveLength(2)
  })

  it("重复 id 只导出一行", async () => {
    const result = await exportOrdersCsv([
      "ORD-2026-0002",
      "ORD-2026-0002",
    ])

    expect(result.exported).toHaveLength(1)
    expect(result.csv.split("\n")).toHaveLength(2)
  })
})

describe("ordersToCsv", () => {
  it("含逗号 / 引号 / 换行的字段被转义", () => {
    const csv = ordersToCsv([
      makeOrder({ customer: 'A, B "C"\n第二行' }),
    ])

    expect(csv.split("\n")[1]).toContain('"A, B ""C""')
  })

  it("空集合时只出表头", () => {
    expect(ordersToCsv([])).toBe(ORDER_EXPORT_COLUMNS.join(","))
  })
})

describe("ordersExportFilename", () => {
  it("文件名带本地时间戳", () => {
    expect(ordersExportFilename(new Date(2026, 10, 29, 9, 7))).toBe(
      "orders-20261129-0907.csv"
    )
  })
})
