import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import ViewListIcon from '@mui/icons-material/ViewList';
import BarChartIcon from '@mui/icons-material/BarChart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { NavLink, Outlet } from 'react-router-dom';
import { brand, tint } from '../colors';
import logoUrl from '../assets/logo-bchydro.svg';

const NAV = [
  { label: 'Inspections', to: '/inspections', icon: <ViewListIcon fontSize="small" /> },
  { label: 'Reports', to: '/reports', icon: <BarChartIcon fontSize="small" /> },
];

const WORKFLOW = ['Select a record', 'Review AI findings', 'Record a decision'];

export default function MainLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F6F8FA' }}>
      <Box
        component="aside"
        sx={{
          width: 232,
          flexShrink: 0,
          bgcolor: '#fff',
          borderRight: `1px solid ${tint.mid}`,
          display: 'flex',
          flexDirection: 'column',
          px: 2,
          py: 3,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        <Box sx={{ mb: 4 }}>
          <Box component="img" src={logoUrl} alt="BC Hydro" sx={{ height: 33, display: 'block', mb: 1 }} />
          <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone }}>
            TRANSMISSION
          </Typography>
          <Typography variant="body2" color="text.secondary">
            AI inspection platform
          </Typography>
        </Box>

        <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone, mb: 1 }}>
          WORKSPACE
        </Typography>
        <List disablePadding>
          {NAV.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                color: 'text.primary',
                '&.active': { bgcolor: tint.light, fontWeight: 700 },
                '&.active .MuiListItemText-primary': { fontWeight: 700 },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14 }} />
              <ChevronRightIcon fontSize="small" sx={{ color: brand.stone }} />
            </ListItemButton>
          ))}
        </List>

        <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone, mt: 5, mb: 1.5 }}>
          INSPECTION WORKFLOW
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {WORKFLOW.map((step, i) => (
            <Typography key={step} variant="body2" color="text.secondary" sx={{ display: 'flex', gap: 1.5 }}>
              <Box component="span" sx={{ color: brand.stone }}>{String(i + 1).padStart(2, '0')}</Box>
              {step}
            </Typography>
          ))}
        </Box>

        <Box sx={{ flexGrow: 1 }} />
        <Divider sx={{ mb: 2, borderColor: tint.mid }} />
        <Typography sx={{ fontWeight: 700, fontSize: 14 }}>Inspector workspace</Typography>
        <Typography variant="body2" color="text.secondary">Signed in · Field operations</Typography>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
