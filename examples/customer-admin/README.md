# @innate/domain-customer-admin

客户管理台（domain 轨道）：**能单独跑、也能挂进工作台**的同一个插件。

- 轨道 A（domain）：源码在本仓 `examples/customer-admin/`，`gen` 复制到框架仓 `domains/customer-admin/` 打包面，由宿主壳 outlet 挂载。
- 独立形态：`src/standalone/` + `vite.standalone.config.ts`，自带 dev server / 独立构建产物，不依赖宿主壳。

## 路由

| 路由 | 场景 | 职责 |
| ---- | ---- | ---- |
| `/customer-admin/customers` | `workspace-list` | 客户台账：搜索 / 状态 / 等级筛选、KPI、表格、行选批量改负责人 |
| `/customer-admin/customers/new` | 通用页（表单） | 新建客户（`Form` + `Field` + react-hook-form + zod） |
| `/customer-admin/customers/$customerId` | `record-detail` | 单客户全景：摘要 + 风险侧栏 + 跟进时间线 |

## 运行

```bash
# 独立跑（自带 dev server）
pnpm --filter @innate/domain-customer-admin dev:standalone   # http://localhost:4019/customer-admin/customers
pnpm --filter @innate/domain-customer-admin build:standalone

# 挂进工作台（壳 :4020）
bun run cli dev --profile examples-all     # 默认 profile 含本域
bun run cli dev --profile customers        # 只起本域
```

## 结构

- `src/lib/customers/`：`types.ts`（领域类型 + **筛选 / 可分配谓词的单一事实源**）· `mock-data.ts`（内存种子）· `service.ts`（页面唯一数据入口，切真实后端只改这里）
- `src/components/customers/`：表格、批量改负责人弹窗、状态徽章、详情区块、表单
- `design/customer-console/plan.md`：Page Plan（落点、页面清单、批次、逐页验收）

## 口径（示例假设，接真实业务前需确认）

- 状态：洽谈中 / 交付中 / 合作中 / 风险 / 已流失；等级：战略 / 成长 / 普通；来源：转介绍 / 官网留资 / 渠道合作 / 主动拓展
- 待跟进：距上次联系超过 30 天
- 批量改负责人：合同期内锁定（`locked`）与已流失客户不可改，跳过并回报原因
