import { createTheme } from '@mui/material/styles';
import { brand, tint, wash } from './colors';

const font = '"GT Haptik", Arial, sans-serif';
const black = '"Arial Black", Arial, sans-serif';

// Typography per SKILL.md: heading = Arial Black (line-height 1.2), sub heading = Arial bold
// (line-height = font size), body = Arial regular (line-height 1.5), letter spacing 15 = 0.015em.
// Bold/Black minimum 9pt (12px), regular minimum 6pt (8px).
export default createTheme({
  palette: {
    primary: { main: brand.spruce, dark: wash.spruceDark },
    secondary: { main: brand.sea },
    success: { main: brand.hemlock },
    error: { main: brand.arbutus },
    text: { primary: brand.granite, secondary: '#6F6862' },
    background: { default: tint.page, paper: brand.ice },
    divider: tint.mid,
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: font,
    h1: { fontFamily: black, fontWeight: 400, fontSize: '1.75rem', lineHeight: 1.2, letterSpacing: '0.015em' },
    h2: { fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: '1.125rem', lineHeight: 1, letterSpacing: '0.015em' },
    h3: { fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: '1rem', lineHeight: 1, letterSpacing: '0.015em' },
    body1: { fontSize: '0.9375rem', lineHeight: 1.5 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
    // Small label: sentence case, bold, never below 12px (9pt)
    overline: { fontSize: '0.75rem', fontWeight: 700, lineHeight: 1.5, letterSpacing: '0.015em', textTransform: 'none' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: tint.page },
        '*:focus-visible': { outline: `2px solid ${brand.sea}`, outlineOffset: 2 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 6, paddingInline: 16, transition: 'background-color .15s, border-color .15s, box-shadow .15s' },
        containedPrimary: { '&:hover': { backgroundColor: wash.spruceDark } },
        outlined: { backgroundColor: brand.ice, borderColor: brand.sand, '&:hover': { backgroundColor: wash.tide, borderColor: brand.spruce } },
        outlinedPrimary: { borderColor: brand.spruce },
        text: { '&:hover': { backgroundColor: wash.tide } },
        sizeSmall: { fontSize: '0.8125rem', paddingInline: 12 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: brand.ice,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: brand.sand },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: brand.spruce },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: brand.sea, borderWidth: 2 },
        },
      },
    },
    MuiTabs: {
      styleOverrides: { indicator: { height: 3, borderRadius: '3px 3px 0 0', backgroundColor: brand.sea } },
    },
    MuiTab: {
      styleOverrides: {
        root: { fontWeight: 700, textTransform: 'none', color: '#6F6862', '&.Mui-selected': { color: brand.spruce } },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${tint.mid}` },
        head: { backgroundColor: tint.light, color: brand.granite, fontWeight: 700, fontSize: '0.8125rem' },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: { '&:last-child td': { borderBottom: 0 }, '&.MuiTableRow-hover:hover': { backgroundColor: wash.tide } },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 6, fontWeight: 700 } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 700,
          borderColor: brand.sand,
          color: brand.granite,
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: brand.spruce, color: brand.ice },
        },
      },
    },
    MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { fontWeight: 700 } } },
  },
});
