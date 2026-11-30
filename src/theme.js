import { createTheme } from '@mui/material/styles';
import { brand } from './colors';

const font = '"GT Haptik", Arial, sans-serif';

export default createTheme({
  palette: {
    primary: { main: brand.spruce },
    secondary: { main: brand.sea },
    text: { primary: brand.granite, secondary: '#6F6862' },
    background: { default: brand.ice },
    divider: brand.sand,
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: font,
    h1: { fontFamily: '"Arial Black", Arial, sans-serif', fontSize: '1.5rem', lineHeight: 1.2, letterSpacing: '0.015em' },
    h2: { fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: '1.125rem', lineHeight: 1, letterSpacing: '0.015em' },
    body1: { fontSize: '0.9375rem', lineHeight: 1.5 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
});
