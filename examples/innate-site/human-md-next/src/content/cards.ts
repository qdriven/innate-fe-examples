import type { Doc } from "@/lib/doc";
import type { Scene } from "@/lib/scene";
import type { IndexCardData } from "@/components/Chrome";

const SURFACE: Record<string, string> = {
  open: "#0b41c2",
  file: "#ffabc8",
  taste: "#cf4a1a",
  job: "#f4efe8",
  ch1: "#004edf",
  ch2: "#5d9dc5",
  ch3: "#b0be77",
  ch4: "#c9a5f8",
  ch5: "#0f3ed4",
  ch6: "#cb9cf8",
  ch7: "#201e1f",
  ch8: "#69b488",
  ch9: "#ffabc8",
  ch10: "#f8d867",
  stop: "#f4efe8",
  outro: "#201e1f",
};

/** The "index" card wall: one card per scene, plus a link to the raw file. */
export function buildCards(doc: Doc, scenes: Scene[]): IndexCardData[] {
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const section = (matcher: RegExp) => doc.sections.find((s) => matcher.test(s.title));

  const cards: IndexCardData[] = [];

  const push = (
    id: string,
    n: string,
    t: string,
    back: string,
    surface?: string,
    href?: string,
  ) => {
    cards.push({
      id,
      n,
      t,
      back,
      surface: surface ?? SURFACE[id] ?? "#f4efe8",
      href,
    });
  };

  push("open", "H", "HUMAN.md", "a working manifesto. notes-to-self, mostly.");
  push("file", "?", "what this file is", "a reminder, in plain text, of what humans bring to the table.");
  push("job", "J", "the actual job", "ten things the model can’t have. yet.");

  for (let n = 1; n <= 10; n++) {
    const sec = section(new RegExp(`^${n}\\.`));
    const scene = byId.get(`ch${n}`);
    push(
      `ch${n}`,
      String(n),
      sec ? sec.title.replace(/^\d+\.\s*/, "") : scene?.id ?? String(n),
      sec ? firstSentence(sec) : "",
    );
  }

  push("stop", "±", "things I am trying to stop doing / do more", "the two lists that keep this honest.");
  push("outro", "— b.", "This file will be wrong in six months. That is fine.", "last touched, kitchen table, late.");
  push("md", "#", "read the .md file", "the raw source, exactly as written.", "#f3ead8", "/read");

  return cards;
}

function firstSentence(section: { blocks: unknown[] }): string {
  for (const b of section.blocks as { type: string; lines?: { value: string }[][] }[]) {
    if (b.type !== "p" || !b.lines?.length) continue;
    const text = b.lines[0].map((n) => n.value).join("");
    const cut = text.split(/(?<=\.)\s/)[0];
    return cut.length > 110 ? `${cut.slice(0, 107)}…` : cut;
  }
  return "";
}

/** The breadcrumb shown in the HUD for each scene. */
export function buildCrumbs(doc: Doc): Record<string, string> {
  const crumbs: Record<string, string> = { open: "", taste: "", outro: "" };
  const find = (m: RegExp) => doc.sections.find((s) => m.test(s.title));

  const file = find(/^what this file is/);
  if (file) crumbs.file = `${file.marker} ${file.title}`;

  const job = find(/^the actual job/);
  if (job) crumbs.job = `${job.marker} ${job.title}`;

  for (let n = 1; n <= 10; n++) {
    const sec = find(new RegExp(`^${n}\\.`));
    if (sec) crumbs[`ch${n}`] = `${sec.marker} ${sec.title}`;
  }

  const stop = find(/^things I am trying to stop doing/);
  if (stop) crumbs.stop = `${stop.marker} ${stop.title}`;

  return crumbs;
}
