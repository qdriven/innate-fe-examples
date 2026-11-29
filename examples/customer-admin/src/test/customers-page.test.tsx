import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { resetCustomers } from "../lib/customers/mock-data"
import { CustomersPage } from "../pages/customers/page"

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
  resetCustomers()
  toastSuccess.mockClear()
  toastWarning.mockClear()
  toastError.mockClear()
})

describe("CustomersPage", () => {
  it("渲染 KPI 与客户表格行", async () => {
    render(<CustomersPage />)

    expect(await screen.findByText("客户总数")).toBeTruthy()
    expect(await screen.findByText("需重点关注")).toBeTruthy()
    // 「战略客户」既是 KPI 标签也是表格里的等级徽标
    expect((await screen.findAllByText("战略客户")).length).toBeGreaterThan(0)

    expect(await screen.findByText("华东智造有限公司")).toBeTruthy()
    expect(await screen.findByText("云帆物流股份有限公司")).toBeTruthy()
    // 表头齐全：名称 / 等级 / 状态 / 负责人 / 来源 / 更新时间
    expect(screen.getByText("客户名称")).toBeTruthy()
    expect(screen.getByText("负责人")).toBeTruthy()
    expect(screen.getByText("来源")).toBeTruthy()
    expect(screen.getByText("更新时间")).toBeTruthy()
  })

  it("搜索框按名称过滤表格", async () => {
    render(<CustomersPage />)
    await screen.findByText("华东智造有限公司")

    const search = screen.getByPlaceholderText("搜索客户名 / 编号 / 联系人")
    fireEvent.change(search, { target: { value: "云帆" } })

    await waitFor(() => {
      expect(screen.queryByText("华东智造有限公司")).toBeNull()
    })
    expect(screen.getByText("云帆物流股份有限公司")).toBeTruthy()
  })

  it("锁定与已流失客户不可勾选（不进批量集合）", async () => {
    render(<CustomersPage />)

    const locked = await screen.findByRole("checkbox", {
      name: "选择客户 华东智造有限公司（不可改负责人）",
    })
    expect(locked.getAttribute("aria-disabled")).toBe("true")

    const churned = screen.getByRole("checkbox", {
      name: "选择客户 和顺食品供应链（不可改负责人）",
    })
    expect(churned.getAttribute("aria-disabled")).toBe("true")
  })

  it("勾选 → 批量改负责人 → 二次确认 → 提示成功", async () => {
    render(<CustomersPage />)

    const checkbox = await screen.findByRole("checkbox", {
      name: "选择客户 弘远建设工程集团",
    })
    fireEvent.click(checkbox)

    fireEvent.click(await screen.findByText("批量改负责人"))
    // 二次确认弹窗
    expect(await screen.findByText(/批量改负责人（1 个客户）/)).toBeTruthy()
    fireEvent.click(await screen.findByText("确认改负责人"))

    await waitFor(() => {
      expect(toastSuccess).toHaveBeenCalledWith(
        "已把 1 个客户的负责人改为「陈禾」"
      )
    })
  })

  it("没有结果时给出空态引导", async () => {
    render(<CustomersPage />)
    await screen.findByText("华东智造有限公司")

    const search = screen.getByPlaceholderText("搜索客户名 / 编号 / 联系人")
    fireEvent.change(search, { target: { value: "不存在的客户" } })

    expect(await screen.findByText("没有匹配的客户")).toBeTruthy()
    expect(screen.getByText("调整搜索词、状态或等级筛选。")).toBeTruthy()
  })
})
