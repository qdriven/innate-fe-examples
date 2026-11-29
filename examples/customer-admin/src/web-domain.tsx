import { createRoute, redirect } from "@tanstack/react-router"
import type { AnyRoute } from "@tanstack/react-router"
import type { ReactElement } from "react"
import { createWebDomain } from "@innate/web-domain"
import { DomainLayout } from "./components/domain-layout"
import { BASE_PATH, DOMAIN_ID } from "./lib/base-path"
import { CustomersPage } from "./pages/customers/page"
import { CustomerCreatePage } from "./pages/customers/new/page"
import { CustomerDetailPage } from "./pages/customers/[customerId]/page"

function pageRoute(
  parent: AnyRoute,
  path: string,
  component: () => ReactElement | null
) {
  return createRoute({
    getParentRoute: () => parent,
    path,
    component,
  })
}

/**
 * 客户管理台 domain（轨道 A）：与宿主壳同一棵 React 树，
 * 侧栏入口由 nav capability 提供，二级导航由域内 DomainLayout 自管。
 * 独立运行形态见 src/standalone/（dev:standalone）。
 */
export const webDomain = createWebDomain(DOMAIN_ID)
  .addRoute("app", (parent: AnyRoute) => {
    const layout = createRoute({
      getParentRoute: () => parent,
      id: "_customer-admin",
      component: DomainLayout,
    })

    const index = createRoute({
      getParentRoute: () => layout,
      path: BASE_PATH,
      beforeLoad: () => {
        throw redirect({ href: `${BASE_PATH}/customers` })
      },
    })

    return layout.addChildren([
      index,
      pageRoute(layout, `${BASE_PATH}/customers`, CustomersPage),
      pageRoute(layout, `${BASE_PATH}/customers/new`, CustomerCreatePage),
      pageRoute(layout, `${BASE_PATH}/customers/$customerId`, CustomerDetailPage),
    ] as never) as unknown as AnyRoute
  })
  .addCapability("nav", {
    label: "客户管理",
    path: `${BASE_PATH}/customers`,
    // 只用壳侧已映射的 lucide 名（shell-nav.ts 的 NAV_ICONS），否则退化成 Plug
    icon: "LayoutGrid",
    order: 37,
  })
  .addCapability("homeTile", {
    title: "客户管理",
    description: "客户台账：筛选、批量分配负责人与单客户跟进详情。",
    path: `${BASE_PATH}/customers`,
    order: 37,
  })
  .build()
