"use client";

import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";

type BlockMeta = {
  el: HTMLElement;
  at: number;
  dur: number;
};

type SceneMeta = {
  el: HTMLElement;
  id: string;
  /** scene length in viewport heights */
  vu: number;
  /** pixel range inside the scroll driver */
  start: number;
  len: number;
  blocks: BlockMeta[];
};

type Options = {
  /** called whenever the active scene changes */
  onSceneChange?: (id: string, index: number) => void;
  /** called once per frame with the global scroll progress (0..1) */
  onProgress?: (p: number) => void;
};

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

/**
 * Drives the whole narrative.
 *
 * The stage is pinned; a tall invisible driver element below it provides the
 * scroll length. Every frame the engine works out which scene owns the
 * viewport, writes that scene's local progress into a CSS variable and paints
 * a reveal value onto each block. React never re-renders during the scroll.
 */
export function useScrollEngine({ onSceneChange, onProgress }: Options = {}) {
  const lenisRef = useRef<Lenis | null>(null);
  const scenesRef = useRef<SceneMeta[]>([]);
  const activeRef = useRef(-1);
  const cbScene = useRef(onSceneChange);
  const cbProgress = useRef(onProgress);

  cbScene.current = onSceneChange;
  cbProgress.current = onProgress;

  useEffect(() => {
    const stage = document.getElementById("stage");
    const driver = document.getElementById("scroll");
    if (!stage || !driver) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.115,
      smoothWheel: !reduced,
      wheelMultiplier: 1,
      touchMultiplier: 1.7,
    });
    lenisRef.current = lenis;

    const dot = document.getElementById("dot");

    const collect = () => {
      const els = Array.from(stage.querySelectorAll<HTMLElement>("[data-scene]"));
      scenesRef.current = els.map((el) => ({
        el,
        id: el.dataset.scene ?? "",
        vu: Number(el.dataset.vu ?? 2),
        start: 0,
        len: 0,
        blocks: Array.from(el.querySelectorAll<HTMLElement>("[data-at]")).map((b) => ({
          el: b,
          at: Number(b.dataset.at ?? 0),
          dur: Number(b.dataset.dur ?? 0.22),
        })),
      }));
      layout();
    };

    const layout = () => {
      const vh = window.innerHeight;
      let cursor = 0;
      for (const scene of scenesRef.current) {
        scene.start = cursor;
        scene.len = scene.vu * vh;
        cursor += scene.len;
      }
      driver.style.height = `${cursor}px`;
    };

    /** The travelling accent dot follows a lazy serpentine across the stage. */
    const placeDot = (p: number) => {
      if (!dot) return;
      const x = 50 + Math.sin(p * Math.PI * 3.1) * 26;
      const y = 34 + Math.cos(p * Math.PI * 2.2) * 22 + p * 18;
      const s = 0.7 + Math.sin(p * Math.PI * 1.7) * 0.25;
      dot.style.transform = `translate3d(${x}vw, ${y}vh, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`;
    };

    const paint = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const scenes = scenesRef.current;
      if (!scenes.length) return;

      const total = scenes[scenes.length - 1].start + scenes[scenes.length - 1].len;
      const max = Math.max(1, total - vh);
      const global = clamp01(y / max);

      let active = 0;
      for (let i = 0; i < scenes.length; i++) {
        const s = scenes[i];
        if (y >= s.start - 1) active = i;
        if (y < s.start - 1) break;
      }
      // the last scene always owns the tail end
      if (y >= total - vh - 1) active = scenes.length - 1;

      for (let i = 0; i < scenes.length; i++) {
        const s = scenes[i];
        const isLast = i === scenes.length - 1;
        const fade = Math.min(s.len * 0.16, vh * 0.7);

        let opacity = smoothstep(s.start - fade, s.start, y);
        if (!isLast) {
          opacity *= 1 - smoothstep(s.start + s.len - fade, s.start + s.len, y);
        } else {
          opacity *= 1;
        }

        const visible = opacity > 0.002;
        if (visible) {
          s.el.style.setProperty("--op", opacity.toFixed(3));
          s.el.style.setProperty("--lp", clamp01((y - s.start) / s.len).toFixed(4));
          s.el.style.visibility = "visible";
        } else if (s.el.style.visibility !== "hidden") {
          s.el.style.visibility = "hidden";
        }

        if (i === active) {
          for (const b of s.blocks) {
            const lp = Number(s.el.style.getPropertyValue("--lp") || 0);
            const t = clamp01((lp - b.at) / (b.dur || 0.22));
            b.el.style.setProperty("--t", t.toFixed(4));
          }
        }
      }

      if (active !== activeRef.current) {
        activeRef.current = active;
        cbScene.current?.(scenes[active].id, active);
      }

      placeDot(global);
      cbProgress.current?.(global);
    };

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      paint();
      frame = requestAnimationFrame(raf);
    };

    collect();
    frame = requestAnimationFrame(raf);

    const onResize = () => {
      layout();
      paint();
    };
    window.addEventListener("resize", onResize);
    // fonts settle after first paint and change the layout height
    const settle = window.setTimeout(() => {
      layout();
      paint();
    }, 400);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("resize", onResize);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToScene = useCallback((id: string) => {
    const scenes = scenesRef.current;
    const index = scenes.findIndex((s) => s.id === id);
    if (index < 0) return;
    // land mid-scene, where the copy has already revealed
    const target = scenes[index].start + scenes[index].len * 0.55;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.15 });
    } else {
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.1 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  /** Freeze the page — used while the index wall or the file modal is open. */
  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return { scrollToScene, scrollToTop, stop, start };
}
