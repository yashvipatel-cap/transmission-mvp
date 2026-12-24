import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import BarChartIcon from '@mui/icons-material/BarChart';
import MapIcon from '@mui/icons-material/Map';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { NavLink, Outlet } from 'react-router-dom';
import { accent, bg, border, pageBackground } from '../colors';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { useThemeMode } from '../theme-mode';
import { ROLES, useRole } from '../role';
import logoUrl from '../assets/logo-bchydro.svg';

const NAV = [
  { label: 'Overview map', to: '/', icon: <MapIcon fontSize="small" />, end: true },
  { label: 'Reports', to: '/reports', icon: <BarChartIcon fontSize="small" /> },
];

const WORKFLOW = ['AI findings submitted', 'Inspector reviews and edits', 'Inspector approves'];

function SectionLabel({ children, sx }) {
  return (
    <Typography variant="overline" component="p" sx={{ color: 'text.secondary', m: 0, ...sx }}>
      {children}
    </Typography>
  );
}

export default function MainLayout() {
  const { mode, setMode } = useThemeMode();
  const { role, setRole } = useRole();
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="aside"
        sx={{
          width: 248,
          flexShrink: 0,
          bgcolor: bg.panel,
          borderRight: `1px solid ${border.default}`,
          borderTop: `3px solid ${accent.cyan}`,
          display: 'flex',
          flexDirection: 'column',
          px: 2,
          py: 3,
          position: 'sticky',
          top: 0,
          height: '100vh',
          boxSizing: 'border-box',
        }}
      >
        <Box sx={{ mb: 4, px: 1 }}>
          <Box sx={{ bgcolor: '#fff', borderRadius: 1, px: 1, py: 0.75, display: 'inline-block', mb: 1.5 }}>
            <Box component="img" src={logoUrl} alt="BC Hydro" sx={{ height: 28, display: 'block' }} />
          </Box>
          <Typography variant="h3" component="p" sx={{ mb: 0.75 }}>Transmission</Typography>
          <Typography variant="body2" color="text.secondary">AI inspection platform</Typography>
        </Box>

        <SectionLabel sx={{ px: 1, mb: 1 }}>Workspace</SectionLabel>
        <List disablePadding component="nav" aria-label="Primary">
          {NAV.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              end={item.end}
              sx={{
                borderRadius: 1.5,
                mb: 0.5,
                py: 1,
                color: 'text.primary',
                position: 'relative',
                '&:hover': { bgcolor: bg.hover },
                '&.active': { bgcolor: accent.cyanSoft, color: accent.sky },
                '&.active::before': {
                  content: '""', position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 2, bgcolor: accent.cyan,
                },
                '&.active .MuiListItemText-primary': { fontWeight: 700 },
              }}
            >
              <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} slotProps={{ primary: { fontSize: 14 } }} />
              <ChevronRightIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            </ListItemButton>
          ))}
        </List>

        <SectionLabel sx={{ px: 1, mt: 4, mb: 1.5 }}>Inspection workflow</SectionLabel>
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, px: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {WORKFLOW.map((step, i) => (
            <Typography key={step} component="li" variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 22, height: 22, flexShrink: 0, borderRadius: '50%', bgcolor: accent.cyanSoft, color: accent.sky,
                  fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {i + 1}
              </Box>
              {step}
            </Typography>
          ))}
        </Box>

        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1, mb: 2 }}>
          <Typography variant="body2" color="text.secondary">Dark telemetry</Typography>
          <Switch
            size="small"
            checked={mode === 'dark'}
            onChange={(e) => setMode(e.target.checked ? 'dark' : 'light')}
            slotProps={{ input: { 'aria-label': 'Toggle dark telemetry theme' } }}
          />
        </Box>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ px: 1, mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>Working as (demo role switch)</Typography>
          <Select size="small" fullWidth value={role} onChange={(e) => setRole(e.target.value)} inputProps={{ 'aria-label': 'Role' }}>
            {Object.entries(ROLES).map(([key, r]) => <MenuItem key={key} value={key}>{r.label}</MenuItem>)}
          </Select>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, fontSize: 12 }}>{ROLES[role].blurb}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 36, height: 36, borderRadius: '50%', bgcolor: accent.cyanSoft, border: `1px solid ${border.cyan}`, color: accent.sky, fontWeight: 700, fontSize: 13,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
          >
            {role === 'super' ? 'SR' : 'IW'}
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{role === 'super' ? 'Super reviewer workspace' : 'Inspector workspace'}</Typography>
            <Typography variant="body2" color="text.secondary">Signed in · Field operations</Typography>
          </Box>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{ flexGrow: 1, minWidth: 0, background: pageBackground, backgroundAttachment: 'fixed', backgroundColor: bg.canvas }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
