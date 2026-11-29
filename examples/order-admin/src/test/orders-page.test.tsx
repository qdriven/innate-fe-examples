import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import type { ReactNode } from "react"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { resetOrders } from "../lib/orders/mock-data"
import { OrdersPage } from "../pages/orders/page"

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

// jsdom 没有实现 Blob URL 下载，这里补上最小替身并屏蔽 anchor 导航
const createObjectURL = vi.fn(() => "blob:mock")
const revokeObjectURL = vi.fn()
const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, "click")

beforeAll(() => {
  Object.defineProperty(URL, "createObjectURL", {
    value: createObjectURL,
    configurable: true,
  })
  Object.defineProperty(URL, "revokeObjectURL", {
    value: revokeObjectURL,
    configurable: true,
  })
})

afterAll(() => {
  anchorClick.mockRestore()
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

describe("OrdersPage 导出订单", () => {
  it("点「导出订单」打开弹窗，确认后导出当前筛选结果并提示笔数", async () => {
    render(<OrdersPage />)

    // 列表异步加载
    fireEvent.click(await screen.findByText("导出订单"))

    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByText("导出订单")).toBeTruthy()
    expect(within(dialog).getByText("当前筛选结果")).toBeTruthy()

    fireEvent.click(within(dialog).getByText("导出 CSV"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已导出 9 笔订单（CSV）")
    })
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(anchorClick).toHaveBeenCalledTimes(1)
  })

  it("勾选订单后默认导出勾选项", async () => {
    render(<OrdersPage />)

    const checkbox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0002",
    })
    fireEvent.click(checkbox)
    fireEvent.click(await screen.findByText("导出订单"))

    const dialog = await screen.findByRole("dialog")
    // 默认选中「已选订单」口径
    const selectedRadio = within(dialog).getByRole("radio", {
      name: /已选订单/,
    })
    expect(selectedRadio.getAttribute("aria-checked")).toBe("true")

    fireEvent.click(within(dialog).getByText("导出 CSV"))
    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已导出 1 笔订单（CSV）")
    })
  })

  it("未勾选订单时「已选订单」口径不可选", async () => {
    render(<OrdersPage />)

    fireEvent.click(await screen.findByText("导出订单"))
    const dialog = await screen.findByRole("dialog")
    const selectedRadio = within(dialog).getByRole("radio", {
      name: /已选订单/,
    })
    expect(selectedRadio.getAttribute("aria-disabled")).toBe("true")
  })
})
