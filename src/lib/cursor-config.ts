import { z } from "zod";

// Saved in published configs, so only ever append. Keep in sync with STYLES in cursorforge-trail.js.
export const TRAIL_STYLES = ["dots", "comet", "sparkles", "bubbles", "snow", "festive"] as const;
/** Trails drawn in their own colors, so the trail color setting doesn't apply. */
export const MULTICOLOR_TRAILS: readonly TrailStyle[] = ["festive"];
export type TrailStyle = (typeof TRAIL_STYLES)[number];

/** Cursor states besides Default. Each can match Default, use the browser's cursor, or be custom. */
export const CURSOR_STATES = ["pointer", "text", "loading"] as const;
export type CursorStateId = (typeof CURSOR_STATES)[number];
export const CURSOR_STATE_MODES = ["match", "system", "custom"] as const;
export type CursorStateMode = (typeof CURSOR_STATE_MODES)[number];
/** The Default cursor is either custom or the visitor's normal computer cursor. */
export const DEFAULT_CURSOR_MODES = ["custom", "system"] as const;
export type DefaultCursorMode = (typeof DEFAULT_CURSOR_MODES)[number];
export const DEFAULT_STATE_MODES: Record<CursorStateId, CursorStateMode> = {
  pointer: "match",
  text: "system",
  loading: "system",
};

// Saved in published configs, so only ever append. Keep in sync with STYLES in cursorforge-effects.js.
export const EFFECT_STYLES = ["stars", "snow", "confetti", "hearts", "leaves"] as const;
export type EffectStyle = (typeof EFFECT_STYLES)[number];
/** Effects drawn in their own colors, so the effect color setting doesn't apply. */
export const MULTICOLOR_EFFECTS: readonly EffectStyle[] = ["confetti", "leaves"];
/** The color each effect uses when the merchant hasn't picked one. */
export const EFFECT_DEFAULT_COLORS: Record<EffectStyle, string> = {
  stars: "#f5c518", snow: "#ffffff", confetti: "#f4511e", hearts: "#e63950", leaves: "#d35400",
};
/** What the add-to-cart burst throws. "cursor" uses the store's Default cursor image. */
// Append new styles only: saved configs store the name, and older storefront scripts fall back to confetti
// for a name they don't know.
export const BURST_STYLES = ["confetti", "hearts", "stars", "cursor", "snow", "sparkles", "coins", "leaves", "streamers"] as const;
export type BurstStyle = (typeof BURST_STYLES)[number];
/** Bursts drawn in their own colors or images, so the burst color setting doesn't apply. */
export const MULTICOLOR_BURSTS: readonly BurstStyle[] = ["confetti", "cursor", "leaves", "streamers"];
export type SingleColorBurst = Exclude<BurstStyle, "confetti" | "cursor" | "leaves" | "streamers">;
export const BURST_DEFAULT_COLORS: Record<SingleColorBurst, string> = { hearts: "#e63950", stars: "#f5c518", snow: "#8fd3ff", sparkles: "#f5c518", coins: "#e0a800" };
/** Names shown in the editor's Celebration style dropdown. */
export const BURST_LABELS: Record<BurstStyle, string> = {
  confetti: "Confetti", hearts: "Hearts", stars: "Stars", cursor: "Your cursor", snow: "Snowflakes", sparkles: "Sparkles", coins: "Gold coins", leaves: "Leaves", streamers: "Streamers",
};

/** Theme template names (Liquid `template.name`) an effect can be limited to. */
export const EFFECT_PAGES = ["index", "product", "collection", "cart"] as const;
export type EffectPage = (typeof EFFECT_PAGES)[number];

const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// Celebration effects over the whole storefront, independent of the cursor (they still show after
// Reset to computer default). Defaults keep configs saved before effects existed valid.
export const effectsSchema = z
  .object({
    // The falling effect. The cart burst has its own switch.
    enabled: z.boolean().default(false),
    style: z.enum(EFFECT_STYLES).default("stars"),
    density: z.number().int().min(1).max(10).default(5),
    speed: z.number().int().min(1).max(10).default(4),
    size: z.number().int().min(6).max(32).default(14),
    // null = the effect's own color (EFFECT_DEFAULT_COLORS).
    color: hex.nullable().default(null),
    // Empty = every page.
    pages: z.array(z.enum(EFFECT_PAGES)).max(EFFECT_PAGES.length).default([]),
    // Optional schedule in the visitor's local time, inclusive. null = no limit.
    start_date: isoDate.nullable().default(null),
    end_date: isoDate.nullable().default(null),
    // A burst when a shopper adds something to the cart: from the button they pressed,
    // or from the bottom corners when there's no button to aim from (themes that reload the page).
    cart_burst: z.boolean().default(false),
    cart_burst_style: z.enum(BURST_STYLES).default("confetti"),
    // null = the burst's own color (BURST_DEFAULT_COLORS). Ignored for MULTICOLOR_BURSTS.
    cart_burst_color: hex.nullable().default(null),
  })
  .default({});
export type CursorEffects = z.infer<typeof effectsSchema>;
export const DEFAULT_EFFECTS: CursorEffects = effectsSchema.parse(undefined);
/** What a merchant with nothing published yet starts from: an effect and the cart burst already on.
 *  The schema defaults stay off so configs saved before effects existed don't start showing them. */
export const STARTER_EFFECTS: CursorEffects = { ...DEFAULT_EFFECTS, enabled: true, style: "snow", cart_burst: true };

// One cursor design. Liquid renders it from image_url, or from svg when there's no image.
const designShape = {
  size: z.number().int().min(16).max(128),
  hotspot_x: z.number().int().min(0).max(128),
  hotspot_y: z.number().int().min(0).max(128),
  color: hex,
  outline: z.number().int().min(0).max(8),
  shadow: z.boolean(),
  image_url: z.string().url().nullable(),
  // Built-in shape (see cursor-presets.ts) and its rendered SVG.
  // Defaults keep configs saved before presets existed valid.
  shape: z.string().max(40).nullable().default(null),
  svg: z.string().max(20000).startsWith("<svg").nullable().default(null),
};
export const cursorDesignSchema = z.object(designShape);
export type CursorDesign = z.infer<typeof cursorDesignSchema>;

const stateSchema = (mode: CursorStateMode) =>
  z
    .object({ mode: z.enum(CURSOR_STATE_MODES), design: cursorDesignSchema.nullable() })
    .default({ mode, design: null });

// Saved on the app installation as the `cursorforge.config` JSON metafield and read by
// the theme app extension (extensions/cursor-embed) as `app.metafields.cursorforge.config`.
// Keys are snake_case so Liquid can read them directly. The Default cursor's design is at the top level.
export const cursorConfigSchema = z.object({
  // false = the store shows the visitor's normal computer cursor (Reset to computer default).
  enabled: z.boolean().default(true),
  // system = the Default cursor is the normal computer cursor; states set to match follow it.
  default_mode: z.enum(DEFAULT_CURSOR_MODES).default("custom"),
  ...designShape,
  trail_enabled: z.boolean(),
  trail_length: z.number().int().min(3).max(20),
  trail_style: z.enum(TRAIL_STYLES).default("sparkles"),
  trail_size: z.number().int().min(2).max(16).default(6),
  // null = match the cursor color.
  trail_color: hex.nullable().default(null),
  states: z
    .object({
      pointer: stateSchema(DEFAULT_STATE_MODES.pointer),
      text: stateSchema(DEFAULT_STATE_MODES.text),
      loading: stateSchema(DEFAULT_STATE_MODES.loading),
    })
    .default({}),
  effects: effectsSchema,
});

export type CursorConfig = z.infer<typeof cursorConfigSchema>;

export const CURSOR_METAFIELD = { namespace: "cursorforge", key: "config" } as const;

export const CURSOR_IMAGE_TYPES = ["image/png", "image/gif", "image/svg+xml"] as const;
export const CURSOR_IMAGE_MAX_BYTES = 1024 * 1024;

/** Uploaded images are named `cursorforge-…` in the shop's Files so the app can list its own uploads. */
export const CURSOR_FILE_PREFIX = "cursorforge-";
export interface CursorImage {
  id: string;
  url: string;
}
