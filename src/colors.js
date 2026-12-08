// BC Hydro brand palette (kept for logo-adjacent accents)
export const brand = {
  sea: '#05A1C6',
  ice: '#FFFFFF',
  spruce: '#004F6C',
  grass: '#48A739',
  hemlock: '#046A38',
  stone: '#9C948D',
  granite: '#3E3935',
  sunset: '#E8927C',
  arbutus: '#FA4616',
  sand: '#CBC4BC',
  tide: '#9ADBE8',
  moss: '#BCD19B',
  quartz: '#FCD299',
};

// AI telemetry surface hierarchy (dark-first)
export const bg = {
  canvas: '#090D16',      // app background — deep obsidian
  panel: '#0F1623',       // sidebar, tables, primary panels
  card: '#151E2E',        // elevated cards (KPI, finding cards, rows)
  hover: '#1B263B',       // hover / active card state
  stage: '#060910',       // image viewer canvas frame
};

export const border = {
  default: 'rgba(148, 163, 184, 0.14)',
  strong: 'rgba(148, 163, 184, 0.28)',
  cyan: 'rgba(56, 189, 248, 0.45)',
};

export const accent = {
  cyan: '#06B6D4',
  sky: '#38BDF8',
  cyanSoft: 'rgba(6, 182, 212, 0.14)',
  emerald: '#10B981',
  emeraldSoft: 'rgba(16, 185, 129, 0.16)',
  crimson: '#EF4444',
  crimsonSoft: 'rgba(239, 68, 68, 0.16)',
};

export const telemetryFont = '"JetBrains Mono", "SFMono-Regular", Consolas, monospace';
export const numeric = { fontVariantNumeric: 'tabular-nums' };

// Neutral surface tones — mapped to the dark palette
export const tint = { page: bg.canvas, light: bg.card, mid: border.default };

// Selected / wash surfaces — dark tints of the cyan accent
export const wash = { tide: 'rgba(56, 189, 248, 0.10)', spruce: 'rgba(6, 182, 212, 0.14)', spruceDark: '#0E7490' };

// App background canvas with faint cyan / emerald telemetry glows
export const pageBackground = [
  'radial-gradient(900px 420px at 100% 0%, rgba(6, 182, 212, 0.10), transparent 70%)',
  'radial-gradient(800px 480px at 0% 100%, rgba(16, 185, 129, 0.07), transparent 70%)',
  `linear-gradient(180deg, #0B1220 0, ${bg.canvas} 560px)`,
].join(', ');

// Soft elevation: top-edge highlight on elevated cards
export const shadow = 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 1px 2px rgba(0, 0, 0, 0.4)';

// CAV condition levels (dark-mode badges): A = no defect (best) .. E = immediate fix (worst)
export const cav = {
  A: 'rgba(16, 185, 129, 0.16)',
  B: 'rgba(132, 204, 22, 0.16)',
  C: 'rgba(245, 158, 11, 0.16)',
  D: 'rgba(249, 115, 22, 0.16)',
  E: 'rgba(239, 68, 68, 0.16)',
};
export const cavText = { A: '#10B981', B: '#84CC16', C: '#F59E0B', D: '#F97316', E: '#EF4444' };
export const cavBorder = { A: accent.emerald, B: '#84CC16', C: '#F59E0B', D: '#F97316', E: '#EF4444' };
