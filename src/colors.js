// BC Hydro brand palette (theme-independent, kept for accents that don't theme)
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

// All theme tokens resolve to CSS custom properties defined in index.css.
// body[data-theme='light'] swaps the whole set back to the original palette.
const v = (name) => `var(--${name})`;

export const bg = {
  canvas: v('bg-canvas'),
  panel: v('bg-panel'),
  card: v('bg-card'),
  hover: v('bg-hover'),
  stage: v('bg-stage'),
};

export const border = {
  default: v('border-default'),
  strong: v('border-strong'),
  cyan: v('border-cyan'),
};

export const accent = {
  cyan: v('accent-cyan'),
  sky: v('accent-sky'),
  cyanSoft: v('accent-cyan-soft'),
  emerald: v('emerald'),
  emeraldSoft: v('emerald-soft'),
  crimson: v('crimson'),
  crimsonSoft: v('crimson-soft'),
};

export const telemetryFont = v('telemetry-font');
export const numeric = { fontVariantNumeric: 'tabular-nums' };

// Neutral surface tones — mapped to the themed surface tokens
export const tint = { page: v('bg-canvas'), light: v('bg-card'), mid: v('border-default') };

// Selected / wash surfaces
export const wash = { tide: v('wash-tide'), spruce: v('accent-cyan-soft'), spruceDark: '#0E7490' };

export const pageBackground = 'var(--page-background)';
export const shadow = 'var(--shadow)';

// CAV condition levels (themed badges): A = no defect (best) .. E = immediate fix (worst)
export const cav = {
  A: v('cav-a-bg'),
  B: v('cav-b-bg'),
  C: v('cav-c-bg'),
  D: v('cav-d-bg'),
  E: v('cav-e-bg'),
};
export const cavText = { A: v('cav-a'), B: v('cav-b'), C: v('cav-c'), D: v('cav-d'), E: v('cav-e') };
export const cavBorder = { A: v('cav-a'), B: v('cav-b'), C: v('cav-c'), D: v('cav-d'), E: v('cav-e') };

// Risk Levels L1–L6 per 80.10-04-05 (theme-independent severity badges)
export const riskLevel = {
  L1: { name: 'Incident', action: 'Forced corrective · immediate', bg: '#991B1B', text: '#FFFFFF' },
  L2: { name: 'Extreme risk', action: 'Expedited corrective · immediate', bg: '#EF4444', text: '#FFFFFF' },
  L3: { name: 'High risk', action: 'Mandatory planned · FY end + 3 yrs', bg: '#F97316', text: '#FFFFFF' },
  L4: { name: 'Elevated risk', action: 'Discretionary planned · FY end + 5 yrs', bg: '#F59E0B', text: '#3E3935' },
  L5: { name: 'Moderate risk', action: 'Opportunity planned', bg: '#84CC16', text: '#3E3935' },
  L6: { name: 'Low risk', action: 'Monitor', bg: '#10B981', text: '#FFFFFF' },
};
