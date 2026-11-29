import { useState } from "react"
import { RefreshCwIcon } from "lucide-react"
import { toast } from "sonner"
import PageContainer from "@innate/admin-composites/page-container"
import { MetricCards } from "@innate/scene-catalog/scene-blocks"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Skeleton,
} from "@innate/ui"
import { BulkAssignOwnerDialog } from "../../components/customers/bulk-assign-owner-dialog"
import { CustomersTable } from "../../components/customers/customers-table"
import {
  assignOwner,
  getCustomerStats,
  listCustomers,
} from "../../lib/customers/service"
import { CUSTOMER_OWNERS, type Customer } from "../../lib/customers/types"
import { useAsync } from "../../lib/use-async"

function CustomersSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
      <Skeleton className="h-9 w-full max-w-72" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-5 w-40" />
    </div>
  )
}

export function CustomersPage() {
  // 列表与 KPI 一次取回：避免两次异步渲染造成 KPI 与表格口径不一致
  const {
    data,
    loading,
    error,
    reload,
  } = useAsync(async () => {
    const [customers, stats] = await Promise.all([
      listCustomers(),
      getCustomerStats(),
    ])
    return { customers, stats }
  }, [])
  const [bulkTargets, setBulkTargets] = useState<readonly Customer[] | null>(
    null
  )
  const [owner, setOwner] = useState<string>(CUSTOMER_OWNERS[0])
  const [busy, setBusy] = useState(false)

  const handleConfirmAssign = async () => {
    if (!bulkTargets) return
    setBusy(true)
    try {
      const result = await assignOwner(
        bulkTargets.map((customer) => customer.id),
        owner
      )
      if (result.skipped.length > 0) {
        toast.warning(
          `已改 ${result.assigned.length} 个，${result.skipped.length} 个被跳过：${result.skipped
            .map((skip) => `${skip.id}（${skip.reason}）`)
            .join("、")}`
        )
      } else {
        toast.success(
          `已把 ${result.assigned.length} 个客户的负责人改为「${owner}」`
        )
      }
      setBulkTargets(null)
      reload()
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "批量改负责人失败")
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageContainer
      pageTitle="客户管理"
      pageDescription="客户台账：筛选、批量分配与详情下钻。"
    >
      {loading ? (
        <CustomersSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>客户加载失败</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCwIcon data-icon />
              重试
            </Button>
          </div>
        </Alert>
      ) : (
        <div className="flex flex-col gap-4">
          <MetricCards
            items={[
              {
                label: "客户总数",
                value: String(data?.stats.total ?? 0),
                hint: "当前台账内的全部客户",
              },
              {
                label: "需重点关注",
                value: String(data?.stats.attention ?? 0),
                hint: "风险状态或超过 30 天未联系",
              },
              {
                label: "战略客户",
                value: String(data?.stats.keyCustomers ?? 0),
                hint: "重点投入的高价值客户",
              },
            ]}
          />
          <CustomersTable
            customers={data?.customers ?? []}
            onBulkAssign={(targets) => {
              setOwner(targets[0]?.owner ?? CUSTOMER_OWNERS[0])
              setBulkTargets(targets)
            }}
          />
        </div>
      )}
      <BulkAssignOwnerDialog
        customers={bulkTargets}
        owner={owner}
        busy={busy}
        onOwnerChange={setOwner}
        onClose={() => setBulkTargets(null)}
        onConfirm={() => void handleConfirmAssign()}
      />
    </PageContainer>
  )
}
