import { createTheme } from '@mui/material/styles';
import { accent, bg, border } from './colors';

const font = '"GT Haptik", "Inter", Arial, sans-serif';
const black = '"Arial Black", Arial, sans-serif';

// Dark-first "AI telemetry" theme; typography hierarchy per SKILL.md.
export default createTheme({
  palette: {
    mode: 'dark',
    primary: { main: accent.cyan, dark: '#0E7490' },
    secondary: { main: accent.sky },
    success: { main: accent.emerald },
    error: { main: accent.crimson },
    warning: { main: '#F59E0B' },
    text: { primary: '#F1F5F9', secondary: '#94A3B8' },
    background: { default: bg.canvas, paper: bg.panel },
    divider: border.default,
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
        body: { backgroundColor: bg.canvas, color: '#F1F5F9' },
        '*:focus-visible': { outline: `2px solid ${accent.sky}`, outlineOffset: 2 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 6, paddingInline: 16, transition: 'background-color .15s, border-color .15s, box-shadow .15s' },
        containedPrimary: {
          color: '#05202A',
          backgroundColor: accent.cyan,
          '&:hover': { backgroundColor: accent.sky },
        },
        outlined: {
          backgroundColor: bg.card,
          borderColor: border.strong,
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
          '& .MuiOutlinedInput-notchedOutline': { borderColor: border.default },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: border.strong },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent.cyan, borderWidth: 1 },
        },
      },
    },
    MuiSelect: { styleOverrides: { icon: { color: '#94A3B8' } } },
    MuiMenu: {
      styleOverrides: { paper: { backgroundColor: bg.card, border: `1px solid ${border.strong}` } },
    },
    MuiTabs: {
      styleOverrides: { indicator: { height: 3, borderRadius: '3px 3px 0 0', backgroundColor: accent.cyan } },
    },
    MuiTab: {
      styleOverrides: {
        root: { fontWeight: 700, textTransform: 'none', color: '#94A3B8', '&.Mui-selected': { color: accent.sky } },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${border.default}` },
        head: { backgroundColor: bg.panel, color: '#94A3B8', fontWeight: 700, fontSize: '0.8125rem', textTransform: 'none' },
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
          color: '#94A3B8',
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: accent.cyanSoft, color: accent.sky, borderColor: border.cyan },
        },
      },
    },
    MuiPagination: {
      styleOverrides: { root: { '& .MuiPaginationItem-root': { color: '#94A3B8' } } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: bg.card, color: '#F1F5F9', border: `1px solid ${border.strong}`, fontSize: '0.75rem' },
        arrow: { color: bg.card },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { backgroundColor: bg.panel, backgroundImage: 'none' } },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: border.default } } },
    MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { fontWeight: 700, color: accent.sky } } },
  },
});
