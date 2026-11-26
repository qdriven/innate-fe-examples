/**
 * 稳定 hash → 色相。
 *
 * 同一个名字永远得到同一个色相，用来做两件事：
 * 1. 标签底色（项目分类 / 技术栈 chip）
 * 2. 作品封面插图的主色
 *
 * 两处共用同一套色相，是为了让「标签的颜色」和「封面的颜色」互相呼应，
 * 而不是各算各的。散射用黄金角，保证相近名字不会撞色。
 */

const HUE_STEP = 15;
const HUE_SLOTS = 360 / HUE_STEP;

/** 字符串 hash。 */
export function hashName(name: string): number {
  let hash = 0;
  for (const ch of name) {
    hash = (hash * 31 + (ch.codePointAt(0) ?? 0)) % 1000003;
  }
  return hash;
}

/** 黄金角散射后的量化色相（0—345，每档 15°）。 */
export function hueIndex(name: string): number {
  const hue = (hashName(name) * 137.508) % 360;
  return Math.floor(hue / HUE_STEP) % HUE_SLOTS;
}

/** 实际色相角度。 */
export function hueOf(name: string): number {
  return hueIndex(name) * HUE_STEP;
}

/** 标签文字 / 描边用的饱和颜色。 */
export function labelColor(name: string): string {
  return `oklch(var(--label-l) var(--label-c) ${hueOf(name)})`;
}

/** 标签底色：同色相、更低彩度，读起来是「淡」而不是「亮」。 */
export function labelSurface(name: string): string {
  return `oklch(var(--label-l) var(--label-c) ${hueOf(name)} / 0.12)`;
}

/** mulberry32：确定性伪随机，保证封面图每次构建都一致。 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
