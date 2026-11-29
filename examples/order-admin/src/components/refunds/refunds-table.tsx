import { useCallback, useMemo, useState } from "react"
import type { ReactNode } from "react"
import {
  type Column,
  type ColumnDef,
  type FilterFn,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ArrowUpDownIcon,
  BellRingIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from "lucide-react"
import {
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
import { AppLink } from "../../lib/routing"
import {
  isUrgeableRefund,
  REFUND_STATUSES,
  REFUND_STATUS_LABELS,
  type RefundOrder,
  type RefundStatus,
} from "../../lib/orders/refunds"
import { RefundStatusBadge } from "./refund-status-badge"

/**
 * 状态筛选项的「值 → 标签」映射（同 orders-table：Base UI SelectValue
 * 不给映射时渲染的是原始 value）。
 */
const STATUS_FILTER_ITEMS: Record<string, ReactNode> = {
  all: "全部状态",
  ...Object.fromEntries(
    REFUND_STATUSES.map((status) => [status, REFUND_STATUS_LABELS[status]])
  ),
}

const searchFilter: FilterFn<RefundOrder> = (row, _columnId, filterValue) => {
  const query = String(filterValue ?? "")
    .trim()
    .toLowerCase()
  if (!query) return true
  const refund = row.original
  return (
    refund.id.toLowerCase().includes(query) ||
    refund.orderId.toLowerCase().includes(query) ||
    refund.customer.toLowerCase().includes(query)
  )
}

function SortableHeader({
  column,
  title,
}: {
  column: Column<RefundOrder, unknown>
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

/**
 * 退款单列表（/order-admin/refunds）：
 * 筛选栏（搜索 + 状态）→ 批量入口条（已选 N 项 + 批量催办）→ 表格 → 分页。
 *
 * 筛选态与选择态都在组件内部（同 orders-table），页面只接批量催办回调
 * 并持有二次确认弹窗。
 */
export function RefundsTable({
  refunds,
  onBulkUrge,
}: {
  refunds: readonly RefundOrder[]
  /** 批量催办入口：回传勾选中的待处理退款单。 */
  onBulkUrge: (refunds: readonly RefundOrder[]) => void
}) {
  // TanStack Table 返回可变闭包，跳过 React Compiler 记忆化（同 orders-table）
  "use no memo"

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<RefundStatus | "all">("all")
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

  // 状态筛选与 search（globalFilter）叠加
  const data = useMemo(
    () =>
      refunds.filter((refund) => {
        if (status !== "all" && refund.status !== status) return false
        return true
      }),
    [refunds, status]
  )

  // 批量集合：仅待处理（可催办）的退款单计入，其余行勾选框 disabled
  const selectedRefunds = useMemo(
    () =>
      refunds.filter(
        (refund) =>
          selectedIds.has(refund.id) && isUrgeableRefund(refund.status)
      ),
    [refunds, selectedIds]
  )

  const columns = useMemo<ColumnDef<RefundOrder>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => {
          const selectableIds = table
            .getFilteredRowModel()
            .rows.filter((row) => isUrgeableRefund(row.original.status))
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
                aria-label="全选可催办退款单"
              />
            </div>
          )
        },
        cell: ({ row }) => {
          const refund = row.original
          const urgeable = isUrgeableRefund(refund.status)
          const reason = urgeable
            ? ""
            : `当前状态「${REFUND_STATUS_LABELS[refund.status]}」不可催办`
          return (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={selectedIds.has(refund.id)}
                disabled={!urgeable}
                onCheckedChange={(checked) =>
                  toggleOne(refund.id, Boolean(checked))
                }
                aria-label={
                  reason
                    ? `选择退款单 ${refund.id}（${reason}）`
                    : `选择退款单 ${refund.id}`
                }
                title={reason || undefined}
              />
            </div>
          )
        },
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "id",
        header: ({ column }) => (
          <SortableHeader column={column} title="退款单号" />
        ),
        cell: ({ row }) => (
          <span className="font-medium">{row.original.id}</span>
        ),
      },
      {
        accessorKey: "orderId",
        header: ({ column }) => (
          <SortableHeader column={column} title="订单号" />
        ),
        cell: ({ row }) => (
          <AppLink
            href={`/orders/${row.original.orderId}`}
            className="hover:underline"
          >
            {row.original.orderId}
          </AppLink>
        ),
      },
      {
        accessorKey: "customer",
        header: ({ column }) => (
          <SortableHeader column={column} title="客户" />
        ),
      },
      {
        accessorKey: "amount",
        header: ({ column }) => (
          <SortableHeader column={column} title="退款金额" />
        ),
        cell: ({ getValue }) => (
          <span className="block text-right">
            ¥{Number(getValue()).toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "状态",
        cell: ({ row }) => <RefundStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "reason",
        header: "退款原因",
      },
      {
        accessorKey: "urgeCount",
        header: "催办",
        cell: ({ row }) => {
          const refund = row.original
          if (refund.urgeCount === 0) return "—"
          return (
            <span title={refund.urgedAt?.slice(0, 10)}>
              {refund.urgeCount} 次
            </span>
          )
        },
      },
      {
        accessorKey: "updatedAt",
        header: ({ column }) => (
          <SortableHeader column={column} title="更新时间" />
        ),
        cell: ({ getValue }) => String(getValue()).slice(0, 10),
      },
    ],
    [selectedIds, toggleMany, toggleOne]
  )

  // TanStack Table 返回可变闭包，跳过 React Compiler 记忆化（同 orders-table）
  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter: search },
    onSortingChange: setSorting,
    onGlobalFilterChange: setSearch,
    globalFilterFn: searchFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  const rows = table.getRowModel().rows
  const filteredCount = table.getFilteredRowModel().rows.length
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
            placeholder="搜索退款单号、订单号或客户"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Select
          items={STATUS_FILTER_ITEMS}
          value={status}
          onValueChange={(value) => setStatus(value as RefundStatus | "all")}
        >
          <SelectTrigger className="w-36" aria-label="按退款状态筛选">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            {REFUND_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {REFUND_STATUS_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedRefunds.length > 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 px-3 py-2">
          <p className="text-sm">
            已选 <span className="font-medium">{selectedRefunds.length}</span> 项
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onBulkUrge(selectedRefunds)}
          >
            <BellRingIcon data-icon />
            批量催办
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
                      {refunds.length === 0 ? "还没有退款单" : "没有匹配的退款单"}
                    </EmptyTitle>
                    <EmptyDescription>
                      {refunds.length === 0
                        ? "在订单列表或订单详情申请退款后，这里会出现退款单。"
                        : "调整搜索词或状态筛选。"}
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
        <span>共 {filteredCount} 条</span>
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
