"use client";

import type { CSSProperties, ReactNode } from "react";
import { ART } from "@/components/art";
import type { Scene, SceneBlock } from "@/lib/scene";

const SIZE_VAR: Record<string, string> = {
  word: "var(--fs-word)",
  head: "var(--fs-head)",
  cap: "var(--fs-cap)",
  say: "var(--fs-say)",
  note: "var(--fs-note)",
  mono: "var(--fs-mono)",
};

const FACE_VAR: Record<string, string> = {
  display: "var(--f-display)",
  serif: "var(--f-serif)",
  mono: "var(--f-mono)",
};

const INLINE_RE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;

/** Renders the small inline vocabulary the document uses. */
function renderInline(text: string): ReactNode[] {
  return text.split(INLINE_RE).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    if (/^`[^`]+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
    return <span key={i}>{part}</span>;
  });
}

function blockStyle(block: SceneBlock): CSSProperties {
  const style: CSSProperties = {};
  if (block.size) style.fontSize = SIZE_VAR[block.size];
  if (block.face) style.fontFamily = FACE_VAR[block.face];
  if (block.weight) style.fontWeight = block.weight;
  if (block.italic) style.fontStyle = "italic";
  if (block.align) style.textAlign = block.align;
  if (block.width) style.width = block.width;
  if (block.color) style.color = block.color;
  if (block.top) style.top = block.top;
  if (block.left) style.left = block.left;
  if (block.transform) style.transform = block.transform;
  return style;
}

function BlockView({ block, index }: { block: SceneBlock; index: number }) {
  const cls = ["b", `b--${block.kind}`, block.className].filter(Boolean).join(" ");
  const base: CSSProperties & Record<string, string | number> = { "--t": 0, "--i": index };
  const attrs = {
    className: cls,
    "data-at": block.at,
    "data-dur": block.dur,
    style: { ...base, ...blockStyle(block) } as CSSProperties,
  };

  switch (block.kind) {
    case "art": {
      const Art = ART[block.art ?? ""];
      if (!Art) return null;
      return (
        <div {...attrs}>
          <Art text={block.text} lines={block.lines} items={block.items} />
        </div>
      );
    }
    case "headline":
      return (
        <h2 {...attrs}>
          {block.pill ? (
            <span className="b__pill">{renderInline(block.text ?? "")}</span>
          ) : (
            renderInline(block.text ?? "")
          )}
        </h2>
      );
    case "eyebrow":
      return <p {...attrs}>{block.text}</p>;
    case "note":
      return (
        <p {...attrs}>
          {(block.text ?? "").split("\n").map((line, i) => (
            <span key={i} className="b__line">
              {renderInline(line)}
            </span>
          ))}
        </p>
      );
    case "body":
      return (
        <p {...attrs}>
          {(block.lines ?? []).map((line, i) => (
            <span key={i} className="b__line">
              {renderInline(line)}
            </span>
          ))}
        </p>
      );
    case "list":
      return (
        <ul {...attrs}>
          {(block.items ?? []).map((item, i) => (
            <li key={i} className="b__item">
              <span className="b__marker" aria-hidden="true" />
              <span className="b__text">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote {...attrs}>
          {(block.lines ?? []).map((line, i) => (
            <p key={i} className="b__line">
              <span className="b__caret">&gt;</span>
              {renderInline(line)}
            </p>
          ))}
        </blockquote>
      );
    case "rule":
      return (
        <div {...attrs}>
          <i className="b__rule" />
        </div>
      );
    default:
      return null;
  }
}

export function SceneLayer({ scene, index }: { scene: Scene; index: number }) {
  return (
    <div
      className={`L L--${scene.variant ?? "plain"}`}
      data-scene={scene.id}
      data-vu={scene.len}
      data-intro={index === 0 ? "1" : undefined}
      style={{ "--scene-bg": scene.bg, "--scene-fg": scene.fg, ...(scene.vars ?? {}) } as CSSProperties}
    >
      <div className="L__bg" />
      <div className="L__content">
        {scene.blocks.map((b, i) => (
          <BlockView key={i} block={b} index={i} />
        ))}
      </div>
    </div>
  );
}

export function Stage({ scenes }: { scenes: Scene[] }) {
  return (
    <div id="stage">
      {scenes.map((scene, i) => (
        <SceneLayer key={scene.id} scene={scene} index={i} />
      ))}
    </div>
  );
}
