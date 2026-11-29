/**
 * 浏览器端文件下载：把文本内容做成 Blob 并触发保存（前端生成，不打后端）。
 *
 * BOM 前缀是给 Excel 用的：没有 BOM 时它会按本地编码解析 UTF-8 CSV，中文变乱码。
 */
export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/csv;charset=utf-8"
): void {
  const blob = new Blob([`\uFEFF${content}`], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.style.display = "none"
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // 同步 revoke 会在部分浏览器里打断下载，交给下一个宏任务回收
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
