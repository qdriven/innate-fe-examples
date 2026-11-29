import { describe, expect, it } from "vitest"
import { createRootRoute } from "@tanstack/react-router"
import type { AnyRoute } from "@tanstack/react-router"
import { collectNavItems, createStandaloneWebDomainRouter } from "@innate/web-domain"
import { BASE_PATH } from "../lib/base-path"
import { webDomain } from "../web-domain"

describe("order-admin webDomain", () => {
  it("declares id, app outlet, nav and homeTile", () => {
    expect(webDomain.id).toBe("order-admin")
    expect(webDomain.enabled).toBe(true)
    expect(webDomain.routes).toHaveLength(1)
    expect(webDomain.routes[0]?.outlet).toBe("app")
    expect(webDomain.capabilities.nav).toMatchObject({
      label: "订单管理",
      path: `${BASE_PATH}/orders`,
    })
    expect(webDomain.capabilities.homeTile).toMatchObject({
      title: "订单管理",
      path: `${BASE_PATH}/orders`,
    })
  })

  it("declares page paths for orders, dashboard, review and refunds", () => {
    // routes 只记录 outlet 挂载点，页面路径在工厂产出的布局子树里
    const layout = webDomain.routes[0]!.factory(
      createRootRoute() as unknown as AnyRoute
    )
    const children = (layout.children ?? []) as {
      options: { path?: string }
    }[]
    const paths = children.map((child) => child.options.path)
    expect(paths).toEqual(
      expect.arrayContaining([
        `${BASE_PATH}/orders`,
        `${BASE_PATH}/orders/new`,
        `${BASE_PATH}/orders/$orderId`,
        `${BASE_PATH}/orders/$orderId/edit`,
        `${BASE_PATH}/dashboard`,
        `${BASE_PATH}/review`,
        `${BASE_PATH}/refunds`,
      ])
    )
  })

  it("navItems 登记壳侧可见的两个入口（订单管理 + 退款单）", () => {
    expect(webDomain.capabilities.navItems).toEqual([
      expect.objectContaining({
        label: "订单管理",
        path: `${BASE_PATH}/orders`,
      }),
      expect.objectContaining({
        label: "退款单",
        path: `${BASE_PATH}/refunds`,
      }),
    ])
  })

  it("壳侧 collectNavItems 能收出两条入口（navItems 优先于单条 nav）", () => {
    // 壳的 registry 直接用 collectNavItems 的结果渲染侧栏
    const items = collectNavItems([webDomain])
    expect(items.map((item) => item.path)).toEqual([
      `${BASE_PATH}/orders`,
      `${BASE_PATH}/refunds`,
    ])
    expect(items.map((item) => item.domainId)).toEqual([
      "order-admin",
      "order-admin",
    ])
  })

  it("standalone router matches the orders list", async () => {
    const router = createStandaloneWebDomainRouter(webDomain, {
      initialEntries: [`${BASE_PATH}/orders`],
    })
    await router.load()
    expect(router.state.location.pathname).toBe(`${BASE_PATH}/orders`)
    expect(router.state.matches.map((match) => match.routeId)).not.toEqual([])
  })

  it("standalone router matches dashboard, review and refunds", async () => {
    for (const path of [
      `${BASE_PATH}/dashboard`,
      `${BASE_PATH}/review`,
      `${BASE_PATH}/refunds`,
    ]) {
      const router = createStandaloneWebDomainRouter(webDomain, {
        initialEntries: [path],
      })
      await router.load()
      expect(router.state.location.pathname).toBe(path)
      expect(router.state.matches.map((match) => match.routeId)).not.toEqual([])
    }
  })
})
