/**
 * A small, dependency-free markdown reader tailored to how this site renders
 * long-form "working manifesto" documents.
 *
 * It intentionally does not aim to be CommonMark complete. It understands the
 * subset the site needs:
 *
 *   - `#` / `##` / `###` headings
 *   - paragraphs (soft line breaks are preserved as separate lines)
 *   - `-` / `*` bullet lists
 *   - blockquotes (including the nested `> >` callout used by the hero)
 *   - `---` rules
 *   - inline `*italic*`, `**bold**` and `` `code` ``
 */

export type Inline = {
  type: "text" | "em" | "strong" | "code";
  value: string;
};

export type InlineLine = Inline[];

export type Block =
  | { type: "p"; lines: InlineLine[] }
  | { type: "ul"; items: InlineLine[] }
  | { type: "quote"; lines: string[] }
  | { type: "hr" };

export type Section = {
  /** stable slug, also used as the anchor id */
  id: string;
  /** heading depth 2 or 3 */
  level: number;
  /** raw heading text, without the leading `#`s */
  title: string;
  /** the literal marker, e.g. `##` — kept because the reading view shows it */
  marker: string;
  blocks: Block[];
};

export type Doc = {
  title: string;
  /** the hero callout, one string per line */
  quote: string[];
  sections: Section[];
  raw: string;
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’'".,:;!?()[\]#*`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Split `**bold**`, `*italic*` and `` `code` `` out of a raw line. */
export function parseInline(input: string): InlineLine {
  const out: Inline = { type: "text", value: "" };
  const nodes: Inline[] = [];
  let i = 0;

  const push = (type: Inline["type"], value: string) => {
    if (!value) return;
    if (out.value) {
      // copy — `out` is reused for the next run of plain text
      nodes.push({ type: "text", value: out.value });
      out.value = "";
    }
    nodes.push({ type, value });
  };

  while (i < input.length) {
    const rest = input.slice(i);

    const code = /^`([^`]+)`/.exec(rest);
    if (code) {
      push("code", code[1]);
      i += code[0].length;
      continue;
    }

    const strong = /^\*\*([^*]+)\*\*/.exec(rest);
    if (strong) {
      push("strong", strong[1]);
      i += strong[0].length;
      continue;
    }

    const em = /^\*([^*]+)\*/.exec(rest);
    if (em) {
      push("em", em[1]);
      i += em[0].length;
      continue;
    }

    out.value += input[i];
    i += 1;
  }

  if (out.value) nodes.push(out);
  return nodes;
}

/** Flatten inline nodes back to plain text. */
export function inlineToText(nodes: InlineLine): string {
  return nodes.map((n) => n.value).join("");
}

/**
 * Re-emit inline nodes as markdown-ish source, keeping the emphasis markers.
 * Scene copy is authored as raw text, so the markers survive the round trip.
 */
export function inlineToRaw(nodes: InlineLine): string {
  return nodes
    .map((n) => {
      if (n.type === "em") return `*${n.value}*`;
      if (n.type === "strong") return `**${n.value}**`;
      if (n.type === "code") return `\`${n.value}\``;
      return n.value;
    })
    .join("");
}

export function parseDoc(raw: string): Doc {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const doc: Doc = { title: "HUMAN.md", quote: [], sections: [], raw };

  let title = "";
  const quoteLines: string[] = [];
  const sections: Section[] = [];
  let current: Section | null = null;

  let buffer: string[] = [];
  let listBuffer: InlineLine[] = [];

  const flushParagraph = () => {
    if (!buffer.length) return;
    const lines2 = buffer.map(parseInline);
    if (current) current.blocks.push({ type: "p", lines: lines2 });
    buffer = [];
  };

  const flushList = () => {
    if (!listBuffer.length) return;
    if (current) current.blocks.push({ type: "ul", items: listBuffer });
    listBuffer = [];
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
  };

  let inHeroQuote = false;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.startsWith(">")) {
      flushAll();
      const inner = line.replace(/^>\s?/, "");
      // `> >` is a nested quote — the site uses it as the hero callout.
      const nested = inner.startsWith(">");
      const text = (nested ? inner.replace(/^>\s?/, "") : inner).trim();
      if (text) quoteLines.push(text);
      inHeroQuote = true;
      continue;
    }

    if (inHeroQuote) {
      inHeroQuote = false;
      flushAll();
    }

    if (!line.trim()) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      flushAll();
      const marker = heading[1];
      const text = heading[2].trim();
      if (marker === "#") {
        title = text;
        continue;
      }
      current = {
        id: slugify(text),
        level: marker.length,
        title: text,
        marker,
        blocks: [],
      };
      sections.push(current);
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      flushAll();
      if (current) current.blocks.push({ type: "hr" });
      continue;
    }

    const bullet = /^[-*]\s+(.*)$/.exec(line.trim());
    if (bullet) {
      flushParagraph();
      listBuffer.push(parseInline(bullet[1]));
      continue;
    }

    listBuffer.length && flushList();
    buffer.push(line.trim());
  }

  flushAll();

  doc.title = title || doc.title;
  doc.quote = quoteLines;
  doc.sections = sections;
  return doc;
}

/** Every paragraph of a section, flattened to plain text. */
export function sectionParagraphs(section: Section): string[] {
  const out: string[] = [];
  for (const block of section.blocks) {
    if (block.type === "p") {
      for (const line of block.lines) out.push(inlineToText(line));
    }
  }
  return out;
}

/** Every bullet of a section, flattened to plain text. */
export function sectionItems(section: Section): string[] {
  const out: string[] = [];
  for (const block of section.blocks) {
    if (block.type === "ul") {
      for (const item of block.items) out.push(inlineToText(item));
    }
  }
  return out;
}

export function findSection(doc: Doc, id: string): Section | undefined {
  return doc.sections.find((s) => s.id === id);
}
