import { useEffect, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter } from 'react-router-dom';
import { themeDark, themeLight } from './theme';
import { ThemeModeContext } from './theme-mode';
import AppRoutes from './routes/AppRoutes';

const STORAGE_KEY = 'bchydro-theme';

export default function App() {
  const [mode, setMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'dark');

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
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
