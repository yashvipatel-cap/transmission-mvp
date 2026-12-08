import { createContext, useContext } from 'react';

// 'dark' = AI telemetry theme (default), 'light' = original palette.
export const ThemeModeContext = createContext({ mode: 'dark', setMode: () => {} });
export const useThemeMode = () => useContext(ThemeModeContext);
