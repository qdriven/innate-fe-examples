import { describe, expect, it } from "vitest"
import {
  buildOrdersCsv,
  ORDERS_CSV_HEADERS,
  ordersCsvFilename,
} from "../lib/orders/export"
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

describe("buildOrdersCsv", () => {
  it("空集合只输出表头", () => {
    expect(buildOrdersCsv([])).toBe(ORDERS_CSV_HEADERS.join(","))
  })

  it("一行一笔订单，表头顺序固定", () => {
    const csv = buildOrdersCsv([
      makeOrder({ id: "ORD-2026-0001" }),
      makeOrder({ id: "ORD-2026-0002" }),
    ])
    const lines = csv.split("\r\n")
    expect(lines[0]).toBe(
      "订单号,客户,状态,种类,金额,明细行数,创建时间,更新时间"
    )
    expect(lines).toHaveLength(3)
    expect(lines[1]!.startsWith("ORD-2026-0001,")).toBe(true)
    expect(lines[2]!.startsWith("ORD-2026-0002,")).toBe(true)
  })

  it("金额按行合计保留两位小数，明细只给行数", () => {
    const csv = buildOrdersCsv([
      makeOrder({
        lines: [
          {
            id: "L1",
            sku: "SKU-1",
            name: "A",
            quantity: 20,
            unitPrice: 320,
          },
          {
            id: "L2",
            sku: "SKU-2",
            name: "B",
            quantity: 2,
            unitPrice: 1480,
          },
        ],
      }),
    ])
    // 20 × 320 + 2 × 1480 = 9360
    expect(csv).toContain(",9360.00,2,")
  })

  it("状态与种类导出中文标签而不是原始值", () => {
    const csv = buildOrdersCsv([
      makeOrder({ status: "paid", category: "urgent" }),
    ])
    expect(csv).toContain(",已支付,加急单,")
    expect(csv).not.toContain(",paid,")
    expect(csv).not.toContain(",urgent,")
  })

  it("含逗号 / 引号 / 换行的字段按 RFC 4180 转义", () => {
    const csv = buildOrdersCsv([
      makeOrder({ customer: '华东,智造 "A"\n二部' }),
    ])
    expect(csv).toContain('"华东,智造 ""A""\n二部"')
    // 转义后这一行仍然是一个 CSV 记录（引号内的换行不算行分隔）
    expect(csv.split("\r\n")).toHaveLength(2)
  })
})

describe("ordersCsvFilename", () => {
  it("按本地时间生成 orders-YYYYMMDD-HHmm.csv", () => {
    const filename = ordersCsvFilename(new Date(2026, 10, 29, 9, 5))
    expect(filename).toBe("orders-20261129-0905.csv")
  })
})
