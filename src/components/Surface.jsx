import Box from '@mui/material/Box';
import { bg, border, shadow } from '../colors';

// Shared elevated panel used for cards, tables and filter bars.
export default function Surface({ sx, ...props }) {
  return (
    <Box
      {...props}
      sx={{ bgcolor: bg.card, border: `1px solid ${border.default}`, borderRadius: 2, boxShadow: shadow, ...sx }}
    />
  );
}
