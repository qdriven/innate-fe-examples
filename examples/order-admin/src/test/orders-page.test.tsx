import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { resetOrders } from "../lib/orders/mock-data"
import { resetRefunds } from "../lib/orders/refunds"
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
  resetRefunds()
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
            name: "选择订单 ORD-2026-0002（不可取消、不可退款）",
          })
          .getAttribute("aria-disabled")
      ).toBe("true")
    })
  })

  it("终态订单不可勾选，无法进入批量选择", async () => {
    render(<OrdersPage />)

    const terminalBox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0004（不可取消、不可退款）",
    })
    expect(terminalBox.getAttribute("aria-disabled")).toBe("true")
  })
})

describe("OrdersPage 批量退款", () => {
  it("勾选订单后二次确认，确认后生成退款单并提示", async () => {
    render(<OrdersPage />)

    const checkbox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0002",
    })
    fireEvent.click(checkbox)

    fireEvent.click(await screen.findByText("批量操作"))
    fireEvent.click(await screen.findByText("批量退款"))

    // 二次确认：列出条目 + 笔数
    expect(await screen.findByText("批量退款 1 笔订单？")).toBeTruthy()
    const dialog = await screen.findByRole("alertdialog")
    expect(within(dialog).getByText(/ORD-2026-0002/)).toBeTruthy()
    fireEvent.click(screen.getByText("确认批量退款"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已生成 1 笔退款单")
    })
  })

  it("重复退款同一订单被跳过，用 warning 列出被跳过的 id 与原因", async () => {
    render(<OrdersPage />)

    const checkbox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0002",
    })
    fireEvent.click(checkbox)

    fireEvent.click(await screen.findByText("批量操作"))
    fireEvent.click(await screen.findByText("批量退款"))
    fireEvent.click(await screen.findByText("确认批量退款"))
    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已生成 1 笔退款单")
    })

    // 同一订单再退一次（订单状态不变，勾选仍在）：已有退款单 → 跳过并回报原因
    fireEvent.click(await screen.findByText("批量操作"))
    fireEvent.click(await screen.findByText("批量退款"))
    fireEvent.click(await screen.findByText("确认批量退款"))

    await waitFor(() => {
      expect(toastWarning).toHaveBeenCalledWith(
        expect.stringContaining("ORD-2026-0002（该订单已有退款单）")
      )
    })
  })
})

describe("OrdersPage 批量导出", () => {
  /** 捕获前端 Blob 下载：文件名 + Blob 内容。 */
  let downloaded: { filename: string; blob: Blob } | null = null

  /** jsdom 的 Blob 没有 text()，用 FileReader 读文本。 */
  function readBlobText(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsText(blob)
    })
  }

  beforeEach(() => {
    downloaded = null
    // jsdom 没有实现 URL.createObjectURL
    Object.defineProperty(URL, "createObjectURL", {
      value: vi.fn((blob: Blob) => {
        downloaded = { filename: "", blob }
        return "blob:mock"
      }),
      configurable: true,
      writable: true,
    })
    Object.defineProperty(URL, "revokeObjectURL", {
      value: vi.fn(),
      configurable: true,
      writable: true,
    })
    // 拦下 anchor.click()（jsdom 不实现下载）
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function (this: HTMLAnchorElement) {
        if (downloaded) downloaded.filename = this.download
      }
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("勾选订单后确认导出，生成 CSV 并触发前端 Blob 下载", async () => {
    render(<OrdersPage />)

    const checkbox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0002",
    })
    fireEvent.click(checkbox)

    fireEvent.click(await screen.findByText("批量操作"))
    fireEvent.click(await screen.findByText("批量导出"))

    // 二次确认：默认口径 = 已选中
    expect(await screen.findByText("导出 1 笔订单？")).toBeTruthy()
    fireEvent.click(screen.getByText("确认导出"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已导出 1 笔订单")
    })
    expect(downloaded?.filename).toMatch(/^orders-\d{8}-\d{4}\.csv$/)
    const content = await readBlobText(downloaded!.blob)
    expect(content).toContain(
      "ORD-2026-0002,临港装备集团,草稿,标准单,4600.00,2026-10-18"
    )
  })

  it("切到「当前筛选结果」口径时导出全部结果", async () => {
    render(<OrdersPage />)

    const checkbox = await screen.findByRole("checkbox", {
      name: "选择订单 ORD-2026-0002",
    })
    fireEvent.click(checkbox)

    fireEvent.click(await screen.findByText("批量操作"))
    fireEvent.click(await screen.findByText("批量导出"))

    await screen.findByText("导出 1 笔订单？")
    fireEvent.click(screen.getByText("当前筛选结果的 9 笔订单"))
    await waitFor(() => {
      expect(screen.getByText("导出 9 笔订单？")).toBeTruthy()
    })
    fireEvent.click(screen.getByText("确认导出"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith("已导出 9 笔订单")
    })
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
