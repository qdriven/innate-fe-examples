import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { resetOrders } from "../lib/orders/mock-data"
import { resetRefunds } from "../lib/orders/refunds"
import { RefundsPage } from "../pages/refunds/page"

vi.mock("../lib/routing", () => ({
  AppLink: ({ href, children }: { href: string; children?: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useParams: () => ({}),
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

/** 打开 Base UI Select 并选中指定 option（需 pointerDown 才受理 click）。 */
async function selectOption(triggerName: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: triggerName }))
  const option = await screen.findByRole("option", { name: optionName })
  fireEvent.pointerDown(option)
  fireEvent.pointerUp(option)
  fireEvent.click(option)
}

beforeEach(() => {
  resetOrders()
  resetRefunds()
  toastSuccess.mockClear()
  toastWarning.mockClear()
  toastError.mockClear()
})

describe("RefundsPage", () => {
  it("列出退款单（退款单号 / 订单号 / 金额 / 状态）", async () => {
    render(<RefundsPage />)

    expect(await screen.findByText("RF-2026-0001")).toBeTruthy()
    expect(screen.getByText("RF-2026-0002")).toBeTruthy()
    expect(screen.getByText("RF-2026-0003")).toBeTruthy()
    // 订单号可点进订单详情
    expect(screen.getByText("ORD-2026-0003").getAttribute("href")).toBe(
      "/orders/ORD-2026-0003"
    )
    // 金额取订单金额（ORD-2026-0003 = 4×5600 + 4×2100 + 8×180 = 32240）
    expect(screen.getByText("¥32240.00")).toBeTruthy()
    // 状态列渲染中文标签
    expect(screen.getAllByText("待处理")).toHaveLength(2)
    expect(screen.getByText("已退款")).toBeTruthy()
  })

  it("按状态筛选：选「已退款」只剩一条", async () => {
    render(<RefundsPage />)
    await screen.findByText("RF-2026-0001")

    await selectOption("按退款状态筛选", "已退款")

    await waitFor(() => {
      expect(screen.queryByText("RF-2026-0001")).toBeNull()
    })
    expect(screen.getByText("RF-2026-0003")).toBeTruthy()
  })

  it("搜索按退款单号 / 订单号 / 客户过滤", async () => {
    render(<RefundsPage />)
    await screen.findByText("RF-2026-0001")

    fireEvent.change(screen.getByPlaceholderText("搜索退款单号、订单号或客户"), {
      target: { value: "ORD-2026-0006" },
    })
    await waitFor(() => {
      expect(screen.queryByText("RF-2026-0001")).toBeNull()
    })
    expect(screen.getByText("RF-2026-0002")).toBeTruthy()
  })

  it("非待处理退款单不可勾选，aria-label 说明原因", async () => {
    render(<RefundsPage />)
    await screen.findByText("RF-2026-0003")

    const box = screen.getByRole("checkbox", {
      name: "选择退款单 RF-2026-0003（当前状态「已退款」不可催办）",
    })
    expect(box.getAttribute("aria-disabled")).toBe("true")
  })

  it("勾选后二次确认，确认后记录催办并提示", async () => {
    render(<RefundsPage />)

    fireEvent.click(
      await screen.findByRole("checkbox", { name: "选择退款单 RF-2026-0001" })
    )
    // SceneIntro 的 chips 里也有「批量催办」文案，按按钮角色定位
    fireEvent.click(await screen.findByRole("button", { name: "批量催办" }))

    // 二次确认：列出条目与金额合计
    expect(await screen.findByText("批量催办 1 笔退款单？")).toBeTruthy()
    fireEvent.click(screen.getByText("确认批量催办"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已催办 1 笔退款单")
    })
  })
})
