import { describe, expect, it } from "vitest"
import { createRootRoute } from "@tanstack/react-router"
import type { AnyRoute } from "@tanstack/react-router"
import { createStandaloneWebDomainRouter } from "@innate/web-domain"
import { BASE_PATH } from "../lib/base-path"
import { webDomain } from "../web-domain"

describe("customer-admin webDomain", () => {
  it("declares id, app outlet, nav and homeTile", () => {
    expect(webDomain.id).toBe("customer-admin")
    expect(webDomain.enabled).toBe(true)
    expect(webDomain.routes).toHaveLength(1)
    expect(webDomain.routes[0]?.outlet).toBe("app")
    expect(webDomain.capabilities.nav).toMatchObject({
      label: "客户管理",
      path: `${BASE_PATH}/customers`,
    })
    expect(webDomain.capabilities.homeTile).toMatchObject({
      title: "客户管理",
      path: `${BASE_PATH}/customers`,
    })
  })

  it("declares page paths for list, create and detail", () => {
    const layout = webDomain.routes[0]!.factory(
      createRootRoute() as unknown as AnyRoute
    )
    const children = (layout.children ?? []) as {
      options: { path?: string }
    }[]
    const paths = children.map((child) => child.options.path)
    expect(paths).toEqual(
      expect.arrayContaining([
        BASE_PATH,
        `${BASE_PATH}/customers`,
        `${BASE_PATH}/customers/new`,
        `${BASE_PATH}/customers/$customerId`,
      ])
    )
  })

  it("standalone router matches the customers list", async () => {
    const router = createStandaloneWebDomainRouter(webDomain, {
      initialEntries: [`${BASE_PATH}/customers`],
    })
    await router.load()
    expect(router.state.location.pathname).toBe(`${BASE_PATH}/customers`)
    expect(router.state.matches.map((match) => match.routeId)).not.toEqual([])
  })

  it("standalone router matches create and detail pages", async () => {
    for (const path of [
      `${BASE_PATH}/customers/new`,
      `${BASE_PATH}/customers/CUS-2026-0001`,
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
