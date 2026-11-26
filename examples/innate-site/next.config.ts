import type { NextConfig } from "next";

/** 静态导入 webshell `/plugins/<id>/` 时设 PLUGIN_BASE_PATH=/plugins/innate-site */
const pluginBasePath = process.env.PLUGIN_BASE_PATH || "";

const nextConfig: NextConfig = {
  /* 纯静态导出：产物落在 out/，带 index.html，可直接托管。 */
  output: "export",
  images: { unoptimized: true },
  /* 目录式 URL，静态托管时 /work/ 会落到 /work/index.html。 */
  trailingSlash: true,
  /* 嵌壳时资产与页内链接都挂到 /plugins/innate-site/ 子路径（同 web-showcase）。 */
  ...(pluginBasePath
    ? { basePath: pluginBasePath, assetPrefix: `${pluginBasePath}/` }
    : {}),
};

export default nextConfig;
