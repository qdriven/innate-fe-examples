import type {
  Customer,
  CustomerActivity,
  CustomerInput,
  CustomerLevel,
  CustomerSource,
  CustomerStatus,
} from "./types"

/**
 * mock-first 的内存客户仓：service 是唯一入口，页面不直接读这里。
 * 切真实后端时删除本文件，service 改为 fetch。
 */

interface SeedSpec {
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
  readonly contractValue: number
  readonly lastContactAt: string
  readonly createdAt: string
  readonly updatedAt: string
  readonly locked: boolean
  readonly note: string
  readonly activities: readonly CustomerActivity[]
}

const SEED: readonly SeedSpec[] = [
  {
    id: "CUS-2026-0001",
    name: "华东智造有限公司",
    contact: "赵启明",
    email: "zhao.qiming@example.com",
    phone: "021-5566-1024",
    industry: "智能制造",
    level: "key",
    status: "active",
    owner: "林岚",
    source: "referral",
    contractValue: 1_280_000,
    lastContactAt: "2026-11-26T09:20:00.000Z",
    createdAt: "2025-03-11T02:00:00.000Z",
    updatedAt: "2026-11-26T09:20:00.000Z",
    locked: true,
    note: "年度框架协议内，负责人变更需走商务审批。",
    activities: [
      {
        id: "ACT-0001-3",
        at: "2026-11-26T09:20:00.000Z",
        event: "季度业务回顾",
        actor: "林岚",
        result: "确认续约意向，进入年度谈判",
      },
      {
        id: "ACT-0001-2",
        at: "2026-10-30T03:40:00.000Z",
        event: "交付验收",
        actor: "周野",
        result: "二期设备验收通过",
      },
      {
        id: "ACT-0001-1",
        at: "2026-09-18T07:15:00.000Z",
        event: "合同签署",
        actor: "林岚",
        result: "框架协议生效",
      },
    ],
  },
  {
    id: "CUS-2026-0002",
    name: "云帆物流股份有限公司",
    contact: "孙倩",
    email: "sun.qian@example.com",
    phone: "021-6677-2388",
    industry: "物流运输",
    level: "growth",
    status: "onboarding",
    owner: "周野",
    source: "website",
    contractValue: 460_000,
    lastContactAt: "2026-11-24T06:10:00.000Z",
    createdAt: "2026-08-02T01:30:00.000Z",
    updatedAt: "2026-11-24T06:10:00.000Z",
    locked: false,
    note: "官网留资后转入交付，需在双周内完成培训。",
    activities: [
      {
        id: "ACT-0002-2",
        at: "2026-11-24T06:10:00.000Z",
        event: "实施培训",
        actor: "周野",
        result: "完成两场培训，待客户确认验收",
      },
      {
        id: "ACT-0002-1",
        at: "2026-08-05T02:00:00.000Z",
        event: "方案确认",
        actor: "周野",
        result: "确认一期范围与里程碑",
      },
    ],
  },
  {
    id: "CUS-2026-0003",
    name: "北岸生物医药",
    contact: "何雨桐",
    email: "he.yutong@example.com",
    phone: "010-8899-4410",
    industry: "生物医药",
    level: "key",
    status: "risk",
    owner: "徐然",
    source: "partner",
    contractValue: 920_000,
    lastContactAt: "2026-10-12T08:00:00.000Z",
    createdAt: "2025-11-20T03:00:00.000Z",
    updatedAt: "2026-10-12T08:00:00.000Z",
    locked: false,
    note: "对接人换岗，新接口人尚未确认，已 40 天未联系。",
    activities: [
      {
        id: "ACT-0003-1",
        at: "2026-10-12T08:00:00.000Z",
        event: "服务工单升级",
        actor: "徐然",
        result: "工单未闭环，转为风险跟进",
      },
    ],
  },
  {
    id: "CUS-2026-0004",
    name: "弘远建设工程集团",
    contact: "田磊",
    email: "tian.lei@example.com",
    phone: "025-7788-1256",
    industry: "建筑工程",
    level: "standard",
    status: "active",
    owner: "陈禾",
    source: "outbound",
    contractValue: 180_000,
    lastContactAt: "2026-11-20T01:30:00.000Z",
    createdAt: "2026-02-14T02:20:00.000Z",
    updatedAt: "2026-11-20T01:30:00.000Z",
    locked: false,
    note: "常规年度维护客户。",
    activities: [
      {
        id: "ACT-0004-1",
        at: "2026-11-20T01:30:00.000Z",
        event: "年度巡检",
        actor: "陈禾",
        result: "设备巡检完成，无异常",
      },
    ],
  },
  {
    id: "CUS-2026-0005",
    name: "澜途新能源",
    contact: "邵雨薇",
    email: "shao.yuwei@example.com",
    phone: "0571-3322-7781",
    industry: "新能源",
    level: "growth",
    status: "prospect",
    owner: "林岚",
    source: "website",
    contractValue: 320_000,
    lastContactAt: "2026-11-18T05:45:00.000Z",
    createdAt: "2026-11-01T03:10:00.000Z",
    updatedAt: "2026-11-18T05:45:00.000Z",
    locked: false,
    note: "官网留资，等待报价反馈。",
    activities: [
      {
        id: "ACT-0005-1",
        at: "2026-11-18T05:45:00.000Z",
        event: "首次需求沟通",
        actor: "林岚",
        result: "确认预算区间，待出方案",
      },
    ],
  },
  {
    id: "CUS-2026-0006",
    name: "锦程连锁零售",
    contact: "范文博",
    email: "fan.wenbo@example.com",
    phone: "020-3344-9080",
    industry: "连锁零售",
    level: "standard",
    status: "active",
    owner: "周野",
    source: "partner",
    contractValue: 240_000,
    lastContactAt: "2026-11-11T02:05:00.000Z",
    createdAt: "2026-04-08T06:00:00.000Z",
    updatedAt: "2026-11-11T02:05:00.000Z",
    locked: false,
    note: "门店侧系统对接中。",
    activities: [
      {
        id: "ACT-0006-1",
        at: "2026-11-11T02:05:00.000Z",
        event: "门店灰度上线",
        actor: "周野",
        result: "12 家门店灰度完成",
      },
    ],
  },
  {
    id: "CUS-2026-0007",
    name: "启元医疗器械",
    contact: "邓舒然",
    email: "deng.shuran@example.com",
    phone: "027-5566-7712",
    industry: "医疗器械",
    level: "key",
    status: "onboarding",
    owner: "徐然",
    source: "referral",
    contractValue: 1_050_000,
    lastContactAt: "2026-11-25T07:30:00.000Z",
    createdAt: "2026-09-02T01:00:00.000Z",
    updatedAt: "2026-11-25T07:30:00.000Z",
    locked: true,
    note: "合规审查期内，数据权限锁定。",
    activities: [
      {
        id: "ACT-0007-2",
        at: "2026-11-25T07:30:00.000Z",
        event: "合规材料提交",
        actor: "徐然",
        result: "等待合规部门反馈",
      },
      {
        id: "ACT-0007-1",
        at: "2026-09-10T03:20:00.000Z",
        event: "方案确认",
        actor: "徐然",
        result: "确认部署范围",
      },
    ],
  },
  {
    id: "CUS-2026-0008",
    name: "和顺食品供应链",
    contact: "雷子涵",
    email: "lei.zihan@example.com",
    phone: "0371-2299-3344",
    industry: "食品供应链",
    level: "growth",
    status: "churned",
    owner: "陈禾",
    source: "outbound",
    contractValue: 150_000,
    lastContactAt: "2026-07-14T06:20:00.000Z",
    createdAt: "2025-12-03T02:45:00.000Z",
    updatedAt: "2026-09-30T01:00:00.000Z",
    locked: false,
    note: "预算削减，转入流失名单，仅保留年度回访。",
    activities: [
      {
        id: "ACT-0008-1",
        at: "2026-09-30T01:00:00.000Z",
        event: "标记流失",
        actor: "陈禾",
        result: "客户预算削减，停止服务",
      },
    ],
  },
  {
    id: "CUS-2026-0009",
    name: "长风教育科技",
    contact: "许怀安",
    email: "xu.huaian@example.com",
    phone: "0512-6677-1102",
    industry: "教育科技",
    level: "standard",
    status: "prospect",
    owner: "陈禾",
    source: "website",
    contractValue: 90_000,
    lastContactAt: "2026-11-12T09:00:00.000Z",
    createdAt: "2026-10-30T08:30:00.000Z",
    updatedAt: "2026-11-12T09:00:00.000Z",
    locked: false,
    note: "预算未确定，先做 POC。",
    activities: [
      {
        id: "ACT-0009-1",
        at: "2026-11-12T09:00:00.000Z",
        event: "POC 启动",
        actor: "陈禾",
        result: "开通试用环境",
      },
    ],
  },
  {
    id: "CUS-2026-0010",
    name: "同辉半导体",
    contact: "钱思远",
    email: "qian.siyuan@example.com",
    phone: "0512-8899-4417",
    industry: "半导体",
    level: "key",
    status: "active",
    owner: "徐然",
    source: "referral",
    contractValue: 2_400_000,
    lastContactAt: "2026-11-27T02:15:00.000Z",
    createdAt: "2025-06-19T03:30:00.000Z",
    updatedAt: "2026-11-27T02:15:00.000Z",
    locked: true,
    note: "重点客户，合同期内锁定归属。",
    activities: [
      {
        id: "ACT-0010-2",
        at: "2026-11-27T02:15:00.000Z",
        event: "产能规划评审",
        actor: "徐然",
        result: "确认明年扩容计划",
      },
      {
        id: "ACT-0010-1",
        at: "2026-10-15T07:00:00.000Z",
        event: "年度审阅",
        actor: "徐然",
        result: "服务评分优秀",
      },
    ],
  },
  {
    id: "CUS-2026-0011",
    name: "远洋渔业集团",
    contact: "崔楚河",
    email: "cui.chuhe@example.com",
    phone: "0451-7788-9900",
    industry: "海洋渔业",
    level: "standard",
    status: "risk",
    owner: "周野",
    source: "partner",
    contractValue: 110_000,
    lastContactAt: "2026-09-28T04:40:00.000Z",
    createdAt: "2026-01-22T05:10:00.000Z",
    updatedAt: "2026-10-06T01:00:00.000Z",
    locked: false,
    note: "连续两期服务费逾期未付。",
    activities: [
      {
        id: "ACT-0011-1",
        at: "2026-10-06T01:00:00.000Z",
        event: "账期提醒",
        actor: "周野",
        result: "逾期未回复，转风险",
      },
    ],
  },
  {
    id: "CUS-2026-0012",
    name: "星辰文旅集团",
    contact: "常乐瑶",
    email: "chang.leyao@example.com",
    phone: "0891-6677-2231",
    industry: "文旅",
    level: "growth",
    status: "onboarding",
    owner: "林岚",
    source: "referral",
    contractValue: 380_000,
    lastContactAt: "2026-11-22T06:55:00.000Z",
    createdAt: "2026-10-05T02:00:00.000Z",
    updatedAt: "2026-11-22T06:55:00.000Z",
    locked: false,
    note: "旺季前上线，需加快交付节奏。",
    activities: [
      {
        id: "ACT-0012-1",
        at: "2026-11-22T06:55:00.000Z",
        event: "上线联调",
        actor: "林岚",
        result: "联调完成，待压测",
      },
    ],
  },
]

const store: Customer[] = SEED.map((seed) => ({
  id: seed.id,
  name: seed.name,
  contact: seed.contact,
  email: seed.email,
  phone: seed.phone,
  industry: seed.industry,
  level: seed.level,
  status: seed.status,
  owner: seed.owner,
  source: seed.source,
  contractValue: seed.contractValue,
  lastContactAt: seed.lastContactAt,
  createdAt: seed.createdAt,
  updatedAt: seed.updatedAt,
  locked: seed.locked,
  note: seed.note,
  activities: seed.activities,
}))

/** 全部客户（service 内部使用；页面不直接读）。 */
export function findAll(): readonly Customer[] {
  return store
}

/** 恢复种子数据（单测之间隔离状态用）。 */
export function resetCustomers(): void {
  store.length = 0
  store.push(
    ...SEED.map((seed) => ({
      id: seed.id,
      name: seed.name,
      contact: seed.contact,
      email: seed.email,
      phone: seed.phone,
      industry: seed.industry,
      level: seed.level,
      status: seed.status,
      owner: seed.owner,
      source: seed.source,
      contractValue: seed.contractValue,
      lastContactAt: seed.lastContactAt,
      createdAt: seed.createdAt,
      updatedAt: seed.updatedAt,
      locked: seed.locked,
      note: seed.note,
      activities: seed.activities,
    }))
  )
}

export function findById(id: string): Customer | undefined {
  return store.find((customer) => customer.id === id)
}

export function insertCustomer(
  input: CustomerInput,
  now: string,
  id: string
): Customer {
  const created: Customer = {
    id,
    name: input.name,
    contact: input.contact,
    email: input.email,
    phone: input.phone,
    industry: input.industry,
    level: input.level,
    status: "prospect",
    owner: input.owner,
    source: input.source,
    contractValue: 0,
    lastContactAt: now,
    createdAt: now,
    updatedAt: now,
    locked: false,
    note: input.note,
    activities: [
      {
        id: `${id}-ACT-1`,
        at: now,
        event: "创建客户档案",
        actor: input.owner,
        result: "由客户管理台建档",
      },
    ],
  }
  store.unshift(created)
  return created
}

export function replaceCustomer(id: string, next: Customer): void {
  const index = store.findIndex((customer) => customer.id === id)
  if (index >= 0) store[index] = next
}
