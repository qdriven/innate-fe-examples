# Page Plan · 订单系统（新建插件 order-system）

## 落点与参考

- 落点：并入工作台 + 独立运行 —— **用户已确认**（原话「能单独跑也能挂进工作台」；Q1 选 domain 轨道 A）。依据：轨道 A domain 的源码编译进宿主包，登记进 `plugins.registry.yaml` 的 `examples-all` profile 后即挂在壳的侧栏 / 首页；「单独跑」= domain 自带 `dev:standalone` 独立预览（无壳 UI），**不是独立部署产物**——真要单独部署成独立站点需另起 iframe 路线（不在本轮范围）。
- 目标插件：order-system（轨道：domain，包名 `@innate/domain-order-system`）
- 领域参考：examples/order-admin（目录与数据分层：`src/pages`、`src/components/orders`、`src/lib/orders`）
- 场景参考：`packages/scene-catalog/src/scene-views/{dashboard,workspace-list,record-detail}-scene-view.tsx` + `examples/admin-tanstack/src/pages/<scene>/page.tsx`
- 路由前缀：/order-system

## 页面清单

| #   | 路由                          | 场景              | 职责                                | 依赖   | 状态 |
| --- | ----------------------------- | ----------------- | ----------------------------------- | ------ | ---- |
| 1   | /order-system                 | dashboard         | 订单总览：KPI、状态分布、近期订单    | —      | ☐    |
| 2   | /order-system/orders          | workspace-list    | 订单列表：筛选、表格、分页、批量操作 | —      | ☐    |
| 3   | /order-system/orders/new      | reporting-wizard  | 新建订单表单                        | 2      | ☐    |
| 4   | /order-system/orders/:id      | record-detail     | 订单详情：元数据、明细、操作栏      | 2, 3   | ☐    |
| 5   | /order-system/orders/:id/edit | 通用页            | 编辑订单（复用新建的表单组件）       | 3, 4   | ☐    |

## 批次

- 批次 A：1, 2（互不依赖，可并行）
- 批次 B：3（依赖 2 的路由与数据口径）
- 批次 C：4, 5（4 依赖 2/3 的数据形态；5 依赖 3 的表单组件与 4 的数据形态）

> 批次 = 并行分组，**不是验证触发点**。整份计划的**所有行都 ☑ 之后**，
> `fe-page` 才跑一次仓级门禁（`fe-verify` 批次收尾）。中途不跑。

## 逐页验收

- [ ] 1　总览三块齐（KPI 卡 / 状态分布 / 近期订单）；数据取自 service 层，页面不直连 fetch；loading / empty / error 三态都有
- [ ] 2　筛选栏位置与列构成对照 `workspace-list` spec；行选 → 批量入口 → AlertDialog 二次确认三段齐；分页可用
- [ ] 3　表单校验口径集中在一处 schema，页面不重复定义；放弃提交有 AlertDialog 二次确认；只用语义 token
- [ ] 4　详情按「头部 → 元数据网格 → 明细 → 操作栏」四段齐；状态用 Badge；三态齐
- [ ] 5　编辑与新建共用同一套表单组件与校验 schema；保存成功有反馈（Toaster 已挂）

## 待确认 / 假设

- 落点依据见上（用户已确认，未再问）。`order-admin` 仍作为参考实现留在 `examples-all` 里，两插件并存不冲突（id 不同：`order-admin` vs `order-system`）。
- 业务口径未预设：订单状态集合、金额/税费口径、是否需要审批与退款流程 —— 落地前需与需求方确认。
- 计划里的 `:id` 在代码里是 TanStack 的 `$orderId` 路由参数。
- domain 的「单独跑」= `pnpm --filter @innate/domain-order-system dev:standalone` 独立预览（无壳 UI）；若要**单独部署**的独立站点，需另建 iframe 路线（不在本轮范围）。
