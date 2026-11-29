export const DOMAIN_ID = "customer-admin"

export const BASE_PATH = "/customer-admin"

/** 把域内路径挂到 `/customer-admin` 前缀下。 */
export function withBasePath(path: string): string {
  if (!path || path === "/") return BASE_PATH
  return path.startsWith("/") ? `${BASE_PATH}${path}` : `${BASE_PATH}/${path}`
}
