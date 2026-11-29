export const DOMAIN_ID = "order-system"

export const BASE_PATH = "/order-system"

export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`
}
