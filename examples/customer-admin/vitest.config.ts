import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

// 双 React 修复（同 order-admin 口径）：@innate/* 经 workspace symlink 到框架仓，
// 框架仓 .pnpm 里有独立一份 react，与本包的 react-dom 不配对，jsdom 里 hooks 断裂。
const LOCAL = fileURLToPath(new URL("./node_modules", import.meta.url))

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^react$/, replacement: `${LOCAL}/react` },
      {
        find: /^react\/jsx-dev-runtime$/,
        replacement: `${LOCAL}/react/jsx-dev-runtime`,
      },
      { find: /^react\/jsx-runtime$/, replacement: `${LOCAL}/react/jsx-runtime` },
      { find: /^react-dom($|\/)/, replacement: `${LOCAL}/react-dom` },
      { find: "@base-ui/utils", replacement: `${LOCAL}/@base-ui/utils` },
    ],
  },
  test: {
    server: {
      deps: {
        inline: [/@base-ui\+/, /@innate[-_/]/],
      },
    },
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    pool: "forks",
    maxWorkers: 2,
    testTimeout: 20000,
  },
})
