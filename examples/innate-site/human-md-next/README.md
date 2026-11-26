# human-md-next

A Next.js re-implementation of [human-md.ai](https://www.human-md.ai/) — the scroll‑driven
"working manifesto" site — built as a reusable **narrative engine** rather than a one‑off page.

Everything on screen is driven by a single markdown file. Swap the document, and the site
becomes a different story with the same art direction.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

---

## What it does

| Feature | Where |
|---|---|
| 16 scroll scenes on a pinned stage | `src/content/scenes.ts` |
| Markdown → structured document | `src/lib/doc.ts` |
| Scroll engine (progress, cross‑fade, block reveal) | `src/lib/useScrollEngine.ts` |
| Inline SVG illustration set | `src/components/art/index.tsx` |
| HUD (mug, breadcrumb, watch/index) | `src/components/Chrome.tsx` |
| `index` card wall | `src/components/Chrome.tsx` |
| Terminal‑style `.md` viewer | `src/components/Chrome.tsx` |
| Plain reading view | `src/app/read/page.tsx` |

### The three modes

- **watch** — the default. A fixed stage; a tall invisible driver provides the scroll length.
  Each scene owns a slice of that scroll and reveals its blocks as you travel through it.
- **index** — the ochre card wall. 16 cards, one per scene, each a 3D flip card that scrolls
  you to its scene.
- **read** — `/read`, a plain article rendering of the same markdown.

---

## Swapping the content

1. Put your document in `content/<name>.md`.
2. Point `src/app/page.tsx` at it.
3. Map your sections to scenes in `src/content/scenes.ts`.

The document parser understands the subset the site needs: `#`/`##`/`###` headings, paragraphs
(soft line breaks are preserved as separate lines), `-`/`*` lists, blockquotes (including the
nested `> >` hero callout), `---` rules, and inline `*italic*`, `**bold**`, `` `code` ``.

A scene is a plain object:

```ts
block("headline", {
  at: 0.08,          // scene‑local progress where the reveal starts
  dur: 0.3,          // how long the reveal takes
  text: "what this file is",
  size: "head",      // word | head | cap | say | note | mono
  face: "display",   // display (Bricolage) | serif (Instrument) | mono (Cutive)
  weight: 800,
  className: "b-file-head",
});
```

`at`/`dur` are the only timing knobs — the engine writes a single `--t` custom property per
block and CSS owns the motion. Nothing re‑renders React during a scroll.

Block kinds: `eyebrow`, `headline`, `body`, `list`, `quote`, `rule`, `art`, `note`.

---

## Design tokens

Defined in `src/app/globals.css`:

| Token | Value | Use |
|---|---|---|
| `--ink` | `#201e1f` | near‑black ground |
| `--paper` | `#f4efe8` | cream |
| `--accent` | `#fc4109` | the loud orange‑red |
| `--pink` `--purple` `--blue` `--lilac` `--mint` `--tomato` | | flat poster palette |
| `--wall` `--ground` `--floor` | | the hero room |
| `--f-display` | Bricolage Grotesque | headings, body |
| `--f-serif` | Instrument Serif | emphasis |
| `--f-mono` | Cutive Mono | labels, quotes, metadata |

Type scale is fluid: `--fs-word`, `--fs-say`, `--fs-head`, `--fs-cap`, `--fs-note`, `--fs-mono`.

---

## Assets

`public/art/*.webp` are AI‑generated photographic props (person, plant, stool, lamp, instant
photo), cut out to transparent PNG and recompressed to WebP — about 600 KB in total.

Everything else — the parking ticket, the vignettes, the speech bubble, the amp, the pencil, the
spinning top, the bulb, the clouds — is inline SVG in `src/components/art/index.tsx`, drawn in a
single 1 px stroke so it stays crisp at any size.

To regenerate the props:

```bash
./scripts/fetch-assets.sh gen-assets.json public/art person.png fern-boot.png stool.png lamp.png mug.png
```

The script generates, downloads, cuts the background out and writes the files. Names listed as
cutouts get a transparent background; the rest are kept as‑is.

---

## Notes

- Rendering is driven by `useScrollEngine`, which reads the DOM rather than React state, so a
  scroll never triggers a re‑render.
- `prefers-reduced-motion` disables Lenis smoothing and every ambient animation.
- The markdown source is served to the client so the terminal viewer can show it verbatim.
