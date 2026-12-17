// Built-in cursor shapes. The editor preview and the published storefront cursor both use
// buildCursorSvg, so what merchants see in the editor is exactly what ships to the store.
// All shapes are drawn on a 64×64 grid; `hotspot` is the click point on that grid.

// Display order in the editor library. Holiday and New Year are listed first for the season.
export const SHAPE_CATEGORIES = ["Holiday", "New Year", "Pointers", "Shapes", "Fun"] as const;
export type ShapeCategory = (typeof SHAPE_CATEGORIES)[number];

export interface CursorShape {
  id: string;
  name: string;
  category: ShapeCategory;
  hotspot: [number, number];
  /** Inner SVG markup. `fill` is the cursor color, `edge` the outline color, `w` the outline width. */
  render: (fill: string, edge: string, w: number) => string;
}

const filled = (d: string) => (fill: string, edge: string, w: number) =>
  `<path d='${d}' fill='${fill}'${w > 0 ? ` stroke='${edge}' stroke-width='${w}' stroke-linejoin='round'` : ""}/>`;

// Like filled, but the outline goes underneath, so overlapping sub-shapes (a head on a body)
// get one clean silhouette instead of an outline drawn across the join.
const solid = (d: string) => (fill: string, edge: string, w: number) =>
  `${w > 0 ? `<path d='${d}' fill='${edge}' stroke='${edge}' stroke-width='${w}' stroke-linejoin='round'/>` : ""}<path d='${d}' fill='${fill}'/>`;

// Line-based shapes get an outline by drawing a wider stroke in the edge color underneath.
const stroked = (markup: (color: string, width: number) => string, width: number) => (fill: string, edge: string, w: number) =>
  `${w > 0 ? markup(edge, width + w * 2) : ""}${markup(fill, width)}`;

/** Circle as a path, so several circles can share one outlined path. */
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

function starPath(points: number, outer: number, inner: number, cx = 32, cy = 32) {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / points) * i - Math.PI / 2;
    coords.push(`${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return `M${coords.join(" L")}Z`;
}

// Shape ids are saved in published designs, so never rename or remove one.
export const CURSOR_SHAPES: CursorShape[] = [
  // Holiday. Details (stripes, eyes, buttons) use the edge color: white on dark cursors, ink on light ones.
  { id: "xmas-tree", name: "Tree", category: "Holiday", hotspot: [32, 4], render: solid("M32 4 L46 22 H40 L52 38 H45 L57 52 H36 V60 H28 V52 H7 L19 38 H12 L24 22 H18Z") },
  {
    id: "candy-cane",
    name: "Candy cane",
    category: "Holiday",
    hotspot: [34, 9],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M24 58 V24 C24 9 44 9 44 24 V28' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 8)(fill, edge, w) +
      `<path d='M20 54 L28 48 M20 44 L28 38 M20 34 L28 28 M40 27 L48 21' stroke='${edge}' stroke-width='3'/>`,
  },
  {
    id: "snowflake",
    name: "Snowflake",
    category: "Holiday",
    hotspot: [32, 32],
    render: stroked(
      (c, sw) =>
        [0, 60, 120, 180, 240, 300]
          .map((angle) => `<path d='M32 32 V6 M25 12 L32 18 L39 12' transform='rotate(${angle} 32 32)' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'/>`)
          .join(""),
      4,
    ),
  },
  {
    id: "gift",
    name: "Gift",
    category: "Holiday",
    hotspot: [32, 12],
    render: (fill, edge, w) =>
      solid(`M8 26 H56 V36 H52 V58 H12 V36 H8Z${circle(25, 19, 6)}${circle(39, 19, 6)}`)(fill, edge, w) +
      `<path d='M32 22 V58 M10 36 H54' stroke='${edge}' stroke-width='3'/>`,
  },
  {
    id: "bell",
    name: "Bell",
    category: "Holiday",
    hotspot: [32, 6],
    render: solid(`M32 6 C20 6 14 16 14 30 V42 L8 50 H56 L50 42 V30 C50 16 44 6 32 6Z${circle(32, 54, 6)}`),
  },
  {
    id: "santa-hat",
    name: "Santa hat",
    category: "Holiday",
    hotspot: [53, 25],
    // Red hat with white brim and pom-pom: the brim and pom swap fill and edge colors.
    render: (fill, edge, w) =>
      filled("M10 48 C12 28 22 10 40 10 C49 10 54 16 53 25 C47 21 41 23 39 30 L46 48Z")(fill, edge, w) +
      filled(`M8 44 H48 A7 7 0 0 1 48 58 H8 A7 7 0 0 1 8 44Z${circle(53, 25, 7)}`)(edge, fill, Math.max(w, 1)),
  },
  {
    id: "gingerbread",
    // Soft hyphen lets the label wrap in the narrow library grid.
    name: "Ginger­bread",
    category: "Holiday",
    hotspot: [32, 4],
    render: (fill, edge, w) =>
      solid(`${circle(32, 14, 10)}M22 22 H42 L55 30 C60 33 57 40 52 38 L44 35 L46 50 L52 57 C55 61 50 64 47 61 L38 53 H26 L17 61 C14 64 9 61 12 57 L18 50 L20 35 L12 38 C7 40 4 33 9 30Z`)(fill, edge, w) +
      `<circle cx='28' cy='12' r='2' fill='${edge}'/><circle cx='36' cy='12' r='2' fill='${edge}'/><path d='M27 18 Q32 21 37 18' fill='none' stroke='${edge}' stroke-width='2' stroke-linecap='round'/>` +
      `<circle cx='32' cy='31' r='2.5' fill='${edge}'/><circle cx='32' cy='41' r='2.5' fill='${edge}'/>`,
  },
  {
    id: "ornament",
    name: "Ornament",
    category: "Holiday",
    hotspot: [32, 3],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<circle cx='32' cy='7' r='4' fill='none' stroke='${c}' stroke-width='${sw}'/>`, 2)(fill, edge, w) +
      solid(`M26 11 H38 V19 H26Z${circle(32, 39, 21)}`)(fill, edge, w) +
      `<path d='M13 34 Q32 42 51 34 M13 44 Q32 52 51 44' fill='none' stroke='${edge}' stroke-width='2.5'/>`,
  },
  {
    id: "snowman",
    name: "Snowman",
    category: "Holiday",
    hotspot: [32, 8],
    render: (fill, edge, w) =>
      solid(`${circle(32, 44, 16)}${circle(32, 20, 12)}`)(fill, edge, w) +
      `<circle cx='27' cy='17' r='2' fill='${edge}'/><circle cx='37' cy='17' r='2' fill='${edge}'/><path d='M32 21 L40 23 L32 25Z' fill='#f4511e'/>` +
      `<circle cx='32' cy='38' r='2.5' fill='${edge}'/><circle cx='32' cy='47' r='2.5' fill='${edge}'/>`,
  },
  // New Year
  {
    id: "firework",
    name: "Firework",
    category: "New Year",
    hotspot: [32, 32],
    render: stroked(
      (c, sw) =>
        [0, 45, 90, 135, 180, 225, 270, 315]
          .map((angle) => `<path d='M32 22 V8' transform='rotate(${angle} 32 32)' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`)
          .join("") + `<circle cx='32' cy='32' r='${sw * 1.1}' fill='${c}'/>`,
      4,
    ),
  },
  {
    id: "champagne",
    name: "Cheers",
    category: "New Year",
    hotspot: [32, 4],
    render: (fill, edge, w) =>
      solid(`M23 4 H41 C42 20 39 31 34 34 V50 C38 51 44 53 44 56 C44 59 38 60 32 60 C26 60 20 59 20 56 C20 53 26 51 30 50 V34 C25 31 22 20 23 4Z`)(fill, edge, w) +
      `<circle cx='29' cy='14' r='2' fill='${edge}'/><circle cx='35' cy='20' r='1.6' fill='${edge}'/><circle cx='30' cy='25' r='1.3' fill='${edge}'/>`,
  },
  {
    id: "party-hat",
    name: "Party hat",
    category: "New Year",
    hotspot: [32, 4],
    render: (fill, edge, w) =>
      solid(`M32 10 L52 52 H12Z${circle(32, 9, 6)}M8 50 H56 A4 4 0 0 1 56 58 H8 A4 4 0 0 1 8 50Z`)(fill, edge, w) +
      `<path d='M26 22 L38 28 M21 33 L43 42 M17 43 L29 49' stroke='${edge}' stroke-width='3' stroke-linecap='round'/>`,
  },
  {
    id: "party-popper",
    name: "Popper",
    category: "New Year",
    hotspot: [8, 56],
    render: (fill, edge, w) =>
      solid(`M8 56 L20 22 L42 44Z${circle(44, 14, 4)}${circle(56, 28, 3)}${circle(34, 8, 2.5)}M50 4 L56 6 L54 12 L48 10Z M56 40 L61 44 L57 49 L52 45Z`)(fill, edge, w) +
      `<path d='M16 34 L29 47 M12 45 L20 53' stroke='${edge}' stroke-width='3' stroke-linecap='round'/>`,
  },
  {
    id: "midnight-clock",
    name: "Midnight",
    category: "New Year",
    hotspot: [32, 10],
    render: (fill, edge, w) =>
      solid(`${circle(32, 36, 23)}${circle(15, 13, 6)}${circle(49, 13, 6)}`)(fill, edge, w) +
      `<path d='M32 36 V21 M32 36 L28 25 M32 16 V18 M52 36 H50 M32 56 V54 M12 36 H14' fill='none' stroke='${edge}' stroke-width='3' stroke-linecap='round'/>`,
  },
  {
    id: "balloon",
    name: "Balloon",
    category: "New Year",
    hotspot: [32, 4],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M32 48 C27 53 37 57 32 62' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 2)(fill, edge, w) +
      solid(`${ellipse(32, 24, 18, 21)}M28 44 H36 L32 49Z`)(fill, edge, w) +
      `<path d='M22 18 C23 13 26 10 30 9' fill='none' stroke='${edge}' stroke-width='2.5' stroke-linecap='round'/>`,
  },
  {
    id: "shooting-star",
    name: "Shooting star",
    category: "New Year",
    hotspot: [20, 6],
    render: solid(`${starPath(5, 16, 7, 20, 22)}M31 19 L60 58 L23 31Z`),
  },
  {
    id: "hourglass",
    name: "Hourglass",
    category: "New Year",
    hotspot: [32, 4],
    render: (fill, edge, w) =>
      solid("M12 4 H52 V11 H47 C47 22 39 28 36 32 C39 36 47 42 47 53 H52 V60 H12 V53 H17 C17 42 25 36 28 32 C25 28 17 22 17 11 H12Z")(fill, edge, w) +
      `<path d='M24 18 H40 L32 27Z M32 40 L42 52 H22Z' fill='${edge}'/>`,
  },
  {
    id: "sparkler",
    name: "Sparkler",
    category: "New Year",
    hotspot: [42, 22],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M10 58 L36 28' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 3)(fill, edge, w) +
      solid(starPath(8, 18, 7, 42, 22))(fill, edge, w),
  },
  // Pointers
  { id: "arrow", name: "Arrow", category: "Pointers", hotspot: [8, 4], render: filled("M8 4 52 36 30 39 20 58Z") },
  { id: "classic", name: "Classic", category: "Pointers", hotspot: [12, 4], render: filled("M12 4 L12 50 L23 40 L31 58 L39 54 L31 37 L46 37Z") },
  { id: "dart", name: "Dart", category: "Pointers", hotspot: [6, 6], render: filled("M6 6 L58 24 L30 30 L24 58Z") },
  { id: "pixel", name: "Pixel", category: "Pointers", hotspot: [8, 4], render: filled("M8 4 H12 V8 H16 V12 H20 V16 H24 V20 H28 V24 H32 V28 H36 V32 H40 V36 H44 V40 H32 L38 52 L31 55 L25 43 L18 50 H8Z") },
  { id: "hand", name: "Hand", category: "Pointers", hotspot: [28, 3], render: filled("M24 7 C24 4.8 25.8 3 28 3 C30.2 3 32 4.8 32 7 V26 H34 C36 24 40 24 41 27 C43 25 47 25 48 29 C50 27 55 28 55 32 V44 C55 53 49 60 40 60 H32 C26 60 22 57 19 52 L10 38 C8 35 9 32 12 31 C14 30 17 31 19 34 L24 40Z") },
  { id: "up", name: "Up", category: "Pointers", hotspot: [32, 4], render: filled("M32 4 L56 30 H41 V60 H23 V30 H8Z") },
  { id: "pencil", name: "Pencil", category: "Pointers", hotspot: [8, 56], render: filled("M8 56 L12 42 L44 10 L54 20 L22 52Z") },
  {
    id: "wand",
    name: "Wand",
    category: "Pointers",
    hotspot: [46, 18],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M10 54 L38 26' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 6)(fill, edge, w) +
      filled(starPath(5, 14, 6, 46, 18))(fill, edge, w),
  },
  {
    id: "crosshair",
    name: "Crosshair",
    category: "Pointers",
    hotspot: [32, 32],
    render: stroked(
      (c, sw) => `<path d='M32 6V24M32 40V58M6 32H24M40 32H58' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/><circle cx='32' cy='32' r='3' fill='${c}'/>`,
      5,
    ),
  },
  {
    id: "ibeam",
    name: "I-beam",
    category: "Pointers",
    hotspot: [32, 32],
    render: stroked((c, sw) => `<path d='M22 8 H42 M32 8 V56 M22 56 H42' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 5),
  },
  { id: "chevron", name: "Chevron", category: "Pointers", hotspot: [50, 32], render: filled("M8 8 L50 32 L8 56 L22 32Z") },
  {
    id: "compass-tip",
    name: "Compass",
    category: "Pointers",
    hotspot: [32, 4],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M32 36 V58' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 3)(fill, edge, w) +
      filled("M32 4 L44 44 L32 36 L20 44Z")(fill, edge, w),
  },
  { id: "diagonal", name: "Resize", category: "Pointers", hotspot: [32, 32], render: filled("M6 26 V6 H26 L18 14 L50 46 L58 38 V58 H38 L46 50 L14 18Z") },
  {
    id: "scope",
    name: "Scope",
    category: "Pointers",
    hotspot: [32, 32],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M32 4 V16 M32 48 V60 M4 32 H16 M48 32 H60' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 3)(fill, edge, w) +
      stroked((c, sw) => `<circle cx='32' cy='32' r='12' fill='none' stroke='${c}' stroke-width='${sw}'/>`, 4)(fill, edge, w),
  },
  {
    id: "brush",
    name: "Brush",
    category: "Pointers",
    hotspot: [6, 56],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M20 42 L46 6 L58 16 L28 48Z' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linejoin='round'/>`, 4)(fill, edge, w) +
      filled("M20 42 C10 38 6 46 6 56 C18 56 26 52 20 42Z")(fill, edge, w),
  },
  // Shapes
  { id: "dot", name: "Dot", category: "Shapes", hotspot: [32, 32], render: filled("M32 20 A12 12 0 1 1 31.99 20Z") },
  {
    id: "ring",
    name: "Ring",
    category: "Shapes",
    hotspot: [32, 32],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<circle cx='32' cy='32' r='20' fill='none' stroke='${c}' stroke-width='${sw}'/>`, 6)(fill, edge, w) +
      filled("M32 28 A4 4 0 1 1 31.99 28Z")(fill, edge, w),
  },
  {
    id: "target",
    name: "Target",
    category: "Shapes",
    hotspot: [32, 32],
    render: stroked((c, sw) => `<circle cx='32' cy='32' r='22' fill='none' stroke='${c}' stroke-width='${sw}'/><circle cx='32' cy='32' r='11' fill='none' stroke='${c}' stroke-width='${sw}'/><circle cx='32' cy='32' r='3' fill='${c}'/>`, 5),
  },
  { id: "plus", name: "Plus", category: "Shapes", hotspot: [32, 32], render: filled("M26 8 H38 V26 H56 V38 H38 V56 H26 V38 H8 V26 H26Z") },
  { id: "diamond", name: "Diamond", category: "Shapes", hotspot: [32, 32], render: filled("M32 4 L60 32 L32 60 L4 32Z") },
  { id: "star", name: "Star", category: "Shapes", hotspot: [32, 32], render: filled(starPath(5, 28, 12)) },
  { id: "drop", name: "Drop", category: "Shapes", hotspot: [32, 4], render: filled("M32 4 C32 4 12 28 12 42 C12 53 21 60 32 60 C43 60 52 53 52 42 C52 28 32 4 32 4Z") },
  {
    id: "bullseye",
    name: "Bullseye",
    category: "Shapes",
    hotspot: [32, 32],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<circle cx='32' cy='32' r='22' fill='none' stroke='${c}' stroke-width='${sw}'/><circle cx='32' cy='32' r='12' fill='none' stroke='${c}' stroke-width='${sw}'/>`, 4)(fill, edge, w) +
      filled(circle(32, 32, 4))(fill, edge, w),
  },
  {
    id: "bracket",
    name: "Bracket",
    category: "Shapes",
    hotspot: [32, 32],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M22 8 H10 V56 H22 M42 8 H54 V56 H42' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'/>`, 4)(fill, edge, w) +
      filled(circle(32, 32, 6))(fill, edge, w),
  },
  // Fun
  { id: "heart", name: "Heart", category: "Fun", hotspot: [32, 28], render: filled("M32 56 C12 42 4 30 4 20 C4 11 11 4 20 4 C26 4 30 8 32 12 C34 8 38 4 44 4 C53 4 60 11 60 20 C60 30 52 42 32 56Z") },
  { id: "sparkle", name: "Sparkle", category: "Fun", hotspot: [32, 32], render: filled("M32 4 C34 22 42 30 60 32 C42 34 34 42 32 60 C30 42 22 34 4 32 C22 30 30 22 32 4Z") },
  { id: "bolt", name: "Bolt", category: "Fun", hotspot: [38, 4], render: filled("M38 4 L14 36 H30 L24 60 L50 26 H34Z") },
  { id: "moon", name: "Moon", category: "Fun", hotspot: [32, 32], render: filled("M40 6 A26 26 0 1 0 58 44 A20 20 0 1 1 40 6Z") },
  { id: "crown", name: "Crown", category: "Fun", hotspot: [32, 10], render: filled("M6 50 L10 18 L22 32 L32 10 L42 32 L54 18 L58 50Z") },
  { id: "leaf", name: "Leaf", category: "Fun", hotspot: [8, 56], render: filled("M8 56 C8 26 26 8 56 8 C56 38 38 56 8 56Z") },
  { id: "paw", name: "Paw", category: "Fun", hotspot: [32, 36], render: filled(`M32 34 C22 34 16 44 16 51 C16 57 22 59 32 59 C42 59 48 57 48 51 C48 44 42 34 32 34Z${circle(14, 30, 6)}${circle(24, 18, 6)}${circle(40, 18, 6)}${circle(50, 30, 6)}`) },
  {
    id: "ghost",
    name: "Ghost",
    category: "Fun",
    hotspot: [32, 8],
    render: (fill, edge, w) =>
      filled("M12 58 V28 C12 15 21 6 32 6 C43 6 52 15 52 28 V58 L45 52 L38 58 L32 52 L26 58 L19 52Z")(fill, edge, w) +
      `<ellipse cx='25' cy='28' rx='4' ry='6' fill='${edge}'/><ellipse cx='39' cy='28' rx='4' ry='6' fill='${edge}'/>`,
  },
  {
    id: "smiley",
    name: "Smiley",
    category: "Fun",
    hotspot: [32, 32],
    render: (fill, edge, w) =>
      filled(circle(32, 32, 27))(fill, edge, w) +
      `<circle cx='23' cy='26' r='4' fill='${edge}'/><circle cx='41' cy='26' r='4' fill='${edge}'/><path d='M20 38 Q32 50 44 38' fill='none' stroke='${edge}' stroke-width='4' stroke-linecap='round'/>`,
  },
  {
    id: "bloom",
    name: "Bloom",
    category: "Fun",
    hotspot: [32, 32],
    // Eight petals: a top/bottom pair rotated in 45° steps. All outlines go underneath all fills.
    render: stroked(
      (c, sw) =>
        [0, 45, 90, 135]
          .map((angle) => `<path d='${ellipse(32, 16, 6, 12)}${ellipse(32, 48, 6, 12)}' transform='rotate(${angle} 32 32)' fill='${c}' stroke='${c}' stroke-width='${sw}'/>`)
          .join(""),
      3,
    ),
  },
  {
    id: "comet",
    name: "Comet",
    category: "Fun",
    hotspot: [46, 18],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M34 30 L8 56 M24 30 L6 38 M34 42 L26 58' stroke='${c}' stroke-width='${sw}' stroke-linecap='round'/>`, 4)(fill, edge, w) +
      filled(circle(46, 18, 10))(fill, edge, w),
  },
  { id: "crescent", name: "Crescent", category: "Fun", hotspot: [32, 32], render: filled("M46 8 A24 24 0 1 0 56 48 A24 24 0 0 1 46 8Z") },
  {
    id: "camera",
    name: "Camera",
    category: "Fun",
    hotspot: [32, 36],
    render: (fill, edge, w) =>
      stroked((c, sw) => `<path d='M6 18 H18 L22 10 H42 L46 18 H58 V56 H6Z' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linejoin='round'/><circle cx='32' cy='36' r='12' fill='none' stroke='${c}' stroke-width='${sw}'/>`, 4)(fill, edge, w) +
      filled(circle(32, 36, 4))(fill, edge, w),
  },
];

export const CURSOR_COLORS = [
  { name: "Neon", hex: "#f4511e" },
  { name: "Mint", hex: "#2fd49a" },
  { name: "Frost", hex: "#2fb4f5" },
  { name: "Amber", hex: "#f5c518" },
  { name: "Grape", hex: "#8b5cf6" },
  { name: "Rose", hex: "#ff4f8b" },
  { name: "Ink", hex: "#1f2330" },
  { name: "Snow", hex: "#ffffff" },
  { name: "Holly", hex: "#d62839" },
  { name: "Pine", hex: "#1f8a4c" },
  { name: "Gold", hex: "#d4a017" },
] as const;

/** One-click holiday looks: a Default cursor plus a trail, applied together in the editor. */
export interface HolidayLook {
  id: string;
  name: string;
  shapeId: string;
  color: string;
  trail: { style: "snow" | "festive" | "sparkles" | "dots"; color: string | null };
}
export const HOLIDAY_LOOKS: HolidayLook[] = [
  { id: "candy-cane", name: "Candy cane", shapeId: "candy-cane", color: "#d62839", trail: { style: "snow", color: "#ffffff" } },
  { id: "tree", name: "Christmas tree", shapeId: "xmas-tree", color: "#1f8a4c", trail: { style: "festive", color: null } },
  { id: "snow-day", name: "Snow day", shapeId: "snowflake", color: "#2fb4f5", trail: { style: "snow", color: "#ffffff" } },
  { id: "santa", name: "Santa hat", shapeId: "santa-hat", color: "#d62839", trail: { style: "sparkles", color: "#d4a017" } },
  { id: "gingerbread", name: "Gingerbread", shapeId: "gingerbread", color: "#b5651d", trail: { style: "dots", color: "#d4a017" } },
  { id: "new-year", name: "New Year", shapeId: "firework", color: "#d4a017", trail: { style: "sparkles", color: "#d4a017" } },
];

export const DEFAULT_SHAPE_ID = "arrow";

export function getCursorShape(id: string | null | undefined) {
  return CURSOR_SHAPES.find((shape) => shape.id === id) ?? CURSOR_SHAPES[0]!;
}

/** Light cursors get a dark outline so they stay visible on white pages, and vice versa. */
function edgeColor(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  const luminance = (0.299 * ((value >> 16) & 255) + 0.587 * ((value >> 8) & 255) + 0.114 * (value & 255)) / 255;
  return luminance > 0.7 ? "#1f2330" : "#ffffff";
}

export function buildCursorSvg(shapeId: string, options: { color: string; outline: number; shadow: boolean; size: number }) {
  const shape = getCursorShape(shapeId);
  const body = shape.render(options.color, edgeColor(options.color), options.outline);
  const shadow = options.shadow
    ? "<defs><filter id='s' x='-20%' y='-20%' width='160%' height='160%'><feDropShadow dx='1' dy='2' stdDeviation='1.5' flood-opacity='0.4'/></filter></defs>"
    : "";
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${options.size}' height='${options.size}' viewBox='0 0 64 64'>${shadow}<g${options.shadow ? " filter='url(#s)'" : ""}>${body}</g></svg>`;
}

export function svgDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Scales a shape's 64-grid hotspot to the chosen cursor size in px. */
export function shapeHotspot(shapeId: string, size: number): [number, number] {
  const [x, y] = getCursorShape(shapeId).hotspot;
  return [Math.round((x / 64) * size), Math.round((y / 64) * size)];
}
