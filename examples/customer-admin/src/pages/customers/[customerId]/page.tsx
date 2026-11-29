import { ArrowLeftIcon, RefreshCwIcon } from "lucide-react"
import PageContainer from "@innate/admin-composites/page-container"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Skeleton,
} from "@innate/ui"
import {
  CustomerRiskPanel,
  CustomerSummaryPanel,
  CustomerTimeline,
} from "../../../components/customers/customer-detail-sections"
import { CustomerStatusBadge } from "../../../components/customers/customer-status-badge"
import { getCustomer } from "../../../lib/customers/service"
import { useParams, useRouter } from "../../../lib/routing"
import { useAsync } from "../../../lib/use-async"

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}

export function CustomerDetailPage() {
  const { customerId } = useParams()
  const router = useRouter()
  const {
    data: customer,
    loading,
    error,
    reload,
  } = useAsync(() => getCustomer(customerId), [customerId])

  return (
    <PageContainer
      pageTitle={customer ? customer.name : "客户详情"}
      pageDescription={customer ? customer.id : undefined}
      pageHeaderAction={
        <Button variant="ghost" onClick={() => router.push("/customers")}>
          <ArrowLeftIcon data-icon />
          返回列表
        </Button>
      }
    >
      {loading ? (
        <DetailSkeleton />
      ) : error || !customer ? (
        <Alert variant="destructive">
          <AlertTitle>客户加载失败</AlertTitle>
          <AlertDescription>
            {error?.message ?? `客户 ${customerId} 不存在`}
          </AlertDescription>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCwIcon data-icon />
              重试
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/customers")}
            >
              返回列表
            </Button>
          </div>
        </Alert>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <CustomerStatusBadge status={customer.status} />
            {customer.locked ? (
              <span className="text-muted-foreground text-xs">
                合同期内锁定 · 只读
              </span>
            ) : null}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr]">
            <CustomerSummaryPanel customer={customer} />
            <CustomerRiskPanel customer={customer} />
          </div>
          <CustomerTimeline customer={customer} />
        </div>
      )}
    </PageContainer>
  )
}
