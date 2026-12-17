// The editor preview runs the exact effects engine that ships to the storefront
// (extensions/cursor-embed/assets/cursorforge-effects.js, served by a plugin in vite.config.ts).
import "virtual:cursorforge-effects";
import type { BurstStyle, EffectStyle } from "@/lib/cursor-config";

export interface EffectOptions {
  /** null = no falling effect; bursts still work. */
  style: EffectStyle | null;
  color: string | null;
  density: number;
  speed: number;
  size: number;
  /** What the add-to-cart burst throws; defaults to confetti. */
  burstStyle?: BurstStyle;
  burstColor?: string | null;
  /** Image for the "cursor" burst; without one it falls back to confetti. */
  burstImage?: string | null;
}

/** Where a burst starts, in canvas pixels. */
export interface BurstOrigin {
  x: number;
  y: number;
}

export interface EffectsInstance {
  update: (options: EffectOptions) => void;
  /** With an origin: one fountain from that point. Without: party poppers from the bottom corners. */
  burst: (origin?: BurstOrigin | null) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    CursorForgeEffects?: {
      create: (config: { canvas: HTMLCanvasElement; options: EffectOptions }) => EffectsInstance;
    };
  }
}

export function createEffects(
  canvas: HTMLCanvasElement,
  options: EffectOptions,
): EffectsInstance | null {
  return window.CursorForgeEffects?.create({ canvas, options }) ?? null;
}
