/**
 * 真实终端会话 —— 内容是 2026-11-17 在本机实际跑出来的输出，逐字照抄：
 *
 *   $ spark version
 *   $ spark git url          (在 innate-vytdl 目录下)
 *   $ gh repo list qdriven --limit 2
 *
 * 原始捕获文件同时留在 public/shots/terminal-session.txt，
 * 两者应当一致；改这里之前先改那边，别让两份说法对不上。
 */

export type TerminalLine =
  | { kind: "cmd"; text: string }
  | { kind: "out"; text: string }
  | { kind: "gap" };

export const realSession: TerminalLine[] = [
  { kind: "cmd", text: "spark version" },
  { kind: "out", text: "spark v0.4.0" },
  { kind: "out", text: "  commit:     ca284b4" },
  { kind: "out", text: "  build date: 2026-11-15T10:38:42Z" },
  { kind: "gap" },
  { kind: "cmd", text: "spark git url" },
  {
    kind: "out",
    text: "ssh://git@ssh.github.com:443/qdriven/innate-vytdl.git",
  },
  { kind: "gap" },
  { kind: "cmd", text: "gh repo list qdriven --limit 2" },
  {
    kind: "out",
    text: "qdriven/innate-vytdl\tvYtDL CLI — Go/TUI wrapper around yt-dlp with embed and auto-download\tpublic\t2026-11-16T15:43:05Z",
  },
  {
    kind: "out",
    text: "qdriven/agent-way\t\tprivate\t2026-11-16T15:40:07Z",
  },
];

/** 真实产品截图（来自 innate-daily 的 collections-covers，是这些工具自己的界面）。 */
export const realShots = [
  {
    src: "/shots/spark-cli.webp",
    label: "Spark CLI",
    note: "文档站首页",
  },
  {
    src: "/shots/innate-daily.webp",
    label: "Innate Daily",
    note: "作品墙",
  },
  {
    src: "/shots/innate-feeds.webp",
    label: "Innate Feeds",
    note: "趋势浏览",
  },
];
