"use client";

import { useCallback, useEffect, useState } from "react";
import { FileModal, Grain, Hud, IndexPanel, type IndexCardData } from "@/components/Chrome";
import { Stage } from "@/components/Stage";
import { useScrollEngine } from "@/lib/useScrollEngine";
import type { Scene } from "@/lib/scene";

export function Experience({
  scenes,
  raw,
  cards,
  crumbs,
}: {
  scenes: Scene[];
  raw: string;
  cards: IndexCardData[];
  crumbs: Record<string, string>;
}) {
  const [indexOpen, setIndexOpen] = useState(false);
  const [fileOpen, setFileOpen] = useState(false);
  const [crumb, setCrumb] = useState("");

  const handleScene = useCallback(
    (id: string) => {
      setCrumb(crumbs[id] ?? "");
    },
    [crumbs],
  );

  const { scrollToScene, scrollToTop, stop, start } = useScrollEngine({
    onSceneChange: handleScene,
  });

  useEffect(() => {
    if (indexOpen || fileOpen) stop();
    else start();
  }, [indexOpen, fileOpen, stop, start]);

  useEffect(() => {
    document.body.classList.toggle("index-open", indexOpen);
    return () => document.body.classList.remove("index-open");
  }, [indexOpen]);

  const onPick = useCallback(
    (id: string, href?: string) => {
      setIndexOpen(false);
      if (href) {
        window.location.href = href;
        return;
      }
      // let the panel start closing before the scroll begins
      window.setTimeout(() => scrollToScene(id), 60);
    },
    [scrollToScene],
  );

  return (
    <>
      <Stage scenes={scenes} />
      <div id="scroll" />
      <Grain />
      <i id="dot" className="dot" aria-hidden="true" />

      <Hud
        crumb={crumb}
        indexOpen={indexOpen}
        onToggleIndex={() => setIndexOpen((v) => !v)}
        onOpenFile={() => setFileOpen(true)}
        onTop={scrollToTop}
      />

      <IndexPanel
        open={indexOpen}
        cards={cards}
        onClose={() => setIndexOpen(false)}
        onPick={onPick}
      />

      <FileModal
        open={fileOpen}
        name="HUMAN.md"
        raw={raw}
        onClose={() => setFileOpen(false)}
      />
    </>
  );
}
