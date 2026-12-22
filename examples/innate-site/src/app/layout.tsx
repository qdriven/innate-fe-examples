import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://innate.site"),
  title: {
    default: "Innate — 把 AI 装进真能用的工具里",
    template: "%s · Innate",
  },
  description:
    "Innate 的个人站：把 AI 装进真能用的工具里。开源项目、agent 技能与工作流、命令行工具链，以及一些长期在做的教程。",
  keywords: [
    "Innate",
    "AI agent",
    "agent skills",
    "开源工具",
    "CLI",
    "Go",
    "TypeScript",
    "Next.js",
  ],
  authors: [{ name: "Innate" }],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    title: "Innate — 把 AI 装进真能用的工具里",
    description:
      "把 AI 装进真能用的工具里。开源项目、agent 技能与工作流、命令行工具链。",
    siteName: "Innate",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Innate — 把 AI 装进真能用的工具里",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Innate — 把 AI 装进真能用的工具里",
    description:
      "把 AI 装进真能用的工具里。开源项目、agent 技能与工作流、命令行工具链。",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("innate-site-theme");
    var dark = stored ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (dark) document.documentElement.classList.add("dark");
    document.documentElement.classList.add("motion-ready");
  } catch (e) {
    document.documentElement.classList.add("motion-ready");
  }
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
