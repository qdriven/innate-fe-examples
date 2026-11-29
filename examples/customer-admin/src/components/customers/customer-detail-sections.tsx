import { InfoListCard } from "@innate/scene-catalog/scene-blocks"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@innate/ui"
import {
  CUSTOMER_LEVEL_LABELS,
  CUSTOMER_SOURCE_LABELS,
  CUSTOMER_STATUS_LABELS,
  daysSince,
  isFollowUpDue,
  type Customer,
} from "../../lib/customers/types"

/** 摘要面板：名称、状态、归属、数据边界（record-detail 的 SummaryPanel）。 */
export function CustomerSummaryPanel({ customer }: { customer: Customer }) {
  return (
    <InfoListCard
      title="客户摘要"
      description={`${customer.id} · ${customer.industry}`}
      items={[
        { label: "客户名称", value: customer.name },
        { label: "状态", value: CUSTOMER_STATUS_LABELS[customer.status] },
        { label: "等级", value: CUSTOMER_LEVEL_LABELS[customer.level] },
        { label: "负责人", value: customer.owner },
        { label: "联系人", value: customer.contact },
        { label: "邮箱", value: customer.email },
        { label: "联系电话", value: customer.phone },
        { label: "来源", value: CUSTOMER_SOURCE_LABELS[customer.source] },
        {
          label: "合同金额",
          value: `¥${customer.contractValue.toLocaleString("zh-CN")}`,
        },
        {
          label: "建档时间",
          value: customer.createdAt.slice(0, 10),
        },
        {
          label: "最近联系",
          value: customer.lastContactAt.slice(0, 10),
        },
        { label: "备注", value: customer.note || "—" },
      ]}
    />
  )
}

/**
 * 风险面板：异常、只读策略与跟进情况（record-detail 的 RiskPanel）。
 * 锁定客户显式说明只读边界，不渲染伪可编辑控件。
 */
export function CustomerRiskPanel({ customer }: { customer: Customer }) {
  const days = daysSince(customer.lastContactAt)
  const overdue = isFollowUpDue(customer)

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>风险与只读策略</CardTitle>
        <CardDescription>首屏即可判断「要不要动作」。</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2">
            <span className="text-muted-foreground text-sm">跟进状态</span>
            <span className="text-sm font-medium">
              {overdue ? `已 ${days} 天未联系` : `${days} 天前有联系`}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2">
            <span className="text-muted-foreground text-sm">流失风险</span>
            <span className="text-sm font-medium">
              {customer.status === "risk" ? "高（需优先处理）" : "低"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2">
            <span className="text-muted-foreground text-sm">归属策略</span>
            <span className="text-sm font-medium">
              {customer.locked ? "合同期内锁定" : "可调整"}
            </span>
          </div>
        </div>
        {customer.locked ? (
          <Alert>
            <AlertTitle>只读策略</AlertTitle>
            <AlertDescription>
              该客户处于合同期内锁定状态，负责人与跟进归属不可修改。
            </AlertDescription>
          </Alert>
        ) : null}
        {overdue ? (
          <Alert variant="destructive">
            <AlertTitle>待跟进</AlertTitle>
            <AlertDescription>
              距上次联系已 {days} 天（阈值 30 天），建议尽快回访。
            </AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  )
}

/** 跟进时间线：按时间倒序，列为时间 / 事件 / 操作人 / 结果。 */
export function CustomerTimeline({ customer }: { customer: Customer }) {
  const activities = [...customer.activities].sort((a, b) =>
    b.at.localeCompare(a.at)
  )

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>跟进时间线</CardTitle>
        <CardDescription>按时间倒序，最新事件在上。</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <Empty>
            <EmptyTitle>还没有跟进记录</EmptyTitle>
            <EmptyDescription>
              建档后第一次联系客户，就会在这里留下记录。
            </EmptyDescription>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>时间</TableHead>
                <TableHead>事件</TableHead>
                <TableHead>操作人</TableHead>
                <TableHead>结果</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell className="whitespace-nowrap">
                    {activity.at.slice(0, 10)}
                  </TableCell>
                  <TableCell>{activity.event}</TableCell>
                  <TableCell>{activity.actor}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {activity.result}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
