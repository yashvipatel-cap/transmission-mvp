import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { accent, border, telemetryFont } from '../colors';

// Breadcrumb row, page title and subtitle shared by every page.
export default function PageHeader({ trail, title, subtitle, action, tag = true }) {
  return (
    <>
      {(trail || tag) && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">{trail}</Typography>
          {tag && (
            <Typography variant="overline" sx={{ color: accent.sky, bgcolor: accent.cyanSoft, border: `1px solid ${border.cyan}`, px: 1.25, borderRadius: 4, fontFamily: telemetryFont, fontSize: '0.6875rem' }}>
              WIREFRAME · EXAMPLE DATA
            </Typography>
          )}
        </Box>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, mt: 2, mb: 3 }}>
        <Box>
          <Typography variant="h1" component="h1">{title}</Typography>
          {subtitle && <Typography color="text.secondary" sx={{ mt: 1 }}>{subtitle}</Typography>}
        </Box>
        {action}
      </Box>
    </>
  );
}
