# Page Plan · 客户管理台

## 落点与参考

- 落点：**独立运行 + 并入工作台**（同一插件两种形态）。
  - 依据 1：需求原文「能单独跑也能挂进工作台」——两种落点都要，不是二选一。
  - 依据 2：轨道选 **domain（轨道 A）**。domain 形态同时满足两点——`src/standalone/` + `vite.standalone.config.ts`
    提供独立 dev server 与独立构建产物（`dev:standalone` / `build:standalone`），
    而 domain 本身由 `plugins.registry.yaml` 登记进 profile 后被壳 `gen` 复制到打包面 `domains/<id>`，
    由宿主 outlet 挂载（壳侧栏 / 首页 tile）。参考 `examples/order-admin`（同形态：domain + standalone 双形态）。
  - 依据 3：需求未指定 Next.js / 后端 / 数据库，按 `fe-starter` 默认 TanStack + mock-first service；
    页面形态按 `fe-plan`「已有插件加页 = 既有事实」处理，本插件为新建，落点由需求原文直接指定。
- 目标插件：`customer-admin`（轨道：domain，包名 `@innate/domain-customer-admin`）
- 领域参考：`examples/order-admin`（目录与数据分层：`src/pages` / `src/components/<feature>` / `src/lib/<domain>`）
- 场景参考：
  - 列表：`packages/scene-catalog/src/scene-views/workspace-list-scene-view.tsx` + `examples/admin-tanstack/src/pages/workspace-list/page.tsx`
  - 详情：`packages/scene-catalog/src/scene-views/record-detail-scene-view.tsx` + `examples/admin-tanstack/src/pages/record-detail/page.tsx`
  - 表单：`packages/scene-specs/reporting-wizard-scene-spec.md`（生产列取 `Form`+`Field`+react-hook-form+zod）
- 路由前缀：`/customer-admin`

## 页面清单

| #   | 路由                            | 场景              | 职责                                       | 依赖 | 状态 |
| --- | ------------------------------- | ----------------- | ------------------------------------------ | ---- | ---- |
| 1   | `/customer-admin/customers`     | `workspace-list`  | 客户台账：筛选 / KPI / 表格 / 批量改负责人   | —    | ☑    |
| 2   | `/customer-admin/customers/new` | 通用页（表单）    | 新建客户表单（校验 → 落库 → 跳详情）       | 1    | ☑    |
| 3   | `/customer-admin/customers/$customerId` | `record-detail` | 单客户全景：摘要 + 风险 + 跟进时间线      | 1    | ☑    |

> 第 2 行是**通用页（单屏表单）**，不是 `reporting-wizard`：该 spec 的
> 「Avoid when: 单屏简单表单即可」明确排除单屏表单，且要求 3–7 步步骤条与校验侧栏。
> 组件意图：`Form` + `FormField` + react-hook-form + zod（fe-page/references/scenes.md
> 「向导 / 表单」生产列），单卡片分组 + 底部提交/取消。

## 批次

- 批次 A：1（列表页：路由 + 数据层 + 表格 + 批量操作）
- 批次 B：2、3（依赖 1 的路由前缀与 `lib/customers` 数据层）

> 批次 = 并行分组，**不是验证触发点**。整份计划的**所有行都 ☑ 之后**，
> `fe-page` 才跑一次仓级门禁（`fe-verify` 批次收尾）。中途不跑。

## 逐页验收

- [x] 1　筛选（搜索 + 状态 + 等级）+ KPI（≤3）+ 表格（名称/等级/状态/负责人/金额/最近联系/来源/更新时间）齐；
      行选 → 批量改负责人 → `AlertDialog` 二次确认三段齐；不可操作行（锁定 / 已流失）不进批量集合；
      loading / empty / error 三态齐；页面不直连 fetch（数据只走 `lib/customers/service`）
      —— 证据：`src/test/customers-page.test.tsx`（5 例，全绿）
- [x] 2　表单走 `Form` + `Field` + react-hook-form + zod，必填项有中文报错；
      提交成功后跳详情页并 toast；取消返回列表
      —— 证据：`src/test/customer-form.test.tsx`（4 例，全绿）+ `src/pages/customers/new/page.tsx`（toast + 跳详情）
- [x] 3　首屏双栏（摘要 + 风险）+ 全宽时间线（时间倒序，列：时间 / 事件 / 操作人 / 结果）；
      锁定客户显式展示只读态，不渲染伪可编辑控件；loading / error / empty（无跟进记录）三态齐
      —— 证据：`src/test/customer-detail-page.test.tsx`（3 例，全绿）
- [x] 4　`dev:standalone` 单独起服务可访问 `/customer-admin/customers`；`pnpm dev` 后壳侧栏 / 首页 tile 可见入口
      —— 证据：独立 dev server `:4019` 返回 200（`/` 与 `/customer-admin/customers`）、`vite build` 产物包含页面文案；
      `cli gen --profile examples-all` 把本域写进壳接缝（`shells/webshell/src/gen/modules.gen.ts` 含 `customer-admin`），
      壳 `:4020/customer-admin/customers` 返回 200，壳内 vite 编译出的 `web-domain` 模块含 nav 能力「客户管理」

## 待确认 / 假设

- 落点依据见上：需求原文要求「能单独跑也能挂进工作台」，故两形态同时交付。
- 业务口径未预设，以下为示例假设（落地后由需求方纠正）：
  - 客户状态集合：洽谈中 / 交付中 / 合作中 / 风险 / 已流失；等级：战略 / 成长 / 普通；来源：转介绍 / 官网留资 / 渠道合作 / 主动拓展。
  - 「待跟进」口径：距上次联系超过 30 天。
  - 批量改负责人口径：合同期内锁定（`locked`）与已流失客户不可改，跳过并回报原因。
  - 负责人集合为示例枚举（`CUSTOMER_OWNERS`），接真实后端后由接口下发。
- 数据为 mock-first（内存仓 + service 延迟），切真实后端时只替换 `lib/customers/service.ts` 实现，页面零改动。
- 已知仓级阻塞（非本需求引入）：`pnpm typecheck` 在 `examples/web-showcase` 报 `asChild` 类型错误，
  来自工作区中他人进行中的改动（`examples/web-showcase/src/components/blocks/drawer-demo.tsx`），本包 typecheck / lint / test 均通过。
