import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { resetOrders } from "../lib/orders/mock-data"
import {
  ORDERS_LOAD_SLOW_MS,
  ORDERS_LOAD_TIMEOUT_MS,
  OrdersPage,
} from "../pages/orders/page"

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

beforeEach(() => {
  resetOrders()
  toastSuccess.mockClear()
  toastWarning.mockClear()
  toastError.mockClear()
})

describe("OrdersPage 批量取消", () => {
  it("勾选非终态订单后确认批量取消，订单流转为已取消", async () => {
    render(<OrdersPage />)

    // 列表异步加载
    const checkbox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0002",
    })
    fireEvent.click(checkbox)

    fireEvent.click(await screen.findByText("批量操作"))
    fireEvent.click(await screen.findByText("批量取消"))

    // 二次确认
    fireEvent.click(await screen.findByText("确认批量取消"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已取消 1 笔订单")
    })
    // 已取消的订单回到终态，不能再被勾选
    await waitFor(() => {
      expect(
        screen
          .getByRole("checkbox", {
            name: "选择订单 ORD-2026-0002（不可取消）",
          })
          .getAttribute("aria-disabled")
      ).toBe("true")
    })
  })

  it("终态订单不可勾选，无法进入批量选择", async () => {
    render(<OrdersPage />)

    const terminalBox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0004（不可取消）",
    })
    expect(terminalBox.getAttribute("aria-disabled")).toBe("true")
  })
})

describe("OrdersPage 抽屉查看", () => {
  it("行菜单点「抽屉查看」打开 Sheet，展示对应订单摘要", async () => {
    render(<OrdersPage />)

    const triggers = await screen.findAllByRole("button", {
      name: "订单操作",
    })
    fireEvent.click(triggers[0]!)
    fireEvent.click(await screen.findByText("抽屉查看"))

    // Sheet（Base UI Dialog portal）打开后可见订单号与客户
    const dialog = await screen.findByRole("dialog")
    await waitFor(() => {
      expect(dialog.textContent).toContain("ORD-2026-0001")
    })
    expect(dialog.textContent).toContain("华东智造有限公司")
  })

  it("关闭抽屉后 Sheet 从可访问树移除", async () => {
    render(<OrdersPage />)

    const triggers = await screen.findAllByRole("button", {
      name: "订单操作",
    })
    fireEvent.click(triggers[0]!)
    fireEvent.click(await screen.findByText("抽屉查看"))

    const dialog = await screen.findByRole("dialog")
    // SheetContent 默认 Close 按钮（sr-only 文案 "Close"）
    const close = within(dialog).getByRole("button", { name: "Close" })
    fireEvent.click(close)
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })
})

describe("OrdersPage 加载态", () => {
  afterEach(() => {
    vi.useRealTimers()
    window.history.replaceState({}, "", "/")
  })

  it("加载偏慢时保留骨架屏，并提示「加载较慢」", async () => {
    // ?latency= 模拟慢网（见 lib/orders/service.ts）
    window.history.replaceState({}, "", "/orders?latency=3000")
    vi.useFakeTimers()
    render(<OrdersPage />)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(ORDERS_LOAD_SLOW_MS)
    })

    expect(screen.getByText(/加载较慢/)).toBeTruthy()
    // 骨架屏不撤：结构继续占位，内容到位时不跳动
    expect(
      document.querySelectorAll('[data-slot="skeleton"]').length
    ).toBeGreaterThan(0)
  })

  it("加载超时转错误态，并给出重试入口", async () => {
    window.history.replaceState({}, "", "/orders?latency=60000")
    vi.useFakeTimers()
    render(<OrdersPage />)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(ORDERS_LOAD_TIMEOUT_MS)
    })

    expect(screen.getByText("订单加载超时")).toBeTruthy()
    expect(screen.getByRole("button", { name: "重试" })).toBeTruthy()
  })

  it("加载正常时不显示「加载较慢」", async () => {
    window.history.replaceState({}, "", "/orders?latency=100")
    vi.useFakeTimers()
    render(<OrdersPage />)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200)
    })

    expect(screen.queryByText(/加载较慢/)).toBeNull()
    expect(
      screen.getAllByRole("checkbox", { name: /选择订单/ }).length
    ).toBeGreaterThan(0)
  })
})
