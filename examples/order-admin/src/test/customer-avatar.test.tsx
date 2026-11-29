import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import {
  CustomerAvatar,
  customerInitials,
} from "../components/orders/customer-avatar"

describe("customerInitials", () => {
  it("中文客户名取前两字", () => {
    expect(customerInitials("华东智造有限公司")).toBe("华东")
    expect(customerInitials("南州传动科技")).toBe("南州")
  })

  it("拉丁文客户名取各词首字母", () => {
    expect(customerInitials("Acme Corp")).toBe("AC")
    expect(customerInitials("acme")).toBe("A")
  })

  it("空名回落问号，不留空白圆", () => {
    expect(customerInitials("   ")).toBe("?")
  })
})

describe("CustomerAvatar", () => {
  it("渲染缩写兜底头像", () => {
    render(<CustomerAvatar name="华东智造有限公司" />)
    expect(screen.getByText("华东")).toBeTruthy()
  })

  it("头像根节点带 data-slot=avatar", () => {
    const { container } = render(<CustomerAvatar name="临港装备集团" />)
    const avatar = container.querySelector('[data-slot="avatar"]')
    expect(avatar).toBeTruthy()
    expect(avatar?.textContent).toBe("临港")
  })

  it("给了 src 但图未加载时仍显示缩写兜底", () => {
    render(<CustomerAvatar name="Acme Corp" src="https://example.com/a.png" />)
    expect(screen.getByText("AC")).toBeTruthy()
  })
})
