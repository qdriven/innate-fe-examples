# Page Plan · 订单退款与批量导出

> 产出者：`fe-plan`　　消费与回写者：`fe-page`
> 状态列的 ☐ / ☑ **只由 `fe-page` 在单页轻量验收通过后改**。

## 落点与参考

- 落点：并入工作台（既有插件加页，落点是既有事实，未另问用户；依据见「待确认 / 假设」）
- 目标插件：order-admin（轨道：domain；`examples/order-admin/package.json` → `@innate/domain-order-admin`）
- 领域参考：examples/order-admin（目录与数据分层：`src/pages/`、`src/components/orders/`、`src/lib/orders/`）
- 场景参考：`packages/scene-catalog/src/scene-views/workspace-list-scene-view.tsx` + `examples/admin-tanstack/src/pages/workspace-list/page.tsx`（列表类组件组合）；`packages/scene-catalog/src/scene-views/record-detail-scene-view.tsx` + `examples/admin-tanstack/src/pages/record-detail/page.tsx`（详情类）
- 路由前缀：`/order-admin/orders`（`src/lib/base-path.ts` → `BASE_PATH = "/order-admin"`；`src/web-domain.tsx` 已登记 `/order-admin/orders`、`/order-admin/orders/$orderId`、`/order-admin/orders/new`、`/order-admin/orders/$orderId/edit`、`/order-admin/dashboard`、`/order-admin/review`）
- 二级导航：新增 `/order-admin/refunds` 与 `/order-admin/orders` 同级（对齐既有 `/dashboard`、`/review` 的同级写法），入口走 `addCapability("navItems")`，不改 `shells/webshell/src`

## 页面清单

| #   | 路由                        | 场景            | 职责                                    | 依赖 | 状态 |
| --- | --------------------------- | --------------- | --------------------------------------- | ---- | ---- |
| 1   | `/order-admin/orders`       | workspace-list  | 列表加批量导出（行选 → 批量入口 → 导出） | —    | ☑    |
| 2   | `/order-admin/orders`       | workspace-list  | 列表加批量退款（行选 → 批量入口 → 二次确认 → 生成退款单） | 1    | ☑    |
| 3   | `/order-admin/orders/$orderId` | record-detail | 详情加「申请退款」入口                  | 2    | ☑    |
| 4   | `/order-admin/refunds`      | workspace-list  | 退款单列表（按状态筛选、批量催办）      | 2    | ☑    |

> 1 与 2 同路由但职责、依赖、验收点不同，故拆两行（见 `fe-plan/references/plan-template.md` 末尾说明）。

## 批次

- 批次 A：1（独立，可先做）
- 批次 B：2 → 3, 4（3 与 4 依赖 2 的路由与退款谓词）

> 批次 = 并行分组，**不是验证触发点**。整份计划的**所有行都 ☑ 之后**，
> `fe-page` 才会跑一次仓级门禁（`fe-verify` 批次收尾）。中途不跑。

## 逐页验收

- [x] 1　三段齐：行选（表头复选框 + `indeterminate`）→ 批量入口条（`已选 N 项`）→ 导出；导出范围口径明确（选中集 / 当前筛选结果）；页面不直连 fetch，走 `src/lib/orders/service.ts`；导出用前端 Blob 下载，不打后端
    - 落地口径：导出范围两个口径都做，确认弹窗里显式选择（默认「已选中 N 笔」，可切「当前筛选结果的 M 笔（含分页）」）；导出列取列表可见列（订单号 / 客户 / 状态 / 种类 / 金额 / 更新时间，CSV）——导出列口径原为本计划待确认项，未另问需求方，按此默认落地，需纠正请回改 `src/lib/orders/export.ts` 的 `ORDER_EXPORT_COLUMNS`
    - 行选集合沿用既有 `isCancellableStatus` 口径（终态行不可勾选），故「已选中」口径不含终态订单；要导全量请用「当前筛选结果」口径
- [x] 2　可退谓词收敛在 `src/lib/orders/types.ts` 单一处（与既有 `isCancellableStatus` 同构），UI 与 service 共用；不可退行 Checkbox `disabled` 且带 `aria-label` 说明原因，不进批量集合；二次确认用 `AlertDialog`，列出将操作条目（超 5 条只预览前 5 条）；部分失败用 `toast.warning` 列出被跳过的 id 与原因
    - 落地口径：可退谓词 = `isRefundableStatus`（`REFUNDABLE_STATUSES` = draft / confirmed / paid / shipped），**当前与 `isCancellableStatus` 同集合**——终态（completed / cancelled）既不可取消也不可退款，故行勾选框的 disabled 口径不变（终态行仍禁用、不进批量集合），批量取消零回归；口径待确认项（计划「待确认 / 假设」）：是否已收款才可退 / 部分退款 / 可退金额上限 / 是否需审批——确认后只改 `types.ts` 这一处，UI 与 service 共用同一出口
    - 退款单为独立实体（`src/lib/orders/refunds.ts`：类型 + 状态机 + mock 仓），批量退款**不改订单 status**（退款单先进「待处理」）；同一订单已有退款单时跳过并回报「该订单已有退款单」（部分失败路径 → `toast.warning`）
    - 勾选框文案随之调整：可勾选 = `选择订单 <id>`；不可勾选 = `选择订单 <id>（不可取消、不可退款）`（原「（不可取消）」）；表头复选框 = 「全选可批量操作订单」（原「全选可取消订单」）
    - 本次**未**做 row 4 的退款单列表页：未新增 `listRefunds()` 读接口、未登记 `/order-admin/refunds` 的 `navItems` 二级导航（两者均属 row 4）
- [x] 3　入口在插件内详情页操作区（贴近摘要区），不在壳 JSX 菜单；复用退款谓词，不新写一份判定；detail 三态齐（loading / empty / error）
    - 落地口径：入口 = 详情页「基本信息」摘要卡**下方的操作区**（与状态流转 / 取消订单同组，贴 record-detail spec「主操作贴近摘要区」）；原操作组从明细区上移到摘要区之后，不新增第二个操作区
    - 弹窗 = `src/components/orders/refund-order-dialog.tsx`（Dialog + 退款原因 Textarea）→ `service.requestRefundForOrder(orderId, reason)`；可退判定复用 `isRefundableStatus`，UI 与 service 共用 `service.refundSkipReason` 单一出口
    - 三态：loading 骨架 / error 加载失败 Alert（可重试）/ empty 订单不存在（`OrderNotFoundError` 单独走 empty 分支，不再混进 error）
    - 锁定态显式展示：已有退款单 → 禁用按钮「已有退款单 RF-xxxx（待处理）」；终态订单 → 禁用按钮 + `aria-label` / `title` 说明「当前状态「已完成」不可退款」
    - 退款不改订单 status；成功后同时重载订单与退款单查询，入口随即切成「已有退款单」（重复申请会落到 service 的 `RefundError`「该订单已有退款单」）
- [x] 4　筛选栏位置与分页对照 `packages/scene-specs/workspace-list-scene-spec.md`；三态齐；批量催办有二次确认；入口经 `addCapability("navItems")` 登记，壳侧可见
    - 落地口径：页面 = SceneIntro → 筛选栏（搜索 + 状态 Select）→ 表格 → 分页（10 条/页）；表格列 = 退款单号 / 订单号（跳详情）/ 客户 / 退款金额 / 状态 / 退款原因 / 催办 / 更新时间；筛选态与选择态都在表格组件内部（同 `orders-table`），页面只接批量催办回调并持有确认弹窗
    - 三态：loading 骨架 / error Alert + 重试 / empty（表格内区分「还没有退款单」与「没有匹配的退款单」两种文案）
    - 批量催办：行选（仅待处理可勾选；终态勾选框 `disabled` + `aria-label` 说明「当前状态「已退款」不可催办」）→ 批量入口条「已选 N 项 + 批量催办」→ `AlertDialog` 二次确认（列出条目，超 5 条只预览前 5 条 + 金额合计）→ `service.urgeRefunds`；部分失败用 `toast.warning` 列出被跳过的 id 与原因
    - 催办语义：只记催办痕迹（`urgeCount` +1、`urgedAt` 刷新），**不改退款单 status**；退款单状态仍由自身状态机推进
    - 入口：`src/web-domain.tsx` 注册 `/order-admin/refunds` 路由 + `addCapability("navItems", [...])`。壳的 `collectNavItems` 优先读 `navItems`（有则忽略单条 `nav`），故 `navItems` 必须列全「订单管理 + 退款单」两条，漏一条该入口就不进壳侧栏；域内顶栏 `DomainLayout` 的 NAV_ITEMS 同步加「退款单」（与既有 `/dashboard`、`/review` 同级）
    - mock 仓补了 3 条种子退款单（2 笔待处理 + 1 笔已退款），给列表页一个可演示的初始集合；刻意避开 `ORD-2026-0001` / `ORD-2026-0002`，不影响既有批量退款用例

## 待确认 / 假设

- 落点未另问：order-admin 已登记在 `plugins.registry.yaml` 的 `examples-all` / `domain-two` / `e2e` / `orders` / `pages` 五个 profile（`domains:`，`from: examples/order-admin`），另自带 `src/standalone/` + `vite.standalone.config.ts`（`dev:standalone` / `build:standalone`）可独立部署。按 `fe-plan` §1「已有插件加页 → 落点是既有事实，不用再问」自定：以**并入工作台**为主形态，standalone 仅作独立预览，不是交付形态。请需求方一眼纠正。
- 退款业务口径未预设：可退金额上限 / 是否支持部分退款 / 退款单状态集合 / 是否需要审批 —— 落地前需与需求方确认。若确认需审批，row 4 需增一条 `approval-review` 行（可对照既有 `examples/order-admin/src/pages/review/page.tsx` 与 `src/lib/orders/review.ts` 的状态机写法）。
- 退款单是否独立实体（`src/lib/orders/refunds.ts`）与导出列口径未定，属 `fe-page` 落地前确认项。
  - 已落地（row 2–4）：退款单按**独立实体**做（类型 + 状态机 + mock 仓）；导出列口径取订单列表可见列（`ORDER_EXPORT_COLUMNS`）。退款金额上限 / 部分退款 / 是否需审批仍未确认——确认后只改 `src/lib/orders/types.ts` 的 `isRefundableStatus` 与 `refunds.ts` 的金额口径，UI 与 service 共用同一出口。
