"use client";

import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "innate-site-theme";

/**
 * 明暗切换。
 *
 * 不走 React state：图标用 CSS 的 dark: 变体决定显示哪个，
 * 于是服务端渲染出来的 HTML 就已经是对的 —— 没有水合不一致，
 * 也没有图标在切换时闪一下的问题。
 */
export function ThemeToggle() {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      /* 隐私模式下写不进去，忽略即可。 */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-theme-toggle
      aria-label="切换明暗主题"
      title="切换明暗主题"
      className="group grid size-9 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:border-foreground/30 hover:text-foreground"
    >
      <Moon className="size-4 transition-transform duration-300 group-hover:-rotate-12 dark:hidden" />
      <Sun className="size-4 hidden transition-transform duration-300 group-hover:rotate-45 dark:block" />
    </button>
  );
}
