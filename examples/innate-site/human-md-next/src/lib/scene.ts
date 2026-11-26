/**
 * Scene model.
 *
 * A scene is a full-viewport "chapter" of the scroll narrative. Every scene
 * owns a background, a foreground colour and a list of blocks. Blocks declare
 * *when* they reveal themselves (`at`, in scene-local progress 0..1) and *how
 * long* the reveal takes (`dur`).
 *
 * The scroll engine never re-renders React. It reads the block metadata out of
 * the DOM and writes a single `--t` custom property per block, so the CSS owns
 * the motion.
 */

export type BlockKind =
  | "eyebrow"
  | "headline"
  | "body"
  | "list"
  | "quote"
  | "rule"
  | "art"
  | "note";

export type Size = "word" | "head" | "cap" | "say" | "note" | "mono";

export type SceneBlock = {
  kind: BlockKind;
  /** reveal start, scene-local progress 0..1 */
  at: number;
  /** reveal duration, scene-local progress */
  dur: number;
  /** plain text content */
  text?: string;
  /** multiple lines of text */
  lines?: string[];
  /** list items */
  items?: string[];
  /** font treatment */
  size?: Size;
  /** serif (Instrument) vs display (Bricolage) */
  face?: "display" | "serif" | "mono";
  /** italics for display text */
  italic?: boolean;
  /** 100..900 weight for display text */
  weight?: number;
  /** horizontal placement */
  align?: "left" | "center" | "right";
  /** css length for text width */
  width?: string;
  /** css colour override */
  color?: string;
  /** css length for the top offset */
  top?: string;
  /** css length for the left offset */
  left?: string;
  /** rotate / scale / translate, used by art blocks */
  transform?: string;
  /** named art component */
  art?: string;
  /** background colour for art blocks that own a surface */
  surface?: string;
  /** draw a rule under the block */
  underline?: boolean;
  /** render the text with a paper "pill" behind it */
  pill?: boolean;
  /** extra class names */
  className?: string;
};

export type Scene = {
  /** anchor id, matched by the index cards */
  id: string;
  /** how long the scene occupies, in viewport heights */
  len: number;
  /** css background for the scene surface */
  bg?: string;
  /** foreground colour */
  fg?: string;
  /** true when the scene sits on a dark surface */
  dark?: boolean;
  /** layout variant, used by the renderer for scene-specific scaffolding */
  variant?: string;
  /** custom property bag handed to the scene layer */
  vars?: Record<string, string>;
  blocks: SceneBlock[];
};

export function block(
  kind: BlockKind,
  props: Omit<SceneBlock, "kind" | "at" | "dur"> & { at?: number; dur?: number },
): SceneBlock {
  return {
    kind,
    at: props.at ?? 0,
    dur: props.dur ?? 0.22,
    ...props,
  };
}
