/**
 * 订单导出（CSV）：纯函数只负责拼内容，DOM 适配只负责触发下载。
 *
 * 口径：一行一笔订单的**订单级快照**（金额取行合计，明细只给行数），
 * 不展开明细行——展开会让一张表变成多行同号订单，表格端反而难用。
 */

import {
  ORDER_CATEGORY_LABELS,
  ORDER_STATUS_LABELS,
  orderTotal,
  type Order,
} from "./types"

/** CSV 表头（顺序即列顺序）。 */
export const ORDERS_CSV_HEADERS = [
  "订单号",
  "客户",
  "状态",
  "种类",
  "金额",
  "明细行数",
  "创建时间",
  "更新时间",
] as const

/** Excel 打开 UTF-8 CSV 需要 BOM，否则中文乱码。 */
const UTF8_BOM = "\uFEFF"

/** RFC 4180 转义：含逗号 / 引号 / 换行时用双引号包裹，内部引号翻倍。 */
function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

/**
 * 拼出订单 CSV（纯函数，无 DOM 依赖，便于单测）。
 *
 * 行分隔符用 CRLF（RFC 4180），Excel / Numbers 都能正确断行。
 */
export function buildOrdersCsv(orders: readonly Order[]): string {
  const lines = orders.map((order) =>
    [
      order.id,
      order.customer,
      ORDER_STATUS_LABELS[order.status],
      ORDER_CATEGORY_LABELS[order.category],
      orderTotal(order).toFixed(2),
      String(order.lines.length),
      order.createdAt,
      order.updatedAt,
    ]
      .map(csvCell)
      .join(",")
  )
  return [ORDERS_CSV_HEADERS.join(","), ...lines].join("\r\n")
}

/** 导出文件名：orders-YYYYMMDD-HHmm.csv（本地时间）。 */
export function ordersCsvFilename(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  const stamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
  ].join("")
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}`
  return `orders-${stamp}-${time}.csv`
}

/**
 * 触发浏览器下载 CSV，返回导出的订单笔数。
 *
 * 与 buildOrdersCsv 分开：单测只覆盖纯拼装，DOM 副作用留在这一层。
 */
export function downloadOrdersCsv(
  orders: readonly Order[],
  filename: string = ordersCsvFilename()
): number {
  const blob = new Blob([UTF8_BOM + buildOrdersCsv(orders)], {
    type: "text/csv;charset=utf-8",
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
  return orders.length
}
