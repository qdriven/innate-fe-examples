import { findAll, findById, insertCustomer, replaceCustomer } from "./mock-data"
import {
  isAssignable,
  isFollowUpDue,
  matchesCustomerFilter,
  type Customer,
  type CustomerFilter,
  type CustomerInput,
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

export class CustomerNotFoundError extends Error {
  constructor(id: string) {
    super(`客户 ${id} 不存在`)
    this.name = "CustomerNotFoundError"
  }
}

/** 客户列表：筛选谓词见 types.ts 的 matchesCustomerFilter（与界面共用）。 */
export async function listCustomers(
  filter: CustomerFilter = {}
): Promise<Customer[]> {
  await delay()
  return findAll().filter((customer) => matchesCustomerFilter(customer, filter))
}

export async function getCustomer(id: string): Promise<Customer> {
  await delay()
  const customer = findById(id)
  if (!customer) throw new CustomerNotFoundError(id)
  return customer
}

/** 新建客户：id 自增，初始状态为「洽谈中」，并写入一条建档活动。 */
export async function createCustomer(input: CustomerInput): Promise<Customer> {
  await delay()
  const nextIndex = findAll().length + 1
  const id = `CUS-2026-${String(nextIndex).padStart(4, "0")}`
  return insertCustomer(input, new Date().toISOString(), id)
}

/** 批量改负责人时被跳过的客户及原因。 */
export interface AssignOwnerSkip {
  readonly id: string
  readonly reason: string
}

/** 批量改负责人的结果：已改的客户 + 被跳过的客户。 */
export interface AssignOwnerResult {
  readonly assigned: readonly Customer[]
  readonly skipped: readonly AssignOwnerSkip[]
}

/**
 * 批量改负责人：锁定（合同期内）与已流失的客户跳过并回报原因，不做整批回滚。
 * 可改性判定见 types.ts 的 isAssignable（与界面行选共用同一谓词）。
 */
export async function assignOwner(
  ids: readonly string[],
  owner: string
): Promise<AssignOwnerResult> {
  await delay()
  const assigned: Customer[] = []
  const skipped: AssignOwnerSkip[] = []
  for (const id of new Set(ids)) {
    const customer = findById(id)
    if (!customer) {
      skipped.push({ id, reason: "客户不存在" })
      continue
    }
    if (!isAssignable(customer)) {
      skipped.push({
        id,
        reason: customer.locked ? "合同期内锁定，不可改负责人" : "已流失客户不可改负责人",
      })
      continue
    }
    const updated: Customer = {
      ...customer,
      owner,
      updatedAt: new Date().toISOString(),
    }
    replaceCustomer(id, updated)
    assigned.push(updated)
  }
  return { assigned, skipped }
}

/** dashboard 只读聚合（列表页 KPI）。 */
export interface CustomerStats {
  readonly total: number
  /** 需要重点关注：风险状态 + 超过 30 天未联系。 */
  readonly attention: number
  /** 战略客户数。 */
  readonly keyCustomers: number
}

/** 只读统计聚合：mock-first，切真实后端时换成对应接口，页面零改动。 */
export async function getCustomerStats(
  now: Date = new Date()
): Promise<CustomerStats> {
  await delay()
  const customers = findAll()
  return {
    total: customers.length,
    attention: customers.filter(
      (customer) =>
        customer.status === "risk" || isFollowUpDue(customer, now)
    ).length,
    keyCustomers: customers.filter((customer) => customer.level === "key").length,
  }
}
