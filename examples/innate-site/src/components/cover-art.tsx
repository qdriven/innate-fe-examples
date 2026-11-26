import type { CSSProperties } from "react";

import { hueOf, seededRandom, hashName } from "@/lib/hue";

/**
 * 作品封面：按作品主题生成确定性构图。
 *
 * 同一个项目永远得到同一张封面（种子来自项目名），
 * 主色来自项目自己的色相 —— 与列表里的标签 chip 同色。
 *
 * 画法刻意保持克制：只有发丝线、色块、少量几何，
 * 不画人物、不画光效，像工程图纸而不是营销插画。
 */

export type CoverMotif =
  | "terminal"
  | "graph"
  | "feed"
  | "writing"
  | "loop"
  | "stack"
  | "grid";

type CoverArtProps = {
  /** 主题，决定画哪种构图。 */
  motif: CoverMotif;
  /** 种子来源，通常是项目名。 */
  seed: string;
  /** 是否裁切填满容器（卡片封面用）。 */
  slice?: boolean;
  className?: string;
  style?: CSSProperties;
};

const W = 400;
const H = 300;

export function CoverArt({
  motif,
  seed,
  slice = false,
  className,
  style,
}: CoverArtProps) {
  const hue = hueOf(seed);
  const rand = seededRandom(hashName(seed));

  const accent = `oklch(var(--label-l) var(--label-c) ${hue})`;
  const surface = `oklch(var(--label-l) var(--label-c) ${hue} / 0.07)`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      role="presentation"
      aria-hidden="true"
      className={className}
      style={style}
      preserveAspectRatio={slice ? "xMidYMid slice" : "xMidYMid meet"}
    >
      <defs>
        <clipPath id={`clip-${motif}-${hashName(seed)}`}>
          <rect width={W} height={H} />
        </clipPath>
      </defs>

      <g clipPath={`url(#clip-${motif}-${hashName(seed)})`}>
        <rect width={W} height={H} style={{ fill: surface }} />

        {/* 极淡的底纹网格，给封面一点“纸”的质感 */}
        <g style={{ stroke: `oklch(var(--label-l) var(--label-c) ${hue} / 0.16)`, strokeWidth: 1 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`v${i}`} x1={i * 60 + 20} y1={0} x2={i * 60 + 20} y2={H} />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 60 + 20} x2={W} y2={i * 60 + 20} />
          ))}
        </g>

        {motif === "terminal" ? <Terminal rand={rand} accent={accent} /> : null}
        {motif === "graph" ? <Graph rand={rand} accent={accent} /> : null}
        {motif === "feed" ? <Feed rand={rand} accent={accent} /> : null}
        {motif === "writing" ? <Writing rand={rand} accent={accent} /> : null}
        {motif === "loop" ? <Loop rand={rand} accent={accent} /> : null}
        {motif === "stack" ? <Stack rand={rand} accent={accent} /> : null}
        {motif === "grid" ? <Grid rand={rand} accent={accent} /> : null}
      </g>
    </svg>
  );
}

type MotifProps = { rand: () => number; accent: string };

/** CLI / TUI：一块终端窗口，最后一行留一个光标块。 */
function Terminal({ rand, accent }: MotifProps) {
  const rows = 5;
  return (
    <g>
      <rect
        x={54}
        y={62}
        width={292}
        height={178}
        rx={9}
        style={{ fill: "var(--card)", stroke: "var(--hairline-strong)", strokeWidth: 1 }}
      />
      <line
        x1={54}
        y1={86}
        x2={346}
        y2={86}
        style={{ stroke: "var(--hairline-strong)", strokeWidth: 1 }}
      />
      {[68, 78, 88].map((cx, i) => (
        <circle
          key={cx}
          cx={cx}
          cy={74}
          r={3.2}
          style={{
            fill: i === 0 ? accent : "var(--hairline-strong)",
            opacity: i === 0 ? 1 : 0.55,
          }}
        />
      ))}

      {Array.from({ length: rows }, (_, i) => {
        const y = 108 + i * 25;
        const prompt = i === 0 || rand() > 0.55;
        const w = 60 + rand() * 150;
        return (
          <g key={y}>
            {prompt ? (
              <rect
                x={70}
                y={y - 8}
                width={9}
                height={9}
                rx={2}
                style={{ fill: accent, opacity: 0.85 }}
              />
            ) : (
              <circle cx={74} cy={y - 3.5} r={2.4} style={{ fill: "var(--hairline-strong)" }} />
            )}
            <rect
              x={prompt ? 88 : 86}
              y={y - 9}
              width={w}
              height={7}
              rx={3.5}
              style={{ fill: "var(--hairline-strong)", opacity: 0.5 }}
            />
            {i === rows - 1 ? (
              <rect
                x={prompt ? 88 : 86 + w + 10}
                y={y - 9}
                width={11}
                height={11}
                rx={2.5}
                style={{ fill: accent }}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** Agent 图谱：节点与连线，命中节点填色。 */
function Graph({ rand, accent }: MotifProps) {
  const count = 6;
  const cx = W / 2;
  const cy = H / 2;
  const nodes = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const radius = 78 + rand() * 34;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius * 0.82,
      r: 7 + rand() * 6,
    };
  });
  const hot = Math.floor(rand() * count);

  return (
    <g>
      {nodes.map((n, i) => {
        const next = nodes[(i + 1) % count];
        return (
          <line
            key={`e${i}`}
            x1={n.x}
            y1={n.y}
            x2={next.x}
            y2={next.y}
            style={{ stroke: "var(--hairline-strong)", strokeWidth: 1 }}
          />
        );
      })}
      {nodes.map((n, i) => (
        <g key={`n${i}`}>
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            style={{
              fill: i === hot ? accent : "var(--card)",
              stroke: i === hot ? accent : "var(--hairline-strong)",
              strokeWidth: 1.25,
            }}
          />
          {i === hot ? (
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r + 7}
              style={{ fill: "none", stroke: accent, strokeWidth: 1, opacity: 0.45 }}
            />
          ) : null}
        </g>
      ))}
    </g>
  );
}

/** 信息流 / 榜单：行条 + 右侧走势折线。 */
function Feed({ rand, accent }: MotifProps) {
  const rows = 5;
  return (
    <g>
      {Array.from({ length: rows }, (_, i) => {
        const y = 58 + i * 40;
        const barW = 120 + rand() * 96;
        const pts = Array.from({ length: 7 }, (_, j) => {
          const px = 268 + j * 14;
          const py = y + 4 - rand() * 20;
          return `${px},${py}`;
        }).join(" ");
        return (
          <g key={y}>
            <rect
              x={54}
              y={y}
              width={16}
              height={16}
              rx={4}
              style={{
                fill: i === 0 ? accent : "var(--card)",
                stroke: i === 0 ? accent : "var(--hairline-strong)",
                strokeWidth: 1,
              }}
            />
            <rect
              x={80}
              y={y + 3}
              width={barW}
              height={10}
              rx={5}
              style={{ fill: "var(--hairline-strong)", opacity: 0.48 }}
            />
            <polyline
              points={pts}
              fill="none"
              style={{
                stroke: i === 0 ? accent : "var(--hairline-strong)",
                strokeWidth: 1.5,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                opacity: i === 0 ? 1 : 0.7,
              }}
            />
          </g>
        );
      })}
    </g>
  );
}

/** 写作 / 文档：正文行 + 一条旁注。 */
function Writing({ rand, accent }: MotifProps) {
  const lines = 7;
  return (
    <g>
      <rect
        x={62}
        y={46}
        width={276}
        height={208}
        rx={8}
        style={{ fill: "var(--card)", stroke: "var(--hairline-strong)", strokeWidth: 1 }}
      />
      {Array.from({ length: lines }, (_, i) => {
        const y = 76 + i * 24;
        const w = 150 + rand() * 84;
        const note = i === 2 || i === 4;
        return (
          <g key={y}>
            <rect
              x={86}
              y={y}
              width={note ? 96 : w}
              height={8}
              rx={4}
              style={{
                fill: note ? accent : "var(--hairline-strong)",
                opacity: note ? 0.9 : 0.42,
              }}
            />
            {note ? (
              <rect
                x={196}
                y={y}
                width={w}
                height={8}
                rx={4}
                style={{ fill: "var(--hairline-strong)", opacity: 0.42 }}
              />
            ) : null}
          </g>
        );
      })}
      <line
        x1={86}
        y1={58}
        x2={86}
        y2={236}
        style={{ stroke: accent, strokeWidth: 1.5, opacity: 0.55 }}
      />
    </g>
  );
}

/** 闭环：环形流程 + 四个阶段刻度。 */
function Loop({ rand, accent }: MotifProps) {
  const cx = W / 2;
  const cy = H / 2;
  const r = 76;
  const start = rand() * 360;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        style={{ stroke: "var(--hairline-strong)", strokeWidth: 10, opacity: 0.35 }}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        style={{
          stroke: accent,
          strokeWidth: 10,
          strokeLinecap: "round",
          strokeDasharray: `${r * 1.5} ${r * 4.2}`,
          transform: `rotate(${start} ${cx} ${cy})`,
        }}
      />
      {Array.from({ length: 4 }, (_, i) => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <circle
            key={i}
            cx={cx + Math.cos(angle) * r}
            cy={cy + Math.sin(angle) * r}
            r={5}
            style={{
              fill: "var(--card)",
              stroke: "var(--hairline-strong)",
              strokeWidth: 1.25,
            }}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={13} style={{ fill: accent }} />
      <circle
        cx={cx}
        cy={cy}
        r={26}
        fill="none"
        style={{ stroke: accent, strokeWidth: 1, opacity: 0.4 }}
      />
    </g>
  );
}

/** 网格：点阵，少数点被点亮 —— 用来表达「组件 / 页面 / 布局」。 */
function Grid({ rand, accent }: MotifProps) {
  const cols = 9;
  const rows = 6;
  const hot = new Set<number>();
  const count = 3 + Math.floor(rand() * 3);
  for (let i = 0; i < count; i += 1) {
    hot.add(Math.floor(rand() * cols * rows));
  }
  return (
    <g>
      {Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 52 + col * 37;
        const y = 56 + row * 32;
        const on = hot.has(i);
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={on ? 22 : 12}
              height={on ? 16 : 12}
              rx={3}
              style={{
                fill: on ? accent : "var(--card)",
                stroke: on ? accent : "var(--hairline-strong)",
                strokeWidth: 1,
                opacity: on ? 0.92 : 0.85,
              }}
            />
          </g>
        );
      })}
    </g>
  );
}

/** 技能栈：几张错位叠放的卡片，露出书脊。 */
function Stack({ rand, accent }: MotifProps) {
  const layers = 4;
  const cardW = 188;
  const cardH = 58;
  const baseX = 92;
  const baseY = 84;
  const stepX = 22;
  const stepY = 26;

  return (
    <g>
      {Array.from({ length: layers }, (_, i) => {
        const back = layers - 1 - i;
        const x = baseX + back * stepX;
        const y = baseY + back * stepY;
        const front = back === 0;
        const tabW = 26 + rand() * 26;

        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={cardW}
              height={cardH}
              rx={8}
              style={{
                fill: front ? accent : "var(--card)",
                stroke: front ? accent : "var(--hairline-strong)",
                strokeWidth: 1,
                opacity: front ? 0.94 : 1,
              }}
            />
            {/* 书脊：左边一条窄色带，说明这是「一叠」里的某一张 */}
            <rect
              x={x}
              y={y}
              width={6}
              height={cardH}
              rx={3}
              style={{
                fill: front ? "var(--card)" : accent,
                opacity: front ? 0.85 : 0.5,
              }}
            />
            <rect
              x={x + 18}
              y={y + 18}
              width={tabW}
              height={7}
              rx={3.5}
              style={{
                fill: front ? "var(--card)" : "var(--hairline-strong)",
                opacity: front ? 0.9 : 0.45,
              }}
            />
            <rect
              x={x + 18}
              y={y + 32}
              width={tabW + 28}
              height={6}
              rx={3}
              style={{
                fill: front ? "var(--card)" : "var(--hairline-strong)",
                opacity: front ? 0.55 : 0.28,
              }}
            />
          </g>
        );
      })}
    </g>
  );
}
