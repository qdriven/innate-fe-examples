import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CustomerForm } from "../components/customers/customer-form"

describe("CustomerForm", () => {
  it("必填项缺失时阻止提交并给出中文报错", async () => {
    const onSubmit = vi.fn()
    render(<CustomerForm onSubmit={onSubmit} />)

    fireEvent.click(screen.getByRole("button", { name: "创建客户" }))

    expect(await screen.findByText("请填写客户名称")).toBeTruthy()
    expect(screen.getByText("请填写联系人")).toBeTruthy()
    expect(screen.getByText("请填写邮箱")).toBeTruthy()
    expect(screen.getByText("请填写联系电话")).toBeTruthy()
    expect(screen.getByText("请填写所属行业")).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("邮箱格式不对时报错", async () => {
    const onSubmit = vi.fn()
    render(<CustomerForm onSubmit={onSubmit} />)

    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "not-an-email" },
    })
    fireEvent.click(screen.getByRole("button", { name: "创建客户" }))

    expect(await screen.findByText("邮箱格式不正确")).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("填写合法值后提交映射为 CustomerInput", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CustomerForm onSubmit={onSubmit} />)

    fireEvent.change(screen.getByPlaceholderText("例：华东智造有限公司"), {
      target: { value: " 测试客户 " },
    })
    fireEvent.change(screen.getByPlaceholderText("对接人姓名"), {
      target: { value: "张三" },
    })
    fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
      target: { value: "zhangsan@example.com" },
    })
    fireEvent.change(screen.getByPlaceholderText("例：021-5566-1024"), {
      target: { value: "021-0000-0000" },
    })
    fireEvent.change(screen.getByPlaceholderText("例：智能制造"), {
      target: { value: "制造业" },
    })
    fireEvent.click(screen.getByRole("button", { name: "创建客户" }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
    expect(onSubmit).toHaveBeenCalledWith({
      name: "测试客户",
      contact: "张三",
      email: "zhangsan@example.com",
      phone: "021-0000-0000",
      industry: "制造业",
      level: "standard",
      source: "website",
      owner: "林岚",
      note: "",
    })
  })

  it("取消按钮回调 onCancel", () => {
    const onCancel = vi.fn()
    render(<CustomerForm onSubmit={vi.fn()} onCancel={onCancel} />)

    fireEvent.click(screen.getByRole("button", { name: "取消" }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
