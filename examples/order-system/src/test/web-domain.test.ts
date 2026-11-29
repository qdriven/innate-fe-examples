import { describe, expect, it } from "vitest"
import { webDomain } from "../web-domain"
import { BASE_PATH } from "../lib/base-path"

describe("order-system webDomain", () => {
  it("declares id, app outlet, nav and homeTile", () => {
    expect(webDomain.id).toBe("order-system")
    expect(webDomain.enabled).toBe(true)
    expect(webDomain.routes).toHaveLength(1)
    expect(webDomain.routes[0]?.outlet).toBe("app")
    expect(webDomain.capabilities.nav).toMatchObject({
      label: "订单系统",
      path: BASE_PATH,
    })
    expect(webDomain.capabilities.homeTile).toMatchObject({
      title: "订单系统",
      path: BASE_PATH,
    })
  })
})
