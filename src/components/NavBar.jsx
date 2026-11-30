import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { NavLink } from 'react-router-dom';
import data from '../data/inspection.json';

const links = [{ label: 'Image location', to: `/inspections/${data.inspection.id}` }];

export default function NavBar() {
  return (
    <AppBar position="static" color="primary" elevation={0}>
      <Container maxWidth={false} sx={{ maxWidth: 1128 }} disableGutters>
        <Toolbar disableGutters sx={{ gap: 4 }}>
          <Typography sx={{ fontFamily: '"Arial Black", Arial, sans-serif', letterSpacing: '0.015em' }}>
            Transmission MVP
          </Typography>
          {links.map((l) => (
            <Button
              key={l.to}
              component={NavLink}
              to={l.to}
              color="inherit"
              sx={{ borderRadius: 0, borderBottom: '3px solid transparent', '&.active': { borderBottomColor: 'secondary.main' } }}
            >
              {l.label}
            </Button>
          ))}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
