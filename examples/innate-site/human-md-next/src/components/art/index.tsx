import type { CSSProperties, ReactNode } from "react";

/**
 * The illustration set.
 *
 * Everything here is inline SVG drawn in a single stroke weight, the way the
 * original site draws its line art: `fill: none`, `stroke: currentColor`,
 * round joins, and a few solid accents. Photographic props (the person, the
 * plant, the lamp, the mug) are real images layered on top of these.
 */

export type ArtProps = {
  text?: string;
  lines?: string[];
  items?: string[];
  className?: string;
  style?: CSSProperties;
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/* ── wordmark ─────────────────────────────────────────────────────────── */

export function Wordmark(_props: ArtProps) {
  return (
    <span className="wordmark">
      <span className="wordmark__human">HUMAN</span>
      <i className="wordmark__dot" />
      <span className="wordmark__md">md</span>
    </span>
  );
}

export function EndWord(_props: ArtProps) {
  return (
    <span className="endword">
      <span className="endword__human">HUMAN</span>
      <i className="endword__dot" />
      <span className="endword__md">md</span>
      <i className="endword__caret" />
    </span>
  );
}

/* ── hero collage ─────────────────────────────────────────────────────── */

export function Props(_props: ArtProps) {
  return (
    <div className="props">
      <div className="props__stool">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/stool.webp" alt="" />
      </div>
      <div className="props__fern">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/fern-boot.webp" alt="" />
      </div>
      <div className="props__person">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/person.webp" alt="" />
      </div>
      <div className="props__lamp">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/lamp.webp" alt="" />
      </div>
    </div>
  );
}

/* ── room frame ───────────────────────────────────────────────────────── */

export function Roomframe(_props: ArtProps) {
  return (
    <svg className="art art--roomframe" viewBox="0 0 420 520" aria-hidden="true">
      <rect x="30" y="30" width="360" height="460" rx="4" {...stroke} />
      <rect x="52" y="52" width="316" height="416" {...stroke} strokeOpacity={0.5} />
      <path d="M110 360 L210 190 L310 360 Z" {...stroke} />
      <circle cx="210" cy="150" r="34" {...stroke} />
      <path d="M52 396 H368" {...stroke} strokeOpacity={0.4} />
      <path d="M120 410 H300" {...stroke} strokeOpacity={0.3} strokeDasharray="3 6" />
      <path d="M140 432 H280" {...stroke} strokeOpacity={0.3} strokeDasharray="3 6" />
    </svg>
  );
}

/* ── job table ────────────────────────────────────────────────────────── */

export function Tabletop({ items = [] }: ArtProps) {
  const cards = items.slice(0, 10);
  return (
    <div className="tabletop">
      <div className="tabletop__plane" />
      <div className="tabletop__cards">
        {cards.map((c, i) => {
          const [n, ...rest] = c.split(" ");
          return (
            <div className="tcard" key={i} style={{ "--i": i } as CSSProperties}>
              <span className="tcard__n">{n}</span>
              <span className="tcard__t">{rest.join(" ")}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── ch1 — the misprinted parking ticket ─────────────────────────────── */

export function Ticket({ lines = [] }: ArtProps) {
  return (
    <svg className="art art--ticket" viewBox="0 0 320 440" aria-hidden="true">
      <path
        d="M14 8 H306 V146 a26 26 0 0 0 0 52 V432 H14 V198 a26 26 0 0 0 0 -52 Z"
        {...stroke}
        strokeWidth={1.4}
      />
      <path d="M14 96 H306" {...stroke} strokeDasharray="4 5" strokeOpacity={0.7} />
      <path d="M14 112 H306" {...stroke} strokeDasharray="4 5" strokeOpacity={0.7} />
      <text x="160" y="52" textAnchor="middle" className="art__label art__label--big">
        VIOLATION
      </text>
      <text x="160" y="80" textAnchor="middle" className="art__label">
        NO PARKING · 02:14 AM
      </text>
      {lines.slice(0, 3).map((l, i) => (
        <text key={i} x="40" y={146 + i * 34} className="art__label art__label--rule">
          {l}
        </text>
      ))}
      <text x="40" y="286" className="art__label">
        IF YOU CAN&apos;T SAY WHY YOU BROKE IT,
      </text>
      <text x="40" y="312" className="art__label">
        YOU DIDN&apos;T BREAK IT. YOU JUST MISSED.
      </text>
      <path d="M40 336 H282" {...stroke} strokeOpacity={0.45} />
      <text x="40" y="368" className="art__label art__label--big">
        BREAK IT ON PURPOSE.
      </text>
      <path d="M40 392 H250" {...stroke} strokeOpacity={0.3} strokeDasharray="3 5" />
      {/* splinters breaking the rule on purpose */}
      <path d="M96 430 L74 452 M118 430 L104 456 M140 430 L134 460" {...stroke} fill="none" stroke="var(--pink)" strokeWidth={3} />
      <path d="M232 8 L252 -14 M252 8 L278 -10" {...stroke} fill="none" stroke="var(--pink)" strokeWidth={3} />
    </svg>
  );
}

/* ── ch2 — five places worth looking ──────────────────────────────────── */

export function Vignettes({ items = [] }: ArtProps) {
  const figures = [TicketFig, NapkinFig, ZoetropeFig, MenuFig, MagritteFig];
  return (
    <div className="vignettes">
      {items.slice(0, 5).map((label, i) => {
        const Fig = figures[i] ?? TicketFig;
        return (
          <figure className="vignette" key={i}>
            <div className="vignette__art">
              <Fig />
            </div>
            <figcaption className="vignette__cap">{label}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function TicketFig() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M20 26 H100 V52 a10 10 0 0 0 0 20 V94 H20 V72 a10 10 0 0 0 0 -20 Z" {...stroke} />
      <path d="M20 44 H100" {...stroke} strokeDasharray="3 4" />
      <text x="60" y="38" textAnchor="middle" className="art__label art__label--tiny">
        $ 48.00
      </text>
    </svg>
  );
}

function NapkinFig() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M26 84 L60 30 L94 84 Z" {...stroke} />
      <path d="M26 84 L60 56 L94 84" {...stroke} />
      <path d="M60 30 L60 56" {...stroke} strokeOpacity={0.6} />
    </svg>
  );
}

function ZoetropeFig() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M34 92 H86" {...stroke} />
      <path d="M42 92 V44 H78 V92" {...stroke} />
      <path d="M38 44 H82" {...stroke} />
      <path d="M54 76 a8 8 0 0 1 16 0" {...stroke} />
      <path d="M50 68 L54 60 L58 68 Z" {...stroke} />
      <path d="M66 68 L70 60 L74 68 Z" {...stroke} />
    </svg>
  );
}

function MenuFig() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="26" y="20" width="68" height="80" rx="3" {...stroke} />
      <path d="M36 38 H84 M36 50 H70 M36 62 H84 M36 74 H62" {...stroke} strokeOpacity={0.65} />
      <path d="M78 78 a7 7 0 0 1 7 7" {...stroke} stroke="var(--accent)" strokeWidth={1.6} />
    </svg>
  );
}

function MagritteFig() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M44 46 a16 16 0 0 1 32 0 Z" {...stroke} />
      <rect x="52" y="46" width="16" height="46" rx="8" {...stroke} />
      <path d="M40 92 H80" {...stroke} />
      <path d="M30 30 H46 M74 30 H90" {...stroke} strokeOpacity={0.5} />
    </svg>
  );
}

/* ── ch3 — the third party at the table ───────────────────────────────── */

export function Speech({ text = "" }: ArtProps) {
  return (
    <div className="speech">
      <svg viewBox="0 0 520 300" aria-hidden="true" preserveAspectRatio="none">
        <path
          d="M12 12 H508 V232 H212 L150 288 L158 232 H12 Z"
          {...stroke}
          strokeWidth={1.4}
        />
      </svg>
      <p className="speech__t">{text}</p>
    </div>
  );
}

/* ── ch4 — almost in focus ────────────────────────────────────────────── */

export function Polaroid(_props: ArtProps) {
  return (
    <div className="polaroid">
      <div className="polaroid__frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/polaroid.webp" alt="" />
      </div>
      <span className="polaroid__cap">almost in focus</span>
    </div>
  );
}

/* ── ch5 — the train ──────────────────────────────────────────────────── */

export function Train(_props: ArtProps) {
  return (
    <svg className="art art--train" viewBox="0 0 520 220" aria-hidden="true">
      <path d="M20 176 H500" {...stroke} />
      <path d="M60 176 V70 H420 a40 40 0 0 1 40 40 V176" {...stroke} strokeWidth={1.4} />
      <path d="M100 100 H180 M220 100 H300 M340 100 H410" {...stroke} />
      <path d="M100 132 H180 M220 132 H300" {...stroke} strokeOpacity={0.6} />
      <circle cx="120" cy="176" r="18" {...stroke} />
      <circle cx="380" cy="176" r="18" {...stroke} />
      <path d="M180 176 H320" {...stroke} strokeOpacity={0.6} />
      <path d="M436 60 L470 40" {...stroke} />
      <circle cx="478" cy="36" r="6" {...stroke} />
    </svg>
  );
}

/* ── ch6 — fifty things ───────────────────────────────────────────────── */

export function Sketchwall(_props: ArtProps) {
  const marks: ReactNode[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const i = row * 9 + col;
      const seed = (i * 37) % 11;
      const x = 16 + col * 62;
      const y = 18 + row * 52;
      marks.push(
        <g key={i} transform={`translate(${x} ${y})`} opacity={0.35 + (seed % 5) * 0.13}>
          <rect x="0" y="0" width="44" height="34" rx="2" {...stroke} strokeDasharray={seed % 3 === 0 ? "3 4" : undefined} />
          <path
            d={
              seed % 3 === 0
                ? "M6 26 L18 12 L26 22 L38 8"
                : seed % 3 === 1
                  ? "M8 24 a8 8 0 0 1 16 0 M8 24 h16"
                  : "M6 8 h32 M6 16 h20 M6 24 h26"
            }
            {...stroke}
          />
        </g>,
      );
    }
  }
  return (
    <svg className="art art--sketchwall" viewBox="0 0 560 220" aria-hidden="true">
      {marks}
    </svg>
  );
}

/* ── ch7 — the amplifier ──────────────────────────────────────────────── */

export function Amp(_props: ArtProps) {
  return (
    <svg className="art art--amp" viewBox="0 0 260 300" aria-hidden="true">
      <rect x="16" y="40" width="228" height="200" rx="8" {...stroke} strokeWidth={1.4} />
      <rect x="34" y="58" width="120" height="90" rx="4" {...stroke} />
      <circle cx="94" cy="103" r="26" {...stroke} />
      <circle cx="94" cy="103" r="8" {...stroke} />
      <circle cx="196" cy="88" r="18" {...stroke} />
      <path d="M196 70 V106" {...stroke} strokeOpacity={0.7} />
      <path d="M34 172 H212" {...stroke} strokeOpacity={0.5} />
      <path d="M34 192 H150" {...stroke} strokeOpacity={0.4} strokeDasharray="3 5" />
      <path d="M34 212 H186" {...stroke} strokeOpacity={0.4} strokeDasharray="3 5" />
      <path d="M16 240 H244" {...stroke} strokeOpacity={0.5} />
    </svg>
  );
}

/* ── ch8 — pencil and red marks ───────────────────────────────────────── */

export function Pencil(_props: ArtProps) {
  return (
    <svg className="art art--pencil" viewBox="0 0 520 240" aria-hidden="true">
      <g transform="rotate(-18 260 120)">
        <rect x="150" y="96" width="210" height="34" rx="3" {...stroke} strokeWidth={1.4} />
        <path d="M150 96 L118 113 L150 130 Z" {...stroke} strokeWidth={1.4} />
        <path d="M124 108 L110 113 L124 118 Z" fill="currentColor" />
        <path d="M300 96 V130 M316 96 V130" {...stroke} strokeOpacity={0.6} />
      </g>
      <path d="M60 176 q40 -26 80 0 t80 0 t80 0" {...stroke} fill="none" stroke="var(--accent)" strokeWidth={5} />
      <path d="M60 200 q40 -20 80 0 t80 0" {...stroke} fill="none" stroke="var(--accent)" strokeWidth={3} strokeOpacity={0.6} />
      <path d="M60 218 H140" {...stroke} strokeOpacity={0.35} strokeDasharray="3 5" />
    </svg>
  );
}

/* ── ch9 — the spinning top ───────────────────────────────────────────── */

export function SpinningTop(_props: ArtProps) {
  return (
    <svg className="art art--top" viewBox="0 0 300 300" aria-hidden="true">
      <path d="M150 40 V96" {...stroke} strokeWidth={1.4} />
      <path d="M150 40 a10 10 0 1 1 0.1 0" {...stroke} />
      <path d="M66 176 H234 L158 268 Z" {...stroke} strokeWidth={1.4} />
      <path d="M78 176 H222" {...stroke} strokeWidth={1.6} />
      <path d="M104 196 H196" {...stroke} strokeOpacity={0.5} />
      <path d="M126 216 H174" {...stroke} strokeOpacity={0.4} />
      <path d="M40 130 a110 110 0 0 1 60 -34" {...stroke} strokeOpacity={0.45} strokeDasharray="4 6" />
      <path d="M260 130 a110 110 0 0 0 -60 -34" {...stroke} strokeOpacity={0.45} strokeDasharray="4 6" />
      <path d="M20 284 H280" {...stroke} strokeOpacity={0.5} />
    </svg>
  );
}

/* ── ch10 — the bulb ──────────────────────────────────────────────────── */

export function Bulb(_props: ArtProps) {
  return (
    <svg className="art art--bulb" viewBox="0 0 260 320" aria-hidden="true">
      <path d="M130 30 a78 78 0 0 1 46 140 v22 H84 v-22 A78 78 0 0 1 130 30 Z" {...stroke} strokeWidth={1.4} />
      <path d="M104 132 q10 -30 26 -34 q16 4 26 34" {...stroke} strokeOpacity={0.6} />
      <path d="M84 192 H176 M84 206 H176" {...stroke} />
      <path d="M104 220 q26 20 52 0" {...stroke} />
      <path d="M112 238 q18 14 36 0" {...stroke} strokeOpacity={0.6} />
      <g className="art--bulb-rays">
        <path d="M130 6 V-18 M58 30 L40 8 M202 30 L220 8 M30 84 L4 74 M230 84 L256 74" {...stroke} />
      </g>
    </svg>
  );
}

/* ── outro — drifting clouds ──────────────────────────────────────────── */

export function Clouds(_props: ArtProps) {
  return (
    <div className="clouds" aria-hidden="true">
      <svg viewBox="0 0 420 180" className="cloud cloud--1">
        <path d="M40 130 a44 44 0 0 1 6 -86 a58 58 0 0 1 106 -14 a42 42 0 0 1 30 74 a38 38 0 0 1 -8 26 Z" {...stroke} />
      </svg>
      <svg viewBox="0 0 420 180" className="cloud cloud--2">
        <path d="M60 140 a38 38 0 0 1 8 -74 a50 50 0 0 1 92 -12 a36 36 0 0 1 26 64 a32 32 0 0 1 -6 22 Z" {...stroke} />
      </svg>
      <svg viewBox="0 0 420 180" className="cloud cloud--3">
        <path d="M50 132 a40 40 0 0 1 8 -78 a54 54 0 0 1 98 -10 a38 38 0 0 1 22 68 a34 34 0 0 1 -8 20 Z" {...stroke} />
      </svg>
    </div>
  );
}

/* ── registry ─────────────────────────────────────────────────────────── */

export const ART: Record<string, (props: ArtProps) => ReactNode> = {
  wordmark: Wordmark,
  endword: EndWord,
  props: Props,
  roomframe: Roomframe,
  tabletop: Tabletop,
  ticket: Ticket,
  vignettes: Vignettes,
  speech: Speech,
  polaroid: Polaroid,
  train: Train,
  sketchwall: Sketchwall,
  amp: Amp,
  pencil: Pencil,
  top: SpinningTop,
  bulb: Bulb,
  clouds: Clouds,
};
