import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { resetOrders } from "../lib/orders/mock-data"
import { resetRefunds } from "../lib/orders/refunds"
import { OrderDetailPage } from "../pages/orders/[orderId]/page"

/** 当前被渲染的订单号（详情页从 useParams 取）。 */
const { orderIdRef } = vi.hoisted(() => ({
  orderIdRef: { current: "ORD-2026-0001" },
}))

vi.mock("../lib/routing", () => ({
  AppLink: ({ href, children }: { href: string; children?: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useParams: () => ({ orderId: orderIdRef.current }),
  useRouter: () => ({ push: vi.fn() }),
}))

const { toastSuccess, toastWarning, toastError } = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastWarning: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock("sonner", () => ({
  toast: {
    success: toastSuccess,
    warning: toastWarning,
    error: toastError,
  },
}))

beforeEach(() => {
  resetOrders()
  resetRefunds()
  orderIdRef.current = "ORD-2026-0001"
  toastSuccess.mockClear()
  toastWarning.mockClear()
  toastError.mockClear()
})

describe("订单详情页「申请退款」入口", () => {
  it("可退订单展示入口，填原因后确认生成退款单（订单状态不变）", async () => {
    render(<OrderDetailPage />)

    const button = await screen.findByRole("button", { name: "申请退款" })
    await waitFor(() => {
      expect(button.getAttribute("disabled")).toBeNull()
    })

    fireEvent.click(button)
    expect(await screen.findByText("申请退款 · ORD-2026-0001")).toBeTruthy()

    fireEvent.change(screen.getByLabelText("退款原因"), {
      target: { value: "客户反馈到货破损" },
    })
    fireEvent.click(screen.getByText("确认申请退款"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith(
        expect.stringMatching(/^已生成退款单 RF-2026-\d{4}$/)
      )
    })
    // 退款不改订单状态：详情页仍显示「已支付」
    expect(await screen.findByText("已支付")).toBeTruthy()
    // 入口切到「已有退款单」，不可再申请
    expect(
      await screen.findByRole("button", { name: /已有退款单 RF-2026-/ })
    ).toBeTruthy()
  })

  it("已有退款单的订单展示「已有退款单」且不可再申请", async () => {
    // 种子 RF-2026-0001 挂在 ORD-2026-0003（shipped，可退但已退过）
    orderIdRef.current = "ORD-2026-0003"
    render(<OrderDetailPage />)

    const button = await screen.findByRole("button", {
      name: /已有退款单 RF-2026-0001/,
    })
    expect(button.getAttribute("disabled")).not.toBeNull()
    expect(screen.queryByRole("button", { name: "申请退款" })).toBeNull()
  })

  it("终态订单的入口禁用并说明原因", async () => {
    // ORD-2026-0004 是 completed：不可退
    orderIdRef.current = "ORD-2026-0004"
    render(<OrderDetailPage />)

    const button = await screen.findByRole("button", {
      name: /申请退款（当前状态「已完成」不可退款）/,
    })
    expect(button.getAttribute("disabled")).not.toBeNull()
  })

  it("订单不存在时展示 empty 态", async () => {
    orderIdRef.current = "ORD-9999"
    render(<OrderDetailPage />)

    expect(await screen.findByText("订单不存在")).toBeTruthy()
    expect(screen.queryByText("订单加载失败")).toBeNull()
  })
})
