import { readFileSync } from "node:fs";
import path from "node:path";
import { Experience } from "@/components/Experience";
import { buildCards, buildCrumbs } from "@/content/cards";
import { buildScenes } from "@/content/scenes";
import { parseDoc } from "@/lib/doc";

export default function Page() {
  const raw = readFileSync(path.join(process.cwd(), "content/human.md"), "utf8");
  const doc = parseDoc(raw);
  const scenes = buildScenes(doc);
  const cards = buildCards(doc, scenes);
  const crumbs = buildCrumbs(doc);

  return <Experience scenes={scenes} raw={raw} cards={cards} crumbs={crumbs} />;
}
