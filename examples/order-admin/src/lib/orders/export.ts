/**
 * 批量导出的领域口径：导出列 + CSV 生成（无 UI 依赖，不碰 DOM）。
 *
 * 导出的行集合由 service 决定（见 ./service.ts 的 exportOrdersCsv）；
 * Blob 下载是浏览器副作用，放在 ../download.ts。
 */

import {
  ORDER_CATEGORY_LABELS,
  ORDER_STATUS_LABELS,
  orderTotal,
  type Order,
} from "./types"

/**
 * 导出列口径（顺序即 CSV 列顺序）。
 *
 * 计划里「导出列口径」标为落地前确认项：需求方未给定时默认取订单列表的可见列，
 * 与页面所见一致（订单号 / 客户 / 状态 / 种类 / 金额 / 更新时间）。
 */
export const ORDER_EXPORT_COLUMNS = [
  "订单号",
  "客户",
  "状态",
  "种类",
  "金额",
  "更新时间",
] as const

/** CSV 字段转义：含逗号 / 引号 / 换行时用双引号包裹，内部引号写成两个。 */
function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** 按 ORDER_EXPORT_COLUMNS 的口径把一笔订单拍平成一行 CSV 记录。 */
export function orderToCsvRow(order: Order): string {
  return [
    order.id,
    order.customer,
    ORDER_STATUS_LABELS[order.status],
    ORDER_CATEGORY_LABELS[order.category],
    // 金额只出数值（不带货币符号），与列表展示的 ¥ 前缀不同，导出侧给表格用的原始值
    orderTotal(order).toFixed(2),
    order.updatedAt.slice(0, 10),
  ]
    .map(csvCell)
    .join(",")
}

/** 生成 CSV 全文（首行表头 + 每笔一行）；空集合时只有表头。 */
export function ordersToCsv(orders: readonly Order[]): string {
  return [
    ORDER_EXPORT_COLUMNS.join(","),
    ...orders.map(orderToCsvRow),
  ].join("\n")
}

/** 导出文件名：orders-YYYYMMDD-HHmm.csv（本地时区）。 */
export function ordersExportFilename(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  const day = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}`
  return `orders-${day}-${time}.csv`
}
