import { createTheme } from '@mui/material/styles';
import { accent, bg, border } from './colors';

const font = '"GT Haptik", "Inter", Arial, sans-serif';
const black = '"Arial Black", Arial, sans-serif';

// Palette semantic colours must be literals (createTheme augments main/light/dark);
// component overrides below may freely use var(--...) tokens.
const SEMANTIC = {
  dark: {
    primary: { main: '#06B6D4', dark: '#0E7490' },
    secondary: { main: '#38BDF8' },
    success: { main: '#10B981' },
    error: { main: '#EF4444' },
    warning: { main: '#F59E0B' },
    text: { primary: '#F1F5F9', secondary: '#94A3B8' },
    background: { default: '#090D16', paper: '#0F1623' },
    divider: 'rgba(148, 163, 184, 0.14)',
  },
  light: {
    primary: { main: '#004F6C', dark: '#003B52' },
    secondary: { main: '#05A1C6' },
    success: { main: '#046A38' },
    error: { main: '#FA4616' },
    warning: { main: '#8A6116' },
    text: { primary: '#3E3935', secondary: '#6F6862' },
    background: { default: '#F8F7F5', paper: '#FFFFFF' },
    divider: '#E9E5E0',
  },
};

// Palette colours must be literals (MUI augments/alpha()s them); component
// overrides below may freely use var(--...) tokens.
export function buildTheme(mode) {
  return createTheme({
    palette: {
      mode,
      ...SEMANTIC[mode],
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: font,
      h1: { fontFamily: black, fontWeight: 400, fontSize: '1.75rem', lineHeight: 1.2, letterSpacing: '0.015em' },
      h2: { fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: '1.125rem', lineHeight: 1.15, letterSpacing: '0.015em' },
      h3: { fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: '1rem', lineHeight: 1.15, letterSpacing: '0.015em' },
      body1: { fontSize: '0.9375rem', lineHeight: 1.5 },
      body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
      overline: { fontSize: '0.75rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: '0.06em', textTransform: 'uppercase' },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: bg.canvas, color: 'var(--text-primary)' },
          '*:focus-visible': { outline: `2px solid ${accent.sky}`, outlineOffset: 2 },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 6, paddingInline: 16, transition: 'background-color .15s, border-color .15s, box-shadow .15s', color: 'var(--text-primary)' },
          containedPrimary: {
            color: 'var(--accent-contrast)',
            backgroundColor: accent.cyan,
            '&:hover': { backgroundColor: accent.sky },
          },
          outlined: {
            backgroundColor: bg.card,
            borderColor: border.strong,
            color: 'var(--text-primary)',
            '&:hover': { backgroundColor: bg.hover, borderColor: accent.sky },
          },
          outlinedPrimary: { borderColor: accent.cyan, color: accent.sky },
          text: { color: accent.sky, '&:hover': { backgroundColor: accent.cyanSoft } },
          sizeSmall: { fontSize: '0.8125rem', paddingInline: 12 },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: bg.card,
            color: 'var(--text-primary)',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: border.default },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: border.strong },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent.cyan, borderWidth: 1 },
          },
        },
      },
      MuiSelect: { styleOverrides: { icon: { color: 'var(--text-secondary)' } } },
      MuiMenu: {
        styleOverrides: { paper: { backgroundColor: bg.card, border: `1px solid ${border.strong}` } },
      },
      MuiTabs: {
        styleOverrides: { indicator: { height: 3, borderRadius: '3px 3px 0 0', backgroundColor: accent.cyan } },
      },
      MuiTab: {
        styleOverrides: {
          root: { fontWeight: 700, textTransform: 'none', color: 'var(--text-secondary)', '&.Mui-selected': { color: accent.sky } },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: `1px solid ${border.default}`, color: 'var(--text-primary)' },
          head: { backgroundColor: bg.panel, color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.8125rem', textTransform: 'none' },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: { '&:last-child td': { borderBottom: 0 }, '&.MuiTableRow-hover:hover': { backgroundColor: bg.hover } },
        },
      },
      MuiTableSortLabel: {
        styleOverrides: {
          root: { '&.Mui-active, &:hover': { color: accent.sky }, '& .MuiTableSortLabel-icon': { color: 'inherit !important' } },
        },
      },
      MuiChip: { styleOverrides: { root: { borderRadius: 6, fontWeight: 700 } } },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 700,
            borderColor: border.default,
            color: 'var(--text-secondary)',
            '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: accent.cyanSoft, color: accent.sky, borderColor: border.cyan },
          },
        },
      },
      MuiPagination: {
        styleOverrides: { root: { '& .MuiPaginationItem-root': { color: 'var(--text-secondary)' } } },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: bg.card, color: 'var(--text-primary)', border: `1px solid ${border.strong}`, fontSize: '0.75rem' },
          arrow: { color: bg.card },
        },
      },
      MuiDialog: {
        styleOverrides: { paper: { backgroundColor: bg.panel, backgroundImage: 'none', color: 'var(--text-primary)' } },
      },
      MuiDivider: { styleOverrides: { root: { borderColor: border.default } } },
      MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { fontWeight: 700, color: accent.sky } } },
    },
  });
}

export const themeDark = buildTheme('dark');
export const themeLight = buildTheme('light');
export default themeDark;
