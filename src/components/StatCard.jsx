import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { accent, numeric } from '../colors';
import Surface from './Surface';

// Headline metric: label, large Arial Black value, optional supporting text.
// `glow` adds the cyan radial top-left accent used on critical-count cards.
export default function StatCard({ label, value, sub, glow, sx }) {
  return (
    <Surface sx={{ flex: '1 1 160px', p: 2.5, position: 'relative', overflow: 'hidden', ...sx }}>
      {glow && (
        <Box sx={{ position: 'absolute', top: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle, ${accent.cyanSoft}, transparent 70%)` }} />
      )}
      <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, bgcolor: accent.cyan }} />
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="p" sx={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: '2rem', lineHeight: 1.2, my: 0.5, color: 'text.primary', ...numeric }}>
        {value}
      </Typography>
      {sub && <Typography variant="body2" color="text.secondary">{sub}</Typography>}
    </Surface>
  );
}
