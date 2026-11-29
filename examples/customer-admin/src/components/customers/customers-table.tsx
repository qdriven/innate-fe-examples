import { useCallback, useMemo, useState } from "react"
import type { ReactNode } from "react"
import {
  type Column,
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  PlusIcon,
  SearchIcon,
  UserRoundCogIcon,
} from "lucide-react"
import {
  Badge,
  Button,
  Checkbox,
  Empty,
  EmptyDescription,
  EmptyTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@innate/ui"
import { AppLink, useRouter } from "../../lib/routing"
import {
  CUSTOMER_LEVELS,
  CUSTOMER_LEVEL_LABELS,
  CUSTOMER_SOURCE_LABELS,
  CUSTOMER_STATUSES,
  CUSTOMER_STATUS_LABELS,
  daysSince,
  isAssignable,
  isFollowUpDue,
  matchesCustomerFilter,
  type Customer,
  type CustomerLevel,
  type CustomerStatus,
} from "../../lib/customers/types"
import { CustomerStatusBadge } from "./customer-status-badge"

/**
 * 筛选 Select 的「值 → 标签」映射：Base UI 的 SelectValue 不给 items 映射时
 * 渲染的是原始 value（界面上会直接露出 "all" / "active"），所以标签必须显式提供。
 */
const STATUS_FILTER_ITEMS: Record<string, ReactNode> = {
  all: "全部状态",
  ...Object.fromEntries(
    CUSTOMER_STATUSES.map((status) => [status, CUSTOMER_STATUS_LABELS[status]])
  ),
}

const LEVEL_FILTER_ITEMS: Record<string, ReactNode> = {
  all: "全部等级",
  ...Object.fromEntries(
    CUSTOMER_LEVELS.map((level) => [level, CUSTOMER_LEVEL_LABELS[level]])
  ),
}

function SortableHeader({
  column,
  title,
}: {
  column: Column<Customer, unknown>
  title: string
}) {
  const sorted = column.getIsSorted()
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2.5 h-8 gap-1"
      onClick={column.getToggleSortingHandler()}
    >
      {title}
      {sorted === "asc" ? (
        <ArrowUpIcon data-icon />
      ) : sorted === "desc" ? (
        <ArrowDownIcon data-icon />
      ) : (
        <ArrowUpDownIcon className="opacity-50" data-icon />
      )}
    </Button>
  )
}

export function CustomersTable({
  customers,
  onBulkAssign,
}: {
  customers: readonly Customer[]
  /** 有选中项时出现的批量入口回调（页面持有确认弹窗）。 */
  onBulkAssign: (customers: readonly Customer[]) => void
}) {
  // TanStack Table 返回可变闭包，跳过 React Compiler 记忆化（同 order-admin 口径）
  "use no memo"

  const router = useRouter()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<CustomerStatus | "all">("all")
  const [level, setLevel] = useState<CustomerLevel | "all">("all")
  const [sorting, setSorting] = useState<SortingState>([])
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    () => new Set<string>()
  )

  const toggleOne = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  const toggleMany = useCallback((ids: readonly string[], checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const id of ids) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }, [])

  // 筛选谓词与 service 共用（lib/customers/types.ts 的 matchesCustomerFilter）
  const data = useMemo(
    () =>
      customers.filter((customer) =>
        matchesCustomerFilter(customer, {
          status: status === "all" ? undefined : status,
          level: level === "all" ? undefined : level,
          search,
        })
      ),
    [customers, level, search, status]
  )

  // 锁定 / 已流失的客户不可改负责人，不计入批量选择（选择后状态变化也会自动掉出）
  const selectedCustomers = useMemo(
    () =>
      customers.filter(
        (customer) => selectedIds.has(customer.id) && isAssignable(customer)
      ),
    [customers, selectedIds]
  )

  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => {
          // 全选口径 = 当前筛选结果里的可选项（跨页），不是当页行
          const selectableIds = table
            .getPrePaginationRowModel()
            .rows.filter((row) => isAssignable(row.original))
            .map((row) => row.original.id)
          const allSelected =
            selectableIds.length > 0 &&
            selectableIds.every((id) => selectedIds.has(id))
          const someSelected = selectableIds.some((id) => selectedIds.has(id))
          return (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected && !allSelected}
                disabled={selectableIds.length === 0}
                onCheckedChange={(checked) =>
                  toggleMany(selectableIds, Boolean(checked))
                }
                aria-label="全选可改负责人的客户"
              />
            </div>
          )
        },
        cell: ({ row }) => {
          const customer = row.original
          const assignable = isAssignable(customer)
          return (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={selectedIds.has(customer.id)}
                disabled={!assignable}
                onCheckedChange={(checked) =>
                  toggleOne(customer.id, Boolean(checked))
                }
                aria-label={
                  assignable
                    ? `选择客户 ${customer.name}`
                    : `选择客户 ${customer.name}（不可改负责人）`
                }
                title={assignable ? undefined : "锁定或已流失客户不可改负责人"}
              />
            </div>
          )
        },
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column} title="客户名称" />
        ),
        cell: ({ row }) => (
          <div className="flex flex-col">
            <AppLink
              href={`/customers/${row.original.id}`}
              className="font-medium hover:underline"
            >
              {row.original.name}
            </AppLink>
            <span className="text-muted-foreground text-xs">
              {row.original.id} · {row.original.industry}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "level",
        header: "等级",
        cell: ({ row }) => (
          <Badge variant="outline">
            {CUSTOMER_LEVEL_LABELS[row.original.level]}
          </Badge>
        ),
      },
      {
        accessorKey: "status",
        header: "状态",
        cell: ({ row }) => (
          <CustomerStatusBadge status={row.original.status} />
        ),
      },
      {
        accessorKey: "owner",
        header: "负责人",
        cell: ({ row }) => row.original.owner,
      },
      {
        id: "contractValue",
        accessorFn: (row) => row.contractValue,
        header: ({ column }) => (
          <SortableHeader column={column} title="合同金额" />
        ),
        cell: ({ getValue }) => {
          const value = Number(getValue())
          return `¥${value.toLocaleString("zh-CN")}`
        },
      },
      {
        accessorKey: "lastContactAt",
        header: ({ column }) => (
          <SortableHeader column={column} title="最近联系" />
        ),
        cell: ({ row }) => {
          const customer = row.original
          const days = daysSince(customer.lastContactAt)
          return (
            <div className="flex flex-col">
              <span>{customer.lastContactAt.slice(0, 10)}</span>
              {isFollowUpDue(customer) ? (
                <span className="text-destructive text-xs">
                  {days} 天未联系
                </span>
              ) : null}
            </div>
          )
        },
      },
      {
        accessorKey: "source",
        header: "来源",
        cell: ({ row }) => CUSTOMER_SOURCE_LABELS[row.original.source],
      },
      {
        accessorKey: "updatedAt",
        header: ({ column }) => (
          <SortableHeader column={column} title="更新时间" />
        ),
        cell: ({ getValue }) => String(getValue()).slice(0, 10),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">操作</span>,
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => router.push(`/customers/${row.original.id}`)}
            aria-label={`查看客户 ${row.original.name}`}
          >
            <EyeIcon data-icon />
          </Button>
        ),
      },
    ],
    [router, selectedIds, toggleMany, toggleOne]
  )

  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  const rows = table.getRowModel().rows
  const { pageIndex } = table.getState().pagination
  const pageCount = table.getPageCount()

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-72">
          <SearchIcon
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            data-icon
          />
          <Input
            className="pl-8"
            placeholder="搜索客户名 / 编号 / 联系人"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Select
          items={STATUS_FILTER_ITEMS}
          value={status}
          onValueChange={(value) => setStatus(value as CustomerStatus | "all")}
        >
          <SelectTrigger className="w-36" aria-label="按状态筛选">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            {CUSTOMER_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {CUSTOMER_STATUS_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={LEVEL_FILTER_ITEMS}
          value={level}
          onValueChange={(value) => setLevel(value as CustomerLevel | "all")}
        >
          <SelectTrigger className="w-36" aria-label="按等级筛选">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部等级</SelectItem>
            {CUSTOMER_LEVELS.map((value) => (
              <SelectItem key={value} value={value}>
                {CUSTOMER_LEVEL_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-1 justify-end">
          <Button onClick={() => router.push("/customers/new")}>
            <PlusIcon data-icon />
            新建客户
          </Button>
        </div>
      </div>

      {selectedCustomers.length > 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 px-3 py-2">
          <p className="text-sm">
            已选{" "}
            <span className="font-medium">{selectedCustomers.length}</span> 项
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onBulkAssign(selectedCustomers)}
          >
            <UserRoundCogIcon data-icon />
            批量改负责人
          </Button>
        </div>
      ) : null}

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-56 align-top">
                  <Empty className="h-full">
                    <EmptyTitle>
                      {customers.length === 0 ? "还没有客户" : "没有匹配的客户"}
                    </EmptyTitle>
                    <EmptyDescription>
                      {customers.length === 0
                        ? "从建档第一个客户开始。"
                        : "调整搜索词、状态或等级筛选。"}
                    </EmptyDescription>
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="text-muted-foreground flex items-center justify-between text-sm">
        <span>共 {data.length} 条</span>
        <div className="flex items-center gap-2">
          <span>
            第 {pageIndex + 1} / {Math.max(pageCount, 1)} 页
          </span>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeftIcon data-icon />
            <span className="sr-only">上一页</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRightIcon data-icon />
            <span className="sr-only">下一页</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
