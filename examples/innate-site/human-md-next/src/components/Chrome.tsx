"use client";

import { useEffect, useRef } from "react";

export function Grain() {
  return <div className="grain" aria-hidden="true" />;
}

export function Hud({
  crumb,
  indexOpen,
  onToggleIndex,
  onOpenFile,
  onTop,
}: {
  crumb: string;
  indexOpen: boolean;
  onToggleIndex: () => void;
  onOpenFile: () => void;
  onTop: () => void;
}) {
  return (
    <header className="hud">
      <div className="hud__l">
        <button className="hud-mug" onClick={onTop} aria-label="回到顶部">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path
              d="M14 16 h30 v26 a10 10 0 0 1 -10 10 h-10 a10 10 0 0 1 -10 -10 Z"
              fill="#efe7d6"
              stroke="#201e1f"
              strokeWidth="1.2"
            />
            <path
              d="M44 22 a10 10 0 0 1 0 14"
              fill="none"
              stroke="#201e1f"
              strokeWidth="1.2"
            />
            <path d="M18 52 h22" stroke="#201e1f" strokeWidth="1.2" fill="none" />
            <g className="hud-mug__eye">
              <path
                d="M22 30 q6 -7 12 0 q-6 7 -12 0 Z"
                fill="none"
                stroke="#201e1f"
                strokeWidth="1.2"
              />
              <path d="M24 32 l3 3 l5 -6" fill="none" stroke="#201e1f" strokeWidth="1.3" />
            </g>
          </svg>
        </button>
        <button className="hud-file" onClick={onOpenFile}>
          HUMAN.md
          <i className="hud-file__dot" />
        </button>
        <button className={`hud-crumb ${crumb ? "is-on" : ""}`} onClick={onOpenFile}>
          {crumb}
        </button>
      </div>
      <div className="hud__r">
        <button className="pill hud-watch" onClick={onOpenFile}>
          watch
        </button>
        <button
          className="pill hud-index"
          onClick={onToggleIndex}
          aria-expanded={indexOpen}
          aria-label={indexOpen ? "关闭索引" : "打开索引"}
        >
          <span>index</span>
          <span className="hud-index__i" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>
    </header>
  );
}

export type IndexCardData = {
  id: string;
  n: string;
  t: string;
  back: string;
  surface: string;
  href?: string;
};

/** Pick a readable foreground for a card surface. */
function glyphOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#f4efe8";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.42 ? "#201e1f" : "#f4efe8";
}

export function IndexPanel({
  open,
  cards,
  onClose,
  onPick,
}: {
  open: boolean;
  cards: IndexCardData[];
  onClose: () => void;
  onPick: (id: string, href?: string) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <nav className={`index ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="index__track" ref={trackRef}>
        {cards.map((card, i) => (
          <a
            key={card.id}
            className={`index-card ${card.href ? "index-card--file" : ""}`}
            href={card.href ?? `#${card.id}`}
            onClick={(e) => {
              e.preventDefault();
              onPick(card.id, card.href);
            }}
            style={{ "--i": i } as React.CSSProperties}
          >
            <div className="index-card__in">
              <div className="index-card__face">
                <div className="index-card__pic" style={{ background: card.surface }}>
                  <span className="index-card__glyph" style={{ color: glyphOn(card.surface) }}>
                    {card.n}
                  </span>
                </div>
                <span className="index-card__n">{card.n}</span>
                <span className="index-card__t">{card.t}</span>
              </div>
              <div className="index-card__back" style={{ background: card.surface }}>
                <span className="index-card__backtext" style={{ color: glyphOn(card.surface) }}>
                  {card.back}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function FileModal({
  open,
  name,
  raw,
  onClose,
}: {
  open: boolean;
  name: string;
  raw: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="file is-open" role="dialog" aria-modal="true" aria-label={name}>
      <div className="file__scrim" onClick={onClose} />
      <div className="file__win">
        <div className="file__bar">
          <span className="file__name">{name}</span>
          <button className="file__btn" onClick={onClose}>
            close
          </button>
        </div>
        <pre className="file__text">{raw}</pre>
      </div>
    </div>
  );
}
