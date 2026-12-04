// Brand palette from SKILL.md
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

// Neutral tints of Sand used for page, panel and placeholder backgrounds
export const tint = { page: '#F8F7F5', light: '#F4F2EF', mid: '#E9E5E0' };

// Tints of Tide / Spruce for hover, selected and header surfaces
export const wash = { tide: '#EAF7FA', spruce: '#E5EEF2', spruceDark: '#003B52' };

// Page background: Tide wash at the top fading to the Sand page tone, with faint Sea and Moss glows
export const pageBackground = [
  'radial-gradient(900px 420px at 100% 0%, rgba(5, 161, 198, 0.16), transparent 70%)',
  'radial-gradient(800px 480px at 0% 100%, rgba(188, 209, 155, 0.38), transparent 70%)',
  'linear-gradient(180deg, #DDF1F6 0, #EEF6F6 260px, #F8F7F5 560px)',
].join(', ');

// Soft elevation shared by every panel
export const shadow = '0 1px 2px rgba(62, 57, 53, 0.06), 0 2px 8px rgba(62, 57, 53, 0.04)';

// CAV condition levels: A = no defect (best) .. E = immediate fix (worst)
export const cav = {
  A: '#48A739',
  B: '#BCD19B',
  C: '#FCD299',
  D: '#E8927C',
  E: '#FA4616',
};

// Readable text colour on each CAV fill: Granite everywhere except E (white on Arbutus)
export const cavText = { A: brand.granite, B: brand.granite, C: brand.granite, D: brand.granite, E: '#fff' };
