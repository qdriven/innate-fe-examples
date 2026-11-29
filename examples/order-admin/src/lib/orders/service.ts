import { findAll, findById, insertOrder, replaceOrder } from "./mock-data"
import { ordersExportFilename, ordersToCsv } from "./export"
import {
  findAllRefunds,
  findRefundById,
  findRefundByOrderId,
  insertRefund,
  isPendingRefund,
  markRefundUrged,
  REFUND_STATUS_LABELS,
  type RefundFilter,
  type RefundOrder,
} from "./refunds"
import {
  assertReviewTransition,
  InvalidReviewDecisionError,
  isPendingReview,
  type ReviewDecision,
  REVIEW_STATE_LABELS,
} from "./review"
import {
  isCancellableStatus,
  isRefundableStatus,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS,
  orderTotal,
  type Order,
  type OrderFilter,
  type OrderInput,
  type OrderSkip,
  type OrderStatus,
} from "./types"

/**
 * typed service：页面唯一的数据入口（mock-first，与真实后端同签名）。
 * 切真实后端时把实现换成 fetch，页面零改动。
 */

const LATENCY_MS = 80

function delay(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, LATENCY_MS)
  })
}

export class OrderNotFoundError extends Error {
  constructor(id: string) {
    super(`订单 ${id} 不存在`)
    this.name = "OrderNotFoundError"
  }
}

export class InvalidStatusTransitionError extends Error {
  constructor(id: string, from: OrderStatus, to: OrderStatus) {
    super(
      `订单 ${id} 不能从「${ORDER_STATUS_LABELS[from]}」流转到「${ORDER_STATUS_LABELS[to]}」`
    )
    this.name = "InvalidStatusTransitionError"
  }
}

export async function listOrders(filter: OrderFilter = {}): Promise<Order[]> {
  await delay()
  const search = filter.search?.trim().toLowerCase()
  return findAll().filter((order) => {
    if (filter.status && order.status !== filter.status) return false
    if (filter.category && order.category !== filter.category) return false
    if (
      search &&
      !order.id.toLowerCase().includes(search) &&
      !order.customer.toLowerCase().includes(search)
    ) {
      return false
    }
    return true
  })
}

export async function getOrder(id: string): Promise<Order> {
  await delay()
  const order = findById(id)
  if (!order) throw new OrderNotFoundError(id)
  return order
}

export async function createOrder(input: OrderInput): Promise<Order> {
  await delay()
  return insertOrder(input, new Date().toISOString())
}

export async function updateOrder(
  id: string,
  input: OrderInput
): Promise<Order> {
  await delay()
  const order = findById(id)
  if (!order) throw new OrderNotFoundError(id)
  const next: Order = {
    ...order,
    customer: input.customer,
    category: input.category,
    // 表单不采集 categoryMeta：种类未变时保留原值，换种类则清掉旧种类的字段
    categoryMeta:
      input.categoryMeta ??
      (input.category === order.category ? order.categoryMeta : undefined),
    note: input.note,
    lines: input.lines.map((line, index) => ({
      ...line,
      id: `${id}-L${index + 1}`,
    })),
    updatedAt: new Date().toISOString(),
  }
  replaceOrder(id, next)
  return next
}

export async function transitionOrderStatus(
  id: string,
  next: OrderStatus
): Promise<Order> {
  await delay()
  const order = findById(id)
  if (!order) throw new OrderNotFoundError(id)
  // 审核与状态机的唯一耦合：被拒的草稿不可确认（其余流转互不干扰）
  if (
    order.reviewState === "rejected" &&
    order.status === "draft" &&
    next === "confirmed"
  ) {
    throw new InvalidReviewDecisionError(
      `订单 ${id} 审核未通过${
        order.reviewReason ? `（${order.reviewReason}）` : ""
      }，不可确认`
    )
  }
  if (!ORDER_TRANSITIONS[order.status].includes(next)) {
    throw new InvalidStatusTransitionError(id, order.status, next)
  }
  const updated: Order = {
    ...order,
    status: next,
    updatedAt: new Date().toISOString(),
  }
  replaceOrder(id, updated)
  return updated
}

/** 批量取消时被跳过的订单及原因（供界面给出可感知反馈）。 */
export type BulkCancelSkip = OrderSkip

/** 批量取消结果：成功流转的订单 + 被跳过的订单。 */
export interface BulkCancelResult {
  readonly cancelled: readonly Order[]
  readonly skipped: readonly BulkCancelSkip[]
}

/**
 * 批量取消：可取消的订单流转到 cancelled；
 * 已是终态或已不存在的订单跳过并回报原因，不做整批回滚。
 */
export async function bulkCancelOrders(
  ids: readonly string[]
): Promise<BulkCancelResult> {
  await delay()
  const cancelled: Order[] = []
  const skipped: BulkCancelSkip[] = []
  for (const id of new Set(ids)) {
    const order = findById(id)
    if (!order) {
      skipped.push({ id, reason: "订单不存在" })
      continue
    }
    if (!isCancellableStatus(order.status)) {
      skipped.push({
        id,
        reason: `当前状态「${ORDER_STATUS_LABELS[order.status]}」不可取消`,
      })
      continue
    }
    const updated: Order = {
      ...order,
      status: "cancelled",
      updatedAt: new Date().toISOString(),
    }
    replaceOrder(id, updated)
    cancelled.push(updated)
  }
  return { cancelled, skipped }
}

// ---------------------------------------------------------------------------
// 批量导出（前端 CSV，不打后端）
// ---------------------------------------------------------------------------

/** 批量导出结果：CSV 文本 + 文件名 + 实际导出的订单 + 被跳过的 id。 */
export interface OrderCsvExport {
  readonly filename: string
  readonly csv: string
  readonly exported: readonly Order[]
  readonly skipped: readonly OrderSkip[]
}

/**
 * 批量导出：按 ids 取订单生成 CSV（列口径见 ./export.ts）。
 *
 * 只在内存里拼文本，文件落盘由前端 Blob 完成（不打后端）；
 * 已不存在的 id 跳过并回报原因，不做整批回滚。
 */
export async function exportOrdersCsv(
  ids: readonly string[]
): Promise<OrderCsvExport> {
  await delay()
  const exported: Order[] = []
  const skipped: OrderSkip[] = []
  for (const id of new Set(ids)) {
    const order = findById(id)
    if (!order) {
      skipped.push({ id, reason: "订单不存在" })
      continue
    }
    exported.push(order)
  }
  return {
    filename: ordersExportFilename(),
    csv: ordersToCsv(exported),
    exported,
    skipped,
  }
}

// ---------------------------------------------------------------------------
// 批量退款（生成退款单；订单状态不变）
// ---------------------------------------------------------------------------

/** 批量退款结果：生成的退款单 + 被跳过的订单。 */
export interface BulkRefundResult {
  readonly refunded: readonly RefundOrder[]
  readonly skipped: readonly OrderSkip[]
}

/** 退款相关业务拒绝：不可退款 / 已有退款单。 */
export class RefundError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "RefundError"
  }
}

/**
 * 可退校验的单一出口：返回跳过原因（null = 可退）。
 *
 * 与 UI 的行勾选框、详情页入口共用 `isRefundableStatus`
 * （lib/orders/types.ts），批量退款与单笔退款共用本函数，
 * 避免同一判定写多处。
 */
function refundSkipReason(order: Order): string | null {
  if (!isRefundableStatus(order.status)) {
    return `当前状态「${ORDER_STATUS_LABELS[order.status]}」不可退款`
  }
  if (findRefundByOrderId(order.id)) return "该订单已有退款单"
  return null
}

/**
 * 批量退款：按 ids 为可退订单生成退款单（待处理）。
 *
 * 可退判定复用 `isRefundableStatus`（与 UI 的行勾选框同一谓词）；
 * 已终结的订单、已有退款单的订单、已不存在的订单跳过并回报原因，不做整批回滚。
 */
export async function bulkRefundOrders(
  ids: readonly string[]
): Promise<BulkRefundResult> {
  await delay()
  const refunded: RefundOrder[] = []
  const skipped: OrderSkip[] = []
  const now = new Date().toISOString()
  for (const id of new Set(ids)) {
    const order = findById(id)
    if (!order) {
      skipped.push({ id, reason: "订单不存在" })
      continue
    }
    const reason = refundSkipReason(order)
    if (reason) {
      skipped.push({ id, reason })
      continue
    }
    refunded.push(insertRefund(order, "批量退款", now))
  }
  return { refunded, skipped }
}

// ---------------------------------------------------------------------------
// 退款单（独立实体；退款不改订单 status）
// ---------------------------------------------------------------------------

/**
 * 单笔退款：详情页「申请退款」入口走这里。
 *
 * 订单不存在抛 OrderNotFoundError；不可退 / 已有退款单抛 RefundError
 * （口径与批量退款同一出口 refundSkipReason）。
 */
export async function requestRefundForOrder(
  orderId: string,
  reason: string
): Promise<RefundOrder> {
  await delay()
  const order = findById(orderId)
  if (!order) throw new OrderNotFoundError(orderId)
  const skip = refundSkipReason(order)
  if (skip) throw new RefundError(skip)
  const trimmed = reason.trim()
  return insertRefund(
    order,
    trimmed || "订单退款",
    new Date().toISOString()
  )
}

/** 查订单已有的退款单（详情页入口用；无退款单返回 undefined）。 */
export async function getRefundForOrder(
  orderId: string
): Promise<RefundOrder | undefined> {
  await delay()
  return findRefundByOrderId(orderId)
}

/**
 * 退款单列表：status + search（AND 组合），按创建时间倒序（新建在前）。
 *
 * 筛选口径与订单列表一致（service 支持筛选，页面表格再做客户端筛选）。
 */
export async function listRefunds(
  filter: RefundFilter = {}
): Promise<RefundOrder[]> {
  await delay()
  const search = filter.search?.trim().toLowerCase()
  return findAllRefunds()
    .filter((refund) => {
      if (filter.status && refund.status !== filter.status) return false
      if (
        search &&
        !refund.id.toLowerCase().includes(search) &&
        !refund.orderId.toLowerCase().includes(search) &&
        !refund.customer.toLowerCase().includes(search)
      ) {
        return false
      }
      return true
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** 批量催办结果：已催办的退款单 + 被跳过的退款单。 */
export interface UrgeRefundsResult {
  readonly urged: readonly RefundOrder[]
  readonly skipped: readonly OrderSkip[]
}

/**
 * 批量催办：给待处理退款单记一次催办（催办次数 +1、刷新催办时间；
 * 退款单状态不变，仍由退款单自己的状态机推进）。
 *
 * 非待处理（已退款 / 退款失败）与不存在的退款单跳过并回报原因，不做整批回滚。
 */
export async function urgeRefunds(
  ids: readonly string[]
): Promise<UrgeRefundsResult> {
  await delay()
  const urged: RefundOrder[] = []
  const skipped: OrderSkip[] = []
  const now = new Date().toISOString()
  for (const id of new Set(ids)) {
    const refund = findRefundById(id)
    if (!refund) {
      skipped.push({ id, reason: "退款单不存在" })
      continue
    }
    if (!isPendingRefund(refund.status)) {
      skipped.push({
        id,
        reason: `当前状态「${REFUND_STATUS_LABELS[refund.status]}」不可催办`,
      })
      continue
    }
    const next = markRefundUrged(id, now)
    if (next) urged.push(next)
  }
  return { urged, skipped }
}

// ---------------------------------------------------------------------------
// 审核维度（reviewState 与履约 status 正交；流转规则见 ./review）
// ---------------------------------------------------------------------------

export { InvalidReviewDecisionError }

/** 待审队列：reviewState 为 pending 的订单，按提交时间（updatedAt）升序。 */
export async function listReviewQueue(): Promise<Order[]> {
  await delay()
  return findAll()
    .filter((order) => isPendingReview(order.reviewState))
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
}

/**
 * 提交审核：仅 pending 订单可（重新）提交，刷新提交时间；
 * approved / rejected 为终态，不可重开，抛 InvalidReviewDecisionError。
 */
export async function submitForReview(id: string): Promise<Order> {
  await delay()
  const order = findById(id)
  if (!order) throw new OrderNotFoundError(id)
  if (!isPendingReview(order.reviewState)) {
    throw new InvalidReviewDecisionError(
      `订单 ${id} 已${REVIEW_STATE_LABELS[order.reviewState]}，不可提交审核`
    )
  }
  const updated: Order = {
    ...order,
    updatedAt: new Date().toISOString(),
  }
  replaceOrder(id, updated)
  return updated
}

/**
 * 审核决策：pending → approved / rejected。
 * rejected 必填 reason（去空白后为空即抛），并写入 reviewReason / reviewDecidedAt。
 */
export async function decideReview(
  id: string,
  decision: ReviewDecision,
  reason?: string
): Promise<Order> {
  await delay()
  const order = findById(id)
  if (!order) throw new OrderNotFoundError(id)
  assertReviewTransition(order.reviewState, decision)
  const trimmedReason = reason?.trim()
  if (decision === "rejected" && !trimmedReason) {
    throw new InvalidReviewDecisionError("拒绝审核必须填写原因")
  }
  const updated: Order = {
    ...order,
    reviewState: decision,
    reviewReason: decision === "rejected" ? trimmedReason : undefined,
    reviewDecidedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  replaceOrder(id, updated)
  return updated
}

// ---------------------------------------------------------------------------
// dashboard 只读聚合（getOrderStats）
// ---------------------------------------------------------------------------

export interface OrderStatusCount {
  readonly status: OrderStatus
  readonly count: number
}

/** 按周金额趋势点：weekStart 为该周周一（UTC，YYYY-MM-DD）。 */
export interface OrderWeeklyAmountPoint {
  readonly weekStart: string
  readonly amount: number
}

/** dashboard 聚合口径：总数 / 待审 / 成交额 / 取消率 + 状态分布 + 按周成交金额。 */
export interface OrderStats {
  readonly total: number
  readonly pendingReview: number
  /** 成交额：paid / shipped / completed 订单的金额合计（不含取消）。 */
  readonly revenue: number
  /** 取消率：cancelled / total（0~1，总数为 0 时为 0）。 */
  readonly cancelRate: number
  readonly byStatus: readonly OrderStatusCount[]
  /** 按下单周聚合的成交金额，周一升序、空周补 0（供图表连续 X 轴）。 */
  readonly weeklyAmount: readonly OrderWeeklyAmountPoint[]
}

const REVENUE_STATUSES: readonly OrderStatus[] = [
  "paid",
  "shipped",
  "completed",
]

/** 取 ISO 时间所在周的周一（UTC）。 */
function weekStartOf(iso: string): string {
  const date = new Date(iso)
  const day = date.getUTCDay()
  // 0=周日 归到上一周的周一
  const offset = day === 0 ? -6 : 1 - day
  date.setUTCDate(date.getUTCDate() + offset)
  date.setUTCHours(0, 0, 0, 0)
  return date.toISOString().slice(0, 10)
}

/** 只读统计聚合：mock-first，切真实后端时换成对应接口，页面零改动。 */
export async function getOrderStats(): Promise<OrderStats> {
  await delay()
  const orders = findAll()
  const total = orders.length
  const pendingReview = orders.filter((order) =>
    isPendingReview(order.reviewState)
  ).length
  const revenueOrders = orders.filter((order) =>
    REVENUE_STATUSES.includes(order.status)
  )
  const revenue = revenueOrders.reduce(
    (sum, order) => sum + orderTotal(order),
    0
  )
  const cancelled = orders.filter(
    (order) => order.status === "cancelled"
  ).length
  const byStatus: OrderStatusCount[] = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }))

  const amountByWeek = new Map<string, number>()
  for (const order of revenueOrders) {
    const week = weekStartOf(order.createdAt)
    amountByWeek.set(week, (amountByWeek.get(week) ?? 0) + orderTotal(order))
  }
  const weeklyAmount: OrderWeeklyAmountPoint[] = []
  const weeks = [...amountByWeek.keys()].sort()
  if (weeks.length > 0) {
    const lastWeek = weeks[weeks.length - 1]!
    let cursor = new Date(`${weeks[0]}T00:00:00.000Z`)
    let key = cursor.toISOString().slice(0, 10)
    while (key <= lastWeek) {
      weeklyAmount.push({ weekStart: key, amount: amountByWeek.get(key) ?? 0 })
      cursor.setUTCDate(cursor.getUTCDate() + 7)
      key = cursor.toISOString().slice(0, 10)
    }
  }

  return {
    total,
    pendingReview,
    revenue,
    cancelRate: total === 0 ? 0 : cancelled / total,
    byStatus,
    weeklyAmount,
  }
}
