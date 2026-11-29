import { toast } from "sonner"
import PageContainer from "@innate/admin-composites/page-container"
import { CustomerForm } from "../../../components/customers/customer-form"
import { createCustomer } from "../../../lib/customers/service"
import { useRouter } from "../../../lib/routing"

export function CustomerCreatePage() {
  const router = useRouter()

  const handleSubmit = async (
    input: Parameters<typeof createCustomer>[0]
  ): Promise<void> => {
    const customer = await createCustomer(input)
    toast.success(`客户 ${customer.name} 已建档`)
    router.push(`/customers/${customer.id}`)
  }

  return (
    <PageContainer
      pageTitle="新建客户"
      pageDescription="建档后初始状态为「洽谈中」，可在详情页继续跟进。"
    >
      <CustomerForm
        onSubmit={handleSubmit}
        onCancel={() => router.push("/customers")}
      />
    </PageContainer>
  )
}
