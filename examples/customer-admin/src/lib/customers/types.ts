/** 客户管理台的领域类型（无 UI 依赖）。 */

/** 客户状态：洽谈中 → 交付中 → 合作中；风险 / 已流失为另两条支线。 */
export const CUSTOMER_STATUSES = [
  "prospect",
  "onboarding",
  "active",
  "risk",
  "churned",
] as const

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number]

export const CUSTOMER_STATUS_LABELS: Readonly<Record<CustomerStatus, string>> = {
  prospect: "洽谈中",
  onboarding: "交付中",
  active: "合作中",
  risk: "风险",
  churned: "已流失",
}

/** 客户等级：决定服务投入与批量动作口径。 */
export const CUSTOMER_LEVELS = ["key", "growth", "standard"] as const

export type CustomerLevel = (typeof CUSTOMER_LEVELS)[number]

export const CUSTOMER_LEVEL_LABELS: Readonly<Record<CustomerLevel, string>> = {
  key: "战略客户",
  growth: "成长客户",
  standard: "普通客户",
}

/** 客户来源。 */
export const CUSTOMER_SOURCES = [
  "referral",
  "website",
  "partner",
  "outbound",
] as const

export type CustomerSource = (typeof CUSTOMER_SOURCES)[number]

export const CUSTOMER_SOURCE_LABELS: Readonly<Record<CustomerSource, string>> = {
  referral: "转介绍",
  website: "官网留资",
  partner: "渠道合作",
  outbound: "主动拓展",
}

/** 可分配的负责人集合（批量改负责人时的口径；接真实后端后由接口下发）。 */
export const CUSTOMER_OWNERS = ["林岚", "周野", "徐然", "陈禾"] as const

export type CustomerOwner = (typeof CUSTOMER_OWNERS)[number]

/** 跟进记录（详情页时间线的一条事件）。 */
export interface CustomerActivity {
  readonly id: string
  /** ISO 时间。 */
  readonly at: string
  readonly event: string
  readonly actor: string
  readonly result: string
}

export interface Customer {
  readonly id: string
  readonly name: string
  readonly contact: string
  readonly email: string
  readonly phone: string
  readonly industry: string
  readonly level: CustomerLevel
  readonly status: CustomerStatus
  readonly owner: string
  readonly source: CustomerSource
  /** 合同金额（元）。 */
  readonly contractValue: number
  /** 最近一次联系时间（ISO）。 */
  readonly lastContactAt: string
  readonly createdAt: string
  readonly updatedAt: string
  /** 合同期内锁定：只读，不允许改负责人。 */
  readonly locked: boolean
  readonly note: string
  readonly activities: readonly CustomerActivity[]
}

/** 距上次联系超过该天数即视为待跟进。 */
export const FOLLOW_UP_DUE_DAYS = 30

/** 距某个 ISO 时间过去了多少天（负数表示未来）。 */
export function daysSince(iso: string, now: Date = new Date()): number {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return 0
  return Math.floor((now.getTime() - then) / 86_400_000)
}

/** 待跟进：最近联系已超过 FOLLOW_UP_DUE_DAYS 天。 */
export function isFollowUpDue(customer: Customer, now: Date = new Date()): boolean {
  return daysSince(customer.lastContactAt, now) > FOLLOW_UP_DUE_DAYS
}

/** 可改负责人：未锁定且未流失。批量选择与批量动作都以它为准。 */
export function isAssignable(customer: Customer): boolean {
  return !customer.locked && customer.status !== "churned"
}

/** 客户筛选条件：status / level / search 之间以 AND 组合。 */
export interface CustomerFilter {
  readonly status?: CustomerStatus
  readonly level?: CustomerLevel
  readonly search?: string
}

/**
 * 筛选谓词的单一事实源：service 的 listCustomers 与列表页的客户端筛选共用它，
 * 避免「接口筛一套、界面筛另一套」。
 */
export function matchesCustomerFilter(
  customer: Customer,
  filter: CustomerFilter
): boolean {
  if (filter.status && customer.status !== filter.status) return false
  if (filter.level && customer.level !== filter.level) return false
  const search = filter.search?.trim().toLowerCase()
  if (search) {
    const haystack = [
      customer.id,
      customer.name,
      customer.contact,
      customer.owner,
      customer.industry,
    ]
      .join(" ")
      .toLowerCase()
    if (!haystack.includes(search)) return false
  }
  return true
}

/** 新建客户的表单输入；id / 状态 / 时间戳由 service 生成。 */
export interface CustomerInput {
  readonly name: string
  readonly contact: string
  readonly email: string
  readonly phone: string
  readonly industry: string
  readonly level: CustomerLevel
  readonly source: CustomerSource
  readonly owner: string
  readonly note: string
}
