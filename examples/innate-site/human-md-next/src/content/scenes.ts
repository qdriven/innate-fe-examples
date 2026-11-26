/**
 * The 16 scenes of the narrative.
 *
 * Every word of body copy is pulled out of the markdown document, so dropping a
 * new `content/*.md` in place re-skins the whole site. Only the *art direction*
 * — palette, layout, which template renders a section — lives here.
 */

import { findSection, inlineToRaw, sectionItems, type Doc, type Section } from "@/lib/doc";
import { block, type Scene } from "@/lib/scene";

const C = {
  ink: "#201e1f",
  paper: "#f4efe8",
  accent: "#fc4109",
  pink: "#ffabc8",
  purple: "#e7bfff",
  blue: "#5d9dc5",
  green: "#1c3d24",
  lilac: "#cb9cf8",
  bottle: "#26512f",
  mint: "#69b488",
  tomato: "#e83729",
  wall: "#0b41c2",
  ground: "#cf4a1a",
  floor: "#d1c2af",
  ocher: "#c7963c",
  c3: "#b0be77",
  c4: "#c9a5f8",
  c5: "#0f3ed4",
  c10: "#f8d867",
  night: "#201e1f",
};

function pick(doc: Doc, matcher: RegExp): Section {
  const found = doc.sections.find((s) => matcher.test(s.title));
  if (!found) throw new Error(`section not found: ${matcher}`);
  return found;
}

/** Paragraph `i` of a section, as an array of lines (markers preserved). */
function para(section: Section, i: number): string[] {
  const paragraphs: string[][] = [];
  for (const b of section.blocks) {
    if (b.type === "p") paragraphs.push(b.lines.map(inlineToRaw));
  }
  return paragraphs[i] ?? [];
}

function items(section: Section): string[] {
  return sectionItems(section);
}

export function buildScenes(doc: Doc): Scene[] {
  const sFile = pick(doc, /^what this file is/);
  const sCh1 = pick(doc, /^1\./);
  const sCh2 = pick(doc, /^2\./);
  const sCh3 = pick(doc, /^3\./);
  const sCh4 = pick(doc, /^4\./);
  const sCh5 = pick(doc, /^5\./);
  const sCh6 = pick(doc, /^6\./);
  const sCh7 = pick(doc, /^7\./);
  const sCh8 = pick(doc, /^8\./);
  const sCh9 = pick(doc, /^9\./);
  const sCh10 = pick(doc, /^10\./);
  const sStop = pick(doc, /^things I am trying to stop doing/);
  const sMore = pick(doc, /^things I am trying to do more/);

  /** "1 break the rule on purpose" — used by the job table. */
  const chapters = doc.sections
    .filter((s) => /^\d+\./.test(s.title))
    .map((s) => s.title.replace(/\.\s*/, " "));

  const scenes: Scene[] = [];

  // ── 1. open ───────────────────────────────────────────────────────────────
  scenes.push({
    id: "open",
    len: 2.4,
    variant: "open",
    bg: C.wall,
    fg: C.paper,
    blocks: [
      block("art", { art: "wordmark", at: 0.02, dur: 0.3, className: "b-wordmark" }),
      block("art", { art: "props", at: 0.06, dur: 0.36, className: "b-props" }),
      block("quote", {
        at: 0.3,
        dur: 0.24,
        lines: doc.quote,
        face: "mono",
        color: C.ink,
        className: "b-hero-quote",
      }),
      block("note", {
        at: 0.52,
        dur: 0.2,
        text: "BRIANA (MAZZIO) MAY",
        face: "mono",
        className: "b-hero-by",
      }),
      block("note", {
        at: 0.58,
        dur: 0.2,
        text: "APR 28, 2026",
        face: "mono",
        className: "b-hero-date",
      }),
      block("note", { at: 0.64, dur: 0.2, text: "scroll", face: "mono", className: "b-hero-scroll" }),
    ],
  });

  // ── 2. what this file is ─────────────────────────────────────────────────
  scenes.push({
    id: "file",
    len: 2.2,
    variant: "lt",
    bg: C.pink,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.04, dur: 0.18, text: "##", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.08,
        dur: 0.34,
        text: "what this file is",
        size: "head",
        weight: 800,
        face: "display",
        color: C.ink,
        className: "b-file-head",
      }),
      block("body", {
        at: 0.28,
        dur: 0.42,
        lines: para(sFile, 0),
        size: "cap",
        face: "display",
        color: C.ink,
        className: "b-file-body",
      }),
      block("art", { art: "roomframe", at: 0.2, dur: 0.3, className: "b-roomframe" }),
    ],
  });

  // ── 3. taste ──────────────────────────────────────────────────────────────
  scenes.push({
    id: "taste",
    len: 2.0,
    variant: "taste",
    bg: `linear-gradient(var(--wall) 0 58%, var(--ground) 58% 100%)`,
    fg: C.paper,
    dark: true,
    vars: { wall: C.wall, ground: C.ground },
    blocks: [
      block("headline", {
        at: 0.05,
        dur: 0.26,
        text: "I keep coming back to the word",
        size: "say",
        weight: 300,
        face: "display",
        color: C.paper,
        align: "center",
        className: "b-taste-lead",
      }),
      block("headline", {
        at: 0.18,
        dur: 0.26,
        text: "“taste”",
        size: "say",
        weight: 300,
        face: "serif",
        italic: true,
        color: C.paper,
        align: "center",
        pill: true,
        className: "b-taste-word",
      }),
      block("headline", {
        at: 0.3,
        dur: 0.28,
        text: "and I keep finding it too small.",
        size: "say",
        weight: 300,
        face: "display",
        color: C.paper,
        align: "center",
        className: "b-taste-tail",
      }),
      block("headline", {
        at: 0.3,
        dur: 0.32,
        text: "Taste is the surface. There is a whole engine underneath it — and that engine is the part the model can’t have.",
        size: "cap",
        weight: 300,
        face: "display",
        color: C.paper,
        className: "b-taste-surface",
      }),
      block("headline", {
        at: 0.56,
        dur: 0.3,
        text: "Yet. Maybe ever. I don’t know. I’m not in that argument. I’m in this one:",
        size: "cap",
        weight: 300,
        face: "display",
        color: C.ink,
        className: "b-taste-under",
      }),
    ],
  });

  // ── 4. the actual job ─────────────────────────────────────────────────────
  const jobPara = para(sCh1, 0);
  scenes.push({
    id: "job",
    len: 2.6,
    variant: "table",
    bg: C.paper,
    fg: C.ink,
    blocks: [
      block("headline", {
        at: 0.03,
        dur: 0.3,
        text: "the actual (human) job",
        size: "word",
        weight: 800,
        face: "display",
        align: "center",
        className: "b-job-head",
      }),
      block("body", {
        at: 0.18,
        dur: 0.26,
        lines: jobPara.length ? [jobPara.join(" ")] : [],
        size: "note",
        face: "display",
        align: "center",
        className: "b-job-body",
      }),
      block("art", { art: "tabletop", items: chapters, at: 0.34, dur: 0.4, className: "b-tabletop" }),
    ],
  });

  // ── 5. ch1 — break the rule on purpose ───────────────────────────────────
  scenes.push({
    id: "ch1",
    len: 2.2,
    variant: "ticket",
    bg: C.c5,
    fg: C.paper,
    dark: true,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 1", face: "mono", color: C.pink, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "break the rule on purpose",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("art", { art: "ticket", lines: para(sCh1, 1), at: 0.14, dur: 0.34, className: "b-ticket" }),
      block("list", {
        at: 0.42,
        dur: 0.3,
        items: para(sCh1, 1),
        face: "display",
        size: "cap",
        className: "b-ch1-rules",
      }),
      block("note", {
        at: 0.66,
        dur: 0.26,
        text: "If you can’t say why you broke it, you didn’t break it, you just missed.",
        face: "serif",
        italic: true,
        size: "note",
        color: C.accent,
        className: "b-ch1-note",
      }),
    ],
  });

  // ── 6. ch2 — find the thing in the weird place ───────────────────────────
  scenes.push({
    id: "ch2",
    len: 2.2,
    variant: "ruler",
    bg: C.blue,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 2", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "find the thing in the weird place",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("body", {
        at: 0.18,
        dur: 0.24,
        lines: para(sCh2, 0),
        size: "cap",
        face: "display",
        className: "b-ch2-body",
      }),
      block("art", { art: "vignettes", items: items(sCh2), at: 0.3, dur: 0.34, className: "b-vignettes" }),
      block("note", {
        at: 0.56,
        dur: 0.26,
        text: "A model averages the internet. A human walks somewhere strange and brings back something unexpected.",
        face: "serif",
        italic: true,
        size: "note",
        color: C.accent,
        className: "b-ch2-note",
      }),
    ],
  });

  // ── 7. ch3 — advocate for the human and humanity ─────────────────────────
  scenes.push({
    id: "ch3",
    len: 2.0,
    variant: "cups",
    bg: C.c3,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 3", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "advocate for the human and humanity",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("body", {
        at: 0.18,
        dur: 0.24,
        lines: [(para(sCh3, 0)[0] ?? "").split(". ")[0] + "."],
        size: "note",
        face: "display",
        className: "b-ch3-body",
      }),
      block("art", {
        art: "speech",
        text: "and what does this feel like for the person on the other end of it.",
        at: 0.26,
        dur: 0.3,
        className: "b-speech",
      }),
      block("list", {
        at: 0.42,
        dur: 0.3,
        items: [
          "is it on-brand.",
          "does it convert.",
        ],
        face: "display",
        size: "cap",
        className: "b-ch3-strikes",
      }),
      block("headline", {
        at: 0.62,
        dur: 0.3,
        text: "What does it feel like? What good does it do?",
        size: "cap",
        weight: 300,
        face: "serif",
        italic: true,
        align: "center",
        className: "b-ch3-feel",
      }),
    ],
  });

  // ── 8. ch4 — design for emotional resonance ───────────────────────────────
  scenes.push({
    id: "ch4",
    len: 2.0,
    variant: "polaroid",
    bg: C.c4,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 4", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "design for emotional resonance, not correctness",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("art", { art: "polaroid", at: 0.16, dur: 0.32, className: "b-polaroid" }),
      block("list", {
        at: 0.4,
        dur: 0.3,
        items: para(sCh4, 0),
        face: "display",
        size: "cap",
        className: "b-ch4-list",
      }),
      block("note", {
        at: 0.66,
        dur: 0.26,
        text: "“Correct” is the lowest bar in the building. Step over it and keep walking.",
        face: "display",
        size: "note",
        className: "b-ch4-note",
      }),
    ],
  });

  // ── 9. ch5 — seek delight, not delivery ───────────────────────────────────
  scenes.push({
    id: "ch5",
    len: 2.0,
    variant: "train",
    bg: C.c5,
    fg: C.paper,
    dark: true,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 5", face: "mono", color: C.pink, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "seek delight, not delivery",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head" },
      ),
      block("art", { art: "train", at: 0.18, dur: 0.34, className: "b-train" }),
      block("body", {
        at: 0.4,
        dur: 0.3,
        lines: para(sCh5, 0),
        size: "cap",
        face: "display",
        align: "center",
        className: "b-ch5-body",
      }),
      block("headline", {
        at: 0.68,
        dur: 0.26,
        text: "If it’s not at least a little bit fun, why are we here?",
        size: "note",
        weight: 700,
        face: "display",
        align: "center",
        className: "b-ch5-note",
      }),
    ],
  });

  // ── 10. ch6 — experiment ruthlessly ──────────────────────────────────────
  scenes.push({
    id: "ch6",
    len: 2.0,
    variant: "sketch",
    bg: `linear-gradient(160deg, ${C.lilac} 0 50%, ${C.bottle} 50% 100%)`,
    fg: C.ink,
    vars: { lilac: C.lilac, bottle: C.bottle },
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 6", face: "mono", color: C.accent, className: "b-eyebrow b-eyebrow-right" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "experiment ruthlessly, ship more than you opine",
        size: "head",
        weight: 800,
        face: "display",
        align: "right",
        className: "b-ch-head b-ch-head-right",
      }),
      block("art", { art: "sketchwall", at: 0.16, dur: 0.34, className: "b-sketchwall" }),
      block("list", {
        at: 0.38,
        dur: 0.3,
        items: para(sCh6, 0),
        face: "display",
        size: "cap",
        className: "b-ch6-list",
      }),
      block("headline", {
        at: 0.66,
        dur: 0.28,
        text: "Make 50 things. Throw away 47. Talk about the 3.",
        size: "cap",
        weight: 300,
        face: "serif",
        italic: true,
        color: C.accent,
        className: "b-ch6-take",
      }),
    ],
  });

  // ── 11. ch7 — own the output. fully. ─────────────────────────────────────
  scenes.push({
    id: "ch7",
    len: 2.2,
    variant: "mirror",
    bg: C.night,
    fg: C.paper,
    dark: true,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 7", face: "mono", color: C.pink, className: "b-eyebrow" }),
      block("headline", {
        at: 0.05,
        dur: 0.3,
        text: "own the output. fully.",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("headline", {
        at: 0.16,
        dur: 0.28,
        text: "If the AI output is bad, the AI did not fail you. You failed it.",
        size: "cap",
        weight: 300,
        face: "display",
        className: "b-ch7-failed",
      }),
      block("art", { art: "amp", at: 0.24, dur: 0.32, className: "b-amp" }),
      block("list", {
        at: 0.4,
        dur: 0.3,
        items: [
          "You picked the tool.",
          "You wrote the prompt.",
          "You accepted the result.",
          "You shipped it.",
        ],
        face: "display",
        size: "cap",
        className: "b-ch7-list",
      }),
      block("note", {
        at: 0.68,
        dur: 0.26,
        text: "AI is not the great equalizer, it is the great amplifier.",
        face: "serif",
        italic: true,
        size: "note",
        color: C.pink,
        className: "b-ch7-amp",
      }),
    ],
  });

  // ── 12. ch8 — design with it, not next to it ──────────────────────────────
  scenes.push({
    id: "ch8",
    len: 2.0,
    variant: "pencil",
    bg: `linear-gradient(120deg, ${C.mint} 0 52%, ${C.tomato} 52% 100%)`,
    fg: C.ink,
    vars: { mint: C.mint, tomato: C.tomato },
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 8", face: "mono", color: C.accent, className: "b-eyebrow b-eyebrow-right" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "design with it, not next to it",
        size: "head",
        weight: 800,
        face: "display",
        align: "right",
        className: "b-ch-head b-ch-head-right",
      }),
      block("art", { art: "pencil", at: 0.18, dur: 0.32, className: "b-pencil" }),
      block("list", {
        at: 0.38,
        dur: 0.28,
        items: para(sCh8, 0).slice(0, 2),
        face: "display",
        size: "cap",
        className: "b-ch8-list",
      }),
      block("body", {
        at: 0.56,
        dur: 0.3,
        lines: para(sCh8, 0).slice(2),
        size: "cap",
        face: "display",
        className: "b-ch8-body",
      }),
    ],
  });

  // ── 13. ch9 — play with purpose ──────────────────────────────────────────
  scenes.push({
    id: "ch9",
    len: 2.0,
    variant: "top",
    bg: C.pink,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 9", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "play with purpose. and play for play.",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("art", { art: "top", at: 0.18, dur: 0.32, className: "b-top" }),
      block("list", {
        at: 0.4,
        dur: 0.3,
        items: para(sCh9, 0).slice(0, 3),
        face: "display",
        size: "cap",
        className: "b-ch9-list",
      }),
      block("body", {
        at: 0.66,
        dur: 0.28,
        lines: para(sCh9, 0).slice(3),
        size: "note",
        face: "display",
        className: "b-ch9-body",
      }),
    ],
  });

  // ── 14. ch10 — be a builder and an ideas person ───────────────────────────
  scenes.push({
    id: "ch10",
    len: 2.0,
    variant: "bulb",
    bg: C.c10,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "### 10", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.06,
        dur: 0.3,
        text: "be a builder and an ideas person",
        size: "head",
        weight: 800,
        face: "display",
        className: "b-ch-head",
      }),
      block("art", { art: "bulb", at: 0.16, dur: 0.32, className: "b-bulb" }),
      block("body", {
        at: 0.38,
        dur: 0.28,
        lines: [(para(sCh10, 0)[0] ?? "").split(". ").slice(0, 3).join(". ") + "."],
        size: "cap",
        face: "display",
        className: "b-ch10-body",
      }),
      block("headline", {
        at: 0.66,
        dur: 0.28,
        text: "Learn the other half. It’s never been cheaper to learn it.",
        size: "cap",
        weight: 300,
        face: "serif",
        italic: true,
        color: C.accent,
        className: "b-ch10-note",
      }),
    ],
  });

  // ── 15. stop doing / do more ─────────────────────────────────────────────
  scenes.push({
    id: "stop",
    len: 2.4,
    variant: "notepad",
    bg: C.paper,
    fg: C.ink,
    blocks: [
      block("eyebrow", { at: 0.02, dur: 0.16, text: "##", face: "mono", color: C.accent, className: "b-eyebrow" }),
      block("headline", {
        at: 0.05,
        dur: 0.28,
        text: "things I am trying to stop doing",
        size: "cap",
        weight: 800,
        face: "display",
        className: "b-stop-head",
      }),
      block("list", {
        at: 0.2,
        dur: 0.32,
        items: items(sStop),
        face: "display",
        size: "note",
        className: "b-stop-list",
      }),
      block("rule", { at: 0.54, dur: 0.24, className: "b-stop-rule" }),
      block("headline", {
        at: 0.58,
        dur: 0.28,
        text: "things I am trying to do more",
        size: "cap",
        weight: 800,
        face: "display",
        className: "b-more-head",
      }),
      block("list", {
        at: 0.7,
        dur: 0.32,
        items: items(sMore),
        face: "display",
        size: "note",
        className: "b-more-list",
      }),
    ],
  });

  // ── 16. outro ────────────────────────────────────────────────────────────
  scenes.push({
    id: "outro",
    len: 2.4,
    variant: "outro",
    bg: C.night,
    fg: C.paper,
    dark: true,
    blocks: [
      block("art", { art: "clouds", at: 0.02, dur: 0.3, className: "b-clouds" }),
      block("headline", {
        at: 0.14,
        dur: 0.3,
        text: "This file will be wrong in six months. That is fine.",
        size: "cap",
        weight: 300,
        face: "display",
        align: "center",
        className: "b-outro-r1",
      }),
      block("headline", {
        at: 0.34,
        dur: 0.32,
        text: "I’d rather be specifically wrong than vaguely correct.",
        size: "cap",
        weight: 300,
        face: "serif",
        italic: true,
        color: C.accent,
        align: "center",
        className: "b-outro-r2",
      }),
      block("art", { art: "endword", at: 0.56, dur: 0.34, className: "b-endword" }),
      block("note", {
        at: 0.72,
        dur: 0.24,
        text: "— b.\nlast touched, kitchen table, late.",
        face: "mono",
        align: "right",
        className: "b-outro-sign",
      }),
    ],
  });

  return scenes;
}
