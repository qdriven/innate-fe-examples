import { Avatar, AvatarFallback, AvatarImage } from "@innate/ui"

/**
 * 客户名 → 头像文字（最多两字符）。
 *
 * 中文公司名按字取前两字（如「华东智造有限公司」→「华东」）；拉丁文取各词首字母
 * （如 "Acme Corp" → "AC"）；空名回落「?」，避免出现空白圆。
 */
export function customerInitials(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return "?"
  if (/[\u3400-\u9fff\uf900-\ufaff]/.test(trimmed)) return trimmed.slice(0, 2)
  return trimmed
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

/**
 * 客户头像：`@innate/ui` 的 `Avatar` 薄封装（不新建 primitive）。
 *
 * 有 `src` 时渲染真实头像图；图未加载或加载失败时由 `AvatarFallback` 兜底为
 * 客户名缩写，所以离线 / 无图场景下每行仍然有稳定可见的头像。
 */
export function CustomerAvatar({
  name,
  src,
  className,
}: {
  name: string
  /** 可选头像图地址；缺省时只渲染缩写兜底。 */
  src?: string
  className?: string
}) {
  return (
    <Avatar size="sm" className={className}>
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback>{customerInitials(name)}</AvatarFallback>
    </Avatar>
  )
}
