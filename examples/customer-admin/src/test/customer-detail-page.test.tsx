import { render, screen } from "@testing-library/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { resetCustomers } from "../lib/customers/mock-data"
import { CustomerDetailPage } from "../pages/customers/[customerId]/page"

const { customerId } = vi.hoisted(() => ({ customerId: { value: "CUS-2026-0001" } }))

vi.mock("../lib/routing", () => ({
  AppLink: ({ href, children }: { href: string; children?: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useParams: () => ({ customerId: customerId.value }),
  useRouter: () => ({ push: vi.fn() }),
}))

beforeEach(() => {
  resetCustomers()
  customerId.value = "CUS-2026-0001"
})

describe("CustomerDetailPage", () => {
  it("首屏双栏：摘要 + 风险，并渲染时间线", async () => {
    render(<CustomerDetailPage />)

    expect(await screen.findByText("客户摘要")).toBeTruthy()
    expect(screen.getByText("风险与只读策略")).toBeTruthy()
    expect(screen.getByText("跟进时间线")).toBeTruthy()

    // 摘要字段（负责人也会出现在时间线的操作人列，故用 getAllByText）
    expect(screen.getByText("负责人")).toBeTruthy()
    expect(screen.getAllByText("林岚").length).toBeGreaterThan(0)
    // 时间线列：时间 / 事件 / 操作人 / 结果
    expect(screen.getByText("季度业务回顾")).toBeTruthy()
    expect(screen.getByText("确认续约意向，进入年度谈判")).toBeTruthy()
  })

  it("锁定客户显式展示只读策略", async () => {
    render(<CustomerDetailPage />)

    expect(await screen.findByText("只读策略")).toBeTruthy()
    expect(screen.getByText("合同期内锁定 · 只读")).toBeTruthy()
  })

  it("客户不存在时给出错误态与重试入口", async () => {
    customerId.value = "CUS-9999"
    render(<CustomerDetailPage />)

    expect(await screen.findByText("客户加载失败")).toBeTruthy()
    expect(screen.getByText("重试")).toBeTruthy()
  })
})
