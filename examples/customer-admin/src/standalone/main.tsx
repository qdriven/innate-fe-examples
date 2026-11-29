import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "@tanstack/react-router"
import { ThemeProvider } from "@innate/ui"
import { createStandaloneWebDomainRouter } from "@innate/web-domain"
import { webDomain } from "../web-domain"
import "../globals.css"

/**
 * 独立运行入口：自带 dev server / 独立构建产物，不依赖宿主壳。
 * 用 browser history，深链接可直接访问（`/customer-admin/customers`）。
 */
const router = createStandaloneWebDomainRouter(webDomain, {
  history: "browser",
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>
)
