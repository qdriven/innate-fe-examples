import type { CoverMotif } from "@/components/cover-art";

/**
 * 站点内容。全部来自 innate-apps/registry/apps.json 这份真实登记表，
 * 以及 GitHub 上 qdriven / variableway 两个账号的实际产出。
 * 不写没有出处的东西：没有奖项、没有「服务过 XX 品牌」这类说法。
 */

export type Project = {
  id: string;
  name: string;
  /** 中文名 / 副标题，列表里显示在项目名下面。 */
  title: string;
  /** 一句话说清这东西在做什么。 */
  summary: string;
  /** 再具体一点：解决什么问题。 */
  detail: string;
  /** 技术栈 / 分类标签。 */
  tags: string[];
  repo: string;
  language: string;
  status: "maintained" | "experimental";
  /** 封面构图。 */
  motif: CoverMotif;
};

export const profile = {
  name: "Innate",
  latin: "INNATE / qdriven",
  role: "AI Agent 工具与技能开发者",
  roleEn: "Agent Tooling & Skills",
  /** 首页主句。 */
  headline: "把 AI 装进真能用的工具里。",
  /** 主句下面的补充。 */
  intro:
    "我在写各种小工具：命令行、写作站、技能包、教程工作台。多数时候它们解决的都是同一类问题——把模型的能力，变成一件可以每天打开、并且确实省事的东西。",
  location: "中国 · 远程协作",
  languages: "中文 / English",
  since: "2016",
  github: "https://github.com/qdriven",
  githubOrg: "https://github.com/variableway",
};

/**
 * 邮箱只留在这里，不渲染到任何页面。
 * 站上不公开邮箱，需要联系就走 GitHub。
 */
export const privateContact = {
  email: "patrickwuke@163.com",
};

export const projects: Project[] = [
  {
    id: "innate-daily",
    name: "Innate Daily",
    title: "个人写作站",
    summary: "作品墙打头，写作台收尾。",
    detail:
      "Vite + React + TanStack Router 搭的个人写作站。首页是画廊式作品墙，写作台支持本地实时预览，Collections 收录站点并内嵌预览。",
    tags: ["React", "TypeScript", "writing", "router"],
    repo: "https://github.com/variableway/innate-daily",
    language: "TypeScript",
    status: "maintained",
    motif: "writing",
  },
  {
    id: "innate-vytdl",
    name: "vYtDL",
    title: "yt-dlp 的 Go 封装",
    summary: "Go/TUI 写的下载器命令行。",
    detail:
      "支持 1800+ 站点的视频下载（YouTube、Bilibili、TikTok、X、Instagram、Vimeo、Twitch 等），带订阅自动拉取和归档整理。",
    tags: ["Go", "TUI", "cli", "yt-dlp"],
    repo: "https://github.com/qdriven/innate-vytdl",
    language: "Go",
    status: "maintained",
    motif: "terminal",
  },
  {
    id: "spark-cli",
    name: "Spark CLI",
    title: "每天给你几个命令行点子",
    summary: "一个会冒出新点子的 CLI。",
    detail:
      "Go 写的开发自动化 CLI：git 多分支管理、DNS / 镜像切换等确定性的操作交给命令行的可靠执行部分，省掉重复劳动。",
    tags: ["Go", "cli", "automation"],
    repo: "https://github.com/variableway/spark-cli",
    language: "Go",
    status: "maintained",
    motif: "terminal",
  },
  {
    id: "fire-skills",
    name: "Fire Skills",
    title: "个人 AI 技能集",
    summary: "给 agent 用的技能集合。",
    detail:
      "把日常里反复讲清楚的做法写成技能包：一个技能解决一类任务，写完就能被 agent 调用。",
    tags: ["skills", "agent", "prompt"],
    repo: "https://github.com/variableway/fire-skills",
    language: "TypeScript",
    status: "maintained",
    motif: "stack",
  },
  {
    id: "dsh-innate-agent",
    name: "DSH Innate Agent",
    title: "本地跑通的 agent 闭环",
    summary: "不依赖 GitHub 的完整接单—执行—交付。",
    detail:
      "基于 deepseek-ai/dsh-superagent-prototype 的本地实验：localboard 作为 Source，tmux-free 服务，事件追踪加一页 demo UI，把接单、执行、交付整条链路在本地闭合。",
    tags: ["agent", "local", "TypeScript"],
    repo: "https://github.com/qdriven/dsh-innate-agent",
    language: "TypeScript",
    status: "experimental",
    motif: "loop",
  },
  {
    id: "tutorials-maker",
    name: "Tutorials Maker",
    title: "教程生成工作台",
    summary: "把教程变成可运行的环境。",
    detail:
      "教程生成工作台，带 agent-learning-workbench 学习环境。写教程不只是出文字，是把示例真正跑起来，让读的人能跟着走。",
    tags: ["tutorial", "workbench", "agent"],
    repo: "https://github.com/qdriven/tutorials-maker",
    language: "TypeScript",
    status: "maintained",
    motif: "graph",
  },
  {
    id: "innate-feeds",
    name: "Innate Feeds",
    title: "GitHub 趋势浏览器",
    summary: "Trending 与 Starred 仓库的索引。",
    detail:
      "GitHub Trending / Starred 仓库浏览站，附 ruanyf/weekly、GitHubDaily 的社区议题摘要。关键词、热度、语言、提交区间都能筛。",
    tags: ["github", "trending", "feeds"],
    repo: "https://github.com/variableway/innate-feeds",
    language: "TypeScript",
    status: "maintained",
    motif: "feed",
  },
  {
    id: "cn-textbook-downloader",
    name: "CN Textbook",
    title: "教材批量下载",
    summary: "断点续传 + SHA 校验。",
    detail:
      "ChinaTextbook 教材批量下载 CLI/TUI（uv + typer + textual）：支持断点续传、SHA 校验、PDF 分块合并。",
    tags: ["Python", "TUI", "download"],
    repo: "https://github.com/qdriven/cn-textbook-downloader",
    language: "Python",
    status: "maintained",
    motif: "terminal",
  },
  {
    id: "skill-management",
    name: "Skill Management",
    title: "技能的分发与安装",
    summary: "给技能包做的市场。",
    detail:
      "Skill 管理与分发工具：定义、校验、安装、发布一套流程，让技能包像包一样被装进环境里。",
    tags: ["skills", "marketplace"],
    repo: "https://github.com/qdriven/skill-management",
    language: "TypeScript",
    status: "maintained",
    motif: "stack",
  },
  {
    id: "innate-fe-examples",
    name: "Innate FE Examples",
    title: "前端示例仓库",
    summary: "能直接抄的起步例子。",
    detail:
      "快速开发用的前端示例集合，配套自建的前端基础框架，页面、组件、交互都留了可直接运行的版本。",
    tags: ["frontend", "React", "examples"],
    repo: "https://github.com/qdriven/innate-fe-examples",
    language: "TypeScript",
    status: "maintained",
    motif: "grid" as CoverMotif,
  },
];

export type Capability = {
  index: string;
  title: string;
  body: string;
  methods: string[];
  output: string;
};

export const capabilities: Capability[] = [
  {
    index: "01",
    title: "Agent 技能与工作流",
    body: "把一件做熟的事写成技能：说清输入、边界和验收标准，让 agent 每次都能照着做，而不是每次都重新解释一遍。",
    methods: ["技能拆解", "提示词工程", "工作流编排"],
    output: "技能包 / 插件 / 可复用工作流",
  },
  {
    index: "02",
    title: "前端与界面工程",
    body: "从设计系统到落地页面：token、组件、状态、动效一层层做扎实，界面既能用，也能长期改。",
    methods: ["React / Next", "Tailwind / shadcn", "设计 token"],
    output: "应用界面 / 组件库 / 设计规范",
  },
  {
    index: "03",
    title: "CLI 与工具链",
    body: "命令行是日常里最顺手的工具形态：可组合、可脚本化、出错信息能直接指路。",
    methods: ["Go / Python", "TUI 交互", "并发与断点续传"],
    output: "命令行工具 / TUI / 自动化脚本",
  },
  {
    index: "04",
    title: "内容与教育",
    body: "教程、教材、学习路径这类内容，最终要落到「读者能自己走完」上，而不是读完就算。",
    methods: ["教程工作台", "知识图谱", "可运行示例"],
    output: "教程站 / 学习环境 / 资料整理",
  },
];

export type Stage = {
  period: string;
  title: string;
  body: string;
};

export const experience: Stage[] = [
  {
    period: "2016 — 2019",
    title: "从脚本和测试起步",
    body: "写 Ansible 脚本搭集群、部署 Hadoop 与 Cloudera，也写 Django 小工具和测试平台。习惯是：手写一遍的流程，第二遍就交给脚本。",
  },
  {
    period: "2019 — 2022",
    title: "把工具做成完整应用",
    body: "API 测试平台、数字案例站、Figma 转代码工具相继落地。开始关心交互、信息结构和真实用户怎么用，而不只是功能能不能跑。",
  },
  {
    period: "2022 — 2025",
    title: "沉淀可复用的底座",
    body: "搭自己的前端基础框架，统一 token 与组件；写 Innate Daily 这类个人站，开始把设计和工程放在同一张桌子上讨论。",
  },
  {
    period: "2025 — 至今",
    title: "把 AI 做成能交付的东西",
    body: "重心转向 agent 工程：技能体系、插件市场、本地接单—执行—交付闭环。让模型能力落到具体工具上，而不是停在演示。",
  },
];

export const nowPlaying = {
  label: "正在做",
  items: [
    "agent 的本地闭环：从接单到交付不再依赖外部服务",
    "技能包的安装与分发，让复用这件事更顺",
    "教程工作台：让每个示例都能被真正跑起来",
  ],
};
