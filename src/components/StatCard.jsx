import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { brand } from '../colors';
import Surface from './Surface';

// Headline metric: label, large Arial Black value, optional supporting text.
export default function StatCard({ label, value, sub, sx }) {
  return (
    <Surface sx={{ flex: '1 1 160px', p: 2.5, position: 'relative', overflow: 'hidden', ...sx }}>
      <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, bgcolor: brand.sea }} />
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="p" sx={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: '2rem', lineHeight: 1.2, my: 0.5, color: brand.spruce }}>
        {value}
      </Typography>
      {sub && <Typography variant="body2" color="text.secondary">{sub}</Typography>}
    </Surface>
  );
}
