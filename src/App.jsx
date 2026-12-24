import { useEffect, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter } from 'react-router-dom';
import { themeDark, themeLight } from './theme';
import { ThemeModeContext } from './theme-mode';
import { RoleContext, ROLES } from './role';
import AppRoutes from './routes/AppRoutes';

const STORAGE_KEY = 'bchydro-theme';
const ROLE_KEY = 'tx-role';

export default function App() {
  const [mode, setMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'dark');
  const [role, setRole] = useState(() => (ROLES[localStorage.getItem(ROLE_KEY)] ? localStorage.getItem(ROLE_KEY) : 'inspector'));
  const roleCtx = useMemo(() => ({ role, setRole: (r) => { localStorage.setItem(ROLE_KEY, r); setRole(r); } }), [role]);

  useEffect(() => {
    document.body.dataset.theme = mode;
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  const ctx = useMemo(() => ({ mode, setMode }), [mode]);
  const theme = mode === 'light' ? themeLight : themeDark;

  return (
    <ThemeModeContext.Provider value={ctx}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <RoleContext.Provider value={roleCtx}>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </RoleContext.Provider>
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
