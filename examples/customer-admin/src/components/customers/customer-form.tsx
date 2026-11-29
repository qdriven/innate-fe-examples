import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@innate/ui"
import {
  CUSTOMER_LEVELS,
  CUSTOMER_LEVEL_LABELS,
  CUSTOMER_OWNERS,
  CUSTOMER_SOURCES,
  CUSTOMER_SOURCE_LABELS,
  type CustomerInput,
  type CustomerLevel,
  type CustomerSource,
} from "../../lib/customers/types"

/**
 * Select 的「值 → 标签」映射：Base UI 的 SelectValue 不给 items 时会直接渲染
 * 原始 value（界面上露出 "key" / "referral"），所以标签必须显式提供。
 */
const LEVEL_ITEMS: Record<string, string> = Object.fromEntries(
  CUSTOMER_LEVELS.map((value) => [value, CUSTOMER_LEVEL_LABELS[value]])
)

const SOURCE_ITEMS: Record<string, string> = Object.fromEntries(
  CUSTOMER_SOURCES.map((value) => [value, CUSTOMER_SOURCE_LABELS[value]])
)

const OWNER_ITEMS: Record<string, string> = Object.fromEntries(
  CUSTOMER_OWNERS.map((value) => [value, value])
)

const customerFormSchema = z.object({
  name: z.string().min(1, "请填写客户名称"),
  contact: z.string().min(1, "请填写联系人"),
  email: z
    .string()
    .min(1, "请填写邮箱")
    .refine(
      (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "邮箱格式不正确"
    ),
  phone: z.string().min(1, "请填写联系电话"),
  industry: z.string().min(1, "请填写所属行业"),
  level: z.enum(CUSTOMER_LEVELS, "请选择客户等级"),
  source: z.enum(CUSTOMER_SOURCES, "请选择客户来源"),
  owner: z.string().min(1, "请选择负责人"),
  note: z.string(),
})

type CustomerFormValues = z.input<typeof customerFormSchema>
type CustomerFormOutput = z.output<typeof customerFormSchema>

function toFormValues(): CustomerFormValues {
  return {
    name: "",
    contact: "",
    email: "",
    phone: "",
    industry: "",
    level: "standard",
    source: "website",
    owner: CUSTOMER_OWNERS[0],
    note: "",
  }
}

/** 新建客户表单：Form + Field + react-hook-form + zod（reporting-wizard 生产列）。 */
export function CustomerForm({
  submitLabel = "创建客户",
  onSubmit,
  onCancel,
}: {
  submitLabel?: string
  onSubmit: (input: CustomerInput) => Promise<void>
  onCancel?: () => void
}) {
  const form = useForm<CustomerFormValues, unknown, CustomerFormOutput>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: toFormValues(),
  })

  const submit = form.handleSubmit(async (values) => {
    await onSubmit({
      name: values.name.trim(),
      contact: values.contact.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      industry: values.industry.trim(),
      level: values.level as CustomerLevel,
      source: values.source as CustomerSource,
      owner: values.owner,
      note: values.note.trim(),
    })
  })

  return (
    <Form {...form}>
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <Card size="sm">
          <CardHeader>
            <CardTitle>客户信息</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>客户名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例：华东智造有限公司" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>联系人</FormLabel>
                  <FormControl>
                    <Input placeholder="对接人姓名" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>邮箱</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>联系电话</FormLabel>
                  <FormControl>
                    <Input placeholder="例：021-5566-1024" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="industry"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>所属行业</FormLabel>
                  <FormControl>
                    <Input placeholder="例：智能制造" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>客户等级</FormLabel>
                  <Select
                    items={LEVEL_ITEMS}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CUSTOMER_LEVELS.map((value) => (
                        <SelectItem key={value} value={value}>
                          {CUSTOMER_LEVEL_LABELS[value]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>客户来源</FormLabel>
                  <Select
                    items={SOURCE_ITEMS}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CUSTOMER_SOURCES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {CUSTOMER_SOURCE_LABELS[value]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="owner"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>负责人</FormLabel>
                  <Select
                    items={OWNER_ITEMS}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CUSTOMER_OWNERS.map((value) => (
                        <SelectItem key={value} value={value}>
                          {value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>备注</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="选填：背景、诉求、注意事项"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          {onCancel ? (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={form.formState.isSubmitting}
            >
              取消
            </Button>
          ) : null}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
