"use client";

import { type CSSProperties, type ElementType, useEffect, useRef } from "react";

type RevealProps = {
  children: React.ReactNode;
  /** 相对同组其它元素的延迟（毫秒）。 */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  as?: ElementType;
};

/**
 * 一次性淡入上移。
 *
 * 进入视口时播一次，之后不再重播 —— 往回滚动时元素保持已展开的样子，
 * 避免那种「来回滚动反复淡入」的廉价感。
 *
 * 初始隐藏状态由 html.motion-ready 决定，
 * 该 class 在 <head> 的内联脚本里同步写入，所以不会出现闪烁；
 * 没有 JS 时内容照常显示。
 */
export function Reveal({
  children,
  delay = 0,
  className,
  style,
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced || !("IntersectionObserver" in window)) {
      el.setAttribute("data-shown", "true");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "true");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.04 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={["reveal", className].filter(Boolean).join(" ")}
      style={{ "--reveal-delay": `${delay}ms`, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
