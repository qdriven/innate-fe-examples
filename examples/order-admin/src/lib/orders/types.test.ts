import { describe, expect, it } from "vitest"
import {
  isCancellableStatus,
  isRefundableStatus,
  isTerminalStatus,
  ORDER_ACTION_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
} from "./types"

describe("ORDER_TRANSITIONS（履约状态机）", () => {
  it("流转表覆盖全部状态，无遗漏无多余", () => {
    expect(Object.keys(ORDER_TRANSITIONS).sort()).toEqual(
      [...ORDER_STATUSES].sort()
    )
  })

  it("所有出边都指向已知状态", () => {
    for (const next of Object.values(ORDER_TRANSITIONS).flat()) {
      expect(ORDER_STATUSES).toContain(next)
    }
  })

  it("终态无出边：completed / cancelled / refunded", () => {
    expect(ORDER_TRANSITIONS.completed).toEqual([])
    expect(ORDER_TRANSITIONS.cancelled).toEqual([])
    expect(ORDER_TRANSITIONS.refunded).toEqual([])
  })

  it("退款边只在已收款未完结的状态上（paid / shipped）", () => {
    expect(ORDER_TRANSITIONS.paid).toContain("refunded")
    expect(ORDER_TRANSITIONS.shipped).toContain("refunded")
    expect(ORDER_TRANSITIONS.draft).not.toContain("refunded")
    expect(ORDER_TRANSITIONS.confirmed).not.toContain("refunded")
    expect(ORDER_TRANSITIONS.completed).not.toContain("refunded")
  })

  it("非终态仍可取消（退款不破坏该不变量）", () => {
    for (const status of ["draft", "confirmed", "paid", "shipped"] as const) {
      expect(ORDER_TRANSITIONS[status]).toContain("cancelled")
    }
  })
})

describe("labels 与谓词", () => {
  it("每个状态都有中文标签与操作文案", () => {
    for (const status of ORDER_STATUSES) {
      expect(ORDER_STATUS_LABELS[status]).toBeTruthy()
      expect(ORDER_ACTION_LABELS[status]).toBeTruthy()
    }
    expect(ORDER_STATUS_LABELS.refunded).toBe("已退款")
    expect(ORDER_ACTION_LABELS.refunded).toBe("退款")
  })

  it("isTerminalStatus 与出边一致", () => {
    expect(isTerminalStatus("completed")).toBe(true)
    expect(isTerminalStatus("cancelled")).toBe(true)
    expect(isTerminalStatus("refunded")).toBe(true)
    expect(isTerminalStatus("paid")).toBe(false)
  })

  it("isCancellableStatus 与 isRefundableStatus 都只看流转表", () => {
    expect(isCancellableStatus("paid")).toBe(true)
    expect(isCancellableStatus("refunded")).toBe(false)
    expect(isRefundableStatus("paid")).toBe(true)
    expect(isRefundableStatus("shipped")).toBe(true)
    expect(isRefundableStatus("draft")).toBe(false)
    expect(isRefundableStatus("confirmed")).toBe(false)
    expect(isRefundableStatus("completed")).toBe(false)
    expect(isRefundableStatus("refunded")).toBe(false)
  })
})
