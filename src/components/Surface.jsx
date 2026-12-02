import Box from '@mui/material/Box';
import { tint, shadow } from '../colors';

// Shared white panel used for cards, tables and filter bars.
export default function Surface({ sx, ...props }) {
  return (
    <Box
      {...props}
      sx={{ bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, boxShadow: shadow, ...sx }}
    />
  );
}
