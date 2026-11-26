"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { profile } from "@/lib/content";

const NAV = [
  { href: "#work", label: "作品" },
  { href: "#about", label: "简介" },
  { href: "#capability", label: "能力" },
  { href: "#experience", label: "经历" },
  { href: "#contact", label: "联系" },
];

export function SiteHeader({
  showThemeToggle = true,
}: {
  /** 风格页的配色由该款风格决定，深浅切换没有意义，藏掉。 */
  showThemeToggle?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={[
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled
          ? "border-border/80 bg-background/85 backdrop-blur-xl"
          : "border-transparent bg-background/0",
      ].join(" ")}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="#top"
          className="group inline-flex min-h-9 items-center gap-2.5 rounded-full border border-border/80 pr-4 pl-3 text-[13px] transition-colors duration-200 hover:border-foreground/25 hover:bg-accent/60"
        >
          <span className="grid size-5 place-items-center rounded-full bg-primary font-mono text-[9px] font-semibold tracking-tight text-primary-foreground transition-transform duration-300 group-hover:scale-95">
            IN
          </span>
          <span className="font-medium tracking-tight">{profile.name}</span>
          <span className="h-3 w-px bg-border" aria-hidden="true" />
          <span className="hidden text-muted-foreground sm:inline">
            {profile.role}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-9 items-center rounded-full px-3.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {showThemeToggle ? <ThemeToggle /> : null}
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="打开导航"
                className="grid size-9 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:border-foreground/30 hover:text-foreground md:hidden"
              >
                <Menu className="size-4" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[78vw] max-w-sm border-l border-border/70 bg-background p-0"
            >
              <SheetTitle className="sr-only">导航</SheetTitle>
              <SheetDescription className="sr-only">
                站内主要区块
              </SheetDescription>
              <div className="flex h-full flex-col">
                <div className="border-b border-border/70 px-6 py-5">
                  <p className="text-sm font-medium">{profile.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {profile.role}
                  </p>
                </div>
                <nav className="flex flex-col px-3 py-3" aria-label="移动端导航">
                  {NAV.map((item, i) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="flex items-baseline justify-between rounded-lg px-3 py-3.5 transition-colors duration-200 hover:bg-accent"
                    >
                      <span className="text-[15px] tracking-tight">
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        0{i + 1}
                      </span>
                    </a>
                  ))}
                </nav>
                <div className="mt-auto border-t border-border/70 px-6 py-5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                    {profile.latin}
                  </p>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline mt-2 inline-block text-[13px] text-muted-foreground hover:text-foreground"
                  >
                    github.com/qdriven
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
