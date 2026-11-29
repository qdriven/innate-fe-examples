import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const pkgDir = path.dirname(fileURLToPath(import.meta.url))

/**
 * 独立运行形态：自带 dev server / 独立构建产物，不依赖宿主壳。
 * 端口 4019（本仓 4010–4022 已占用区间内未被使用）。
 */
export default defineConfig({
  root: path.join(pkgDir, "src/standalone"),
  plugins: [tailwindcss(), react()],
  server: { port: 4019, strictPort: true },
  preview: { port: 4019, strictPort: true },
  build: {
    outDir: path.join(pkgDir, "dist-standalone"),
    emptyOutDir: true,
  },
})
