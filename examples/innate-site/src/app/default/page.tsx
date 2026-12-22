import type { Metadata } from "next";

import { About } from "@/components/about";
import { Capability } from "@/components/capability";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { SiteHeader } from "@/components/site-header";
import { WorkGallery } from "@/components/work-gallery";

export const metadata: Metadata = {
  title: "默认版 · 产品级克制",
  description:
    "本站所属的风格：近黑墨 + 暖纸 + 发丝线 + 紧字距。原首页原样保留在这里，供与 /styles/ 下 23 款修饰层对照。",
};

/**
 * 默认版首页 —— 原来的 `/`。
 *
 * 首页现在让位给设计风格图鉴（23 款修饰层的入口），
 * 这一版原封不动迁到这里，并且它就是图鉴第 04 款
 * 「产品级 Quiet minimalism」的本体。
 */
export default function DefaultHome() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <WorkGallery />
        <About />
        <Capability />
        <Contact />
      </main>
    </>
  );
}
