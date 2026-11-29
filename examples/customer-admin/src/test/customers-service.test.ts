import { beforeEach, describe, expect, it } from "vitest"
import { resetCustomers } from "../lib/customers/mock-data"
import {
  assignOwner,
  createCustomer,
  CustomerNotFoundError,
  getCustomer,
  getCustomerStats,
  listCustomers,
} from "../lib/customers/service"
import type { CustomerInput } from "../lib/customers/types"

const INPUT: CustomerInput = {
  name: "测试客户",
  contact: "张三",
  email: "zhangsan@example.com",
  phone: "021-0000-0000",
  industry: "制造业",
  level: "growth",
  source: "website",
  owner: "林岚",
  note: "",
}

beforeEach(() => {
  resetCustomers()
})

describe("listCustomers", () => {
  it("returns all seeded customers", async () => {
    const customers = await listCustomers()
    expect(customers.length).toBe(12)
  })

  it("filters by status, level and search（AND 组合）", async () => {
    const risk = await listCustomers({ status: "risk" })
    expect(risk.length).toBeGreaterThan(0)
    expect(risk.every((customer) => customer.status === "risk")).toBe(true)

    const key = await listCustomers({ level: "key" })
    expect(key.every((customer) => customer.level === "key")).toBe(true)

    const bySearch = await listCustomers({ search: "华东" })
    expect(bySearch.map((customer) => customer.id)).toEqual([
      "CUS-2026-0001",
    ])

    const combined = await listCustomers({ status: "risk", search: "北岸" })
    expect(combined.map((customer) => customer.id)).toEqual(["CUS-2026-0003"])
  })
})

describe("getCustomer", () => {
  it("returns the customer by id", async () => {
    const customer = await getCustomer("CUS-2026-0001")
    expect(customer.name).toBe("华东智造有限公司")
    expect(customer.owner).toBe("林岚")
  })

  it("throws CustomerNotFoundError for unknown id", async () => {
    await expect(getCustomer("CUS-9999")).rejects.toBeInstanceOf(
      CustomerNotFoundError
    )
  })
})

describe("createCustomer", () => {
  it("creates a customer with prospect status and an activity", async () => {
    const created = await createCustomer(INPUT)
    expect(created.name).toBe("测试客户")
    expect(created.status).toBe("prospect")
    expect(created.activities).toHaveLength(1)

    const customers = await listCustomers()
    expect(customers.some((customer) => customer.id === created.id)).toBe(true)
  })
})

describe("assignOwner", () => {
  it("changes owner for assignable customers", async () => {
    const result = await assignOwner(["CUS-2026-0004"], "徐然")
    expect(result.assigned).toHaveLength(1)
    expect(result.skipped).toHaveLength(0)
    const updated = await getCustomer("CUS-2026-0004")
    expect(updated.owner).toBe("徐然")
  })

  it("skips locked and churned customers with a reason", async () => {
    const result = await assignOwner(
      ["CUS-2026-0001", "CUS-2026-0008", "CUS-9999"],
      "徐然"
    )
    expect(result.assigned).toHaveLength(0)
    expect(result.skipped.map((skip) => skip.reason)).toEqual([
      "合同期内锁定，不可改负责人",
      "已流失客户不可改负责人",
      "客户不存在",
    ])
    const locked = await getCustomer("CUS-2026-0001")
    expect(locked.owner).toBe("林岚")
  })
})

describe("getCustomerStats", () => {
  it("aggregates total, attention and key customers", async () => {
    const stats = await getCustomerStats(new Date("2026-11-29T00:00:00.000Z"))
    expect(stats.total).toBe(12)
    // 风险状态 2 个（0003 / 0011）+ 超 30 天未联系但非风险的 0008（已流失，7 月联系）
    expect(stats.attention).toBeGreaterThanOrEqual(2)
    expect(stats.keyCustomers).toBe(4)
  })
})
