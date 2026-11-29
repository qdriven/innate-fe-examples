import { findById } from "./mock-data"
import { orderTotal, type Order } from "./types"

/**
 * 退款单聚合（独立实体）：类型 + 状态机 + mock-first 内存仓。
 *
 * 退款单与订单正交：发起退款**不改动订单 status**，订单仍是原状态，
 * 由退款单自己的状态机推进（pending → succeeded / failed）。
 * service 是唯一入口（见 ./service.ts 的 bulkRefundOrders / requestRefundForOrder），
 * 页面不直接读这里。
 *
 * 口径待确认（计划「待确认 / 假设」）：退款金额上限 / 部分退款 / 审批 / 退款单状态集合。
 * 当前按「按订单金额全额生成退款单、退款单先进待处理」落地。
 */

/** 退款单状态：pending 待处理（可催办）；succeeded / failed 为终态。 */
export const REFUND_STATUSES = ["pending", "succeeded", "failed"] as const

export type RefundStatus = (typeof REFUND_STATUSES)[number]

export const REFUND_STATUS_LABELS: Readonly<Record<RefundStatus, string>> = {
  pending: "待处理",
  succeeded: "已退款",
  failed: "退款失败",
}

/** 退款单状态流转：pending 可流转到 succeeded / failed，两者为终态。 */
export const REFUND_TRANSITIONS: Readonly<
  Record<RefundStatus, readonly RefundStatus[]>
> = {
  pending: ["succeeded", "failed"],
  succeeded: [],
  failed: [],
}

/** 是否仍在待处理（待处理口径的单一谓词，与 isPendingReview 同构）。 */
export function isPendingRefund(status: RefundStatus): boolean {
  return status === "pending"
}

/** 是否可催办：仅待处理退款单可催办（终态已结束，催办无意义）。 */
export function isUrgeableRefund(status: RefundStatus): boolean {
  return isPendingRefund(status)
}

/** 退款单列表筛选条件：status 与 search 以 AND 组合。 */
export interface RefundFilter {
  readonly status?: RefundStatus
  readonly search?: string
}

export interface RefundOrder {
  readonly id: string
  /** 关联订单号。 */
  readonly orderId: string
  readonly customer: string
  /** 退款金额（当前口径：订单金额全额）。 */
  readonly amount: number
  readonly status: RefundStatus
  readonly reason: string
  /** 催办次数（待处理退款单被催办的累计次数）。 */
  readonly urgeCount: number
  /** 最近一次催办时间（未催办为 undefined）。 */
  readonly urgedAt?: string
  readonly createdAt: string
  readonly updatedAt: string
}

// ---------------------------------------------------------------------------
// mock-first 内存退款单仓（切真实后端时删除本段，service 改为 fetch）
// ---------------------------------------------------------------------------

/**
 * 种子退款单：给退款单列表页一个可演示的初始集合（2 笔待处理 + 1 笔已退款）。
 * 刻意避开 ORD-2026-0001 / 0002 —— 既有批量退款用例依赖「该订单尚无退款单」。
 */
const SEED_REFUNDS: readonly {
  id: string
  orderId: string
  reason: string
  status: RefundStatus
  urgeCount: number
  urgedAt?: string
  createdAt: string
  updatedAt: string
}[] = [
  {
    id: "RF-2026-0001",
    orderId: "ORD-2026-0003",
    reason: "客户反馈到货破损",
    status: "pending",
    urgeCount: 0,
    createdAt: "2026-10-21T02:30:00.000Z",
    updatedAt: "2026-10-21T02:30:00.000Z",
  },
  {
    id: "RF-2026-0002",
    orderId: "ORD-2026-0006",
    reason: "客户要求撤销加急单",
    status: "pending",
    urgeCount: 1,
    urgedAt: "2026-10-24T09:00:00.000Z",
    createdAt: "2026-10-23T07:10:00.000Z",
    updatedAt: "2026-10-24T09:00:00.000Z",
  },
  {
    id: "RF-2026-0003",
    orderId: "ORD-2026-0007",
    reason: "重复下单，退还全款",
    status: "succeeded",
    urgeCount: 0,
    createdAt: "2026-10-12T03:20:00.000Z",
    updatedAt: "2026-10-15T06:40:00.000Z",
  },
]

let store: RefundOrder[]
let nextNumber: number

function seedStore(): void {
  store = SEED_REFUNDS.map((spec) => {
    // 金额与客户取订单现值（种子订单固定，避免手写金额与订单漂移）
    const order = findById(spec.orderId)
    return {
      id: spec.id,
      orderId: spec.orderId,
      customer: order?.customer ?? "",
      amount: order ? orderTotal(order) : 0,
      status: spec.status,
      reason: spec.reason,
      urgeCount: spec.urgeCount,
      urgedAt: spec.urgedAt,
      createdAt: spec.createdAt,
      updatedAt: spec.updatedAt,
    }
  })
  nextNumber = SEED_REFUNDS.length + 1
}

seedStore()

export function resetRefunds(): void {
  seedStore()
}

export function findAllRefunds(): RefundOrder[] {
  return [...store]
}

export function findRefundById(id: string): RefundOrder | undefined {
  return store.find((refund) => refund.id === id)
}

export function findRefundByOrderId(orderId: string): RefundOrder | undefined {
  return store.find((refund) => refund.orderId === orderId)
}

function nextRefundId(): string {
  return `RF-2026-${String(nextNumber++).padStart(4, "0")}`
}

/** 为订单生成一张待处理的退款单（金额取订单金额）。 */
export function insertRefund(
  order: Order,
  reason: string,
  now: string
): RefundOrder {
  const refund: RefundOrder = {
    id: nextRefundId(),
    orderId: order.id,
    customer: order.customer,
    amount: orderTotal(order),
    status: "pending",
    reason,
    urgeCount: 0,
    createdAt: now,
    updatedAt: now,
  }
  store = [refund, ...store]
  return refund
}

/** 记一次催办：累加催办次数并刷新催办时间（不改退款单状态）。 */
export function markRefundUrged(
  id: string,
  now: string
): RefundOrder | undefined {
  const target = store.find((refund) => refund.id === id)
  if (!target) return undefined
  const next: RefundOrder = {
    ...target,
    urgeCount: target.urgeCount + 1,
    urgedAt: now,
    updatedAt: now,
  }
  store = store.map((refund) => (refund.id === id ? next : refund))
  return next
}
