import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';
import { isPaletteId, palettes, type PaletteId } from './palettes';

type Theme = 'Sistem' | 'Açık' | 'Koyu';
type Preferences = {
  theme: Theme;
  palette: PaletteId;
  favorites: number[];
  visited: number[];
  quiz: { total: number; correct: number; bestMs: number | null };
};
const defaults: Preferences = {
  theme: 'Sistem',
  palette: 'classic',
  favorites: [],
  visited: [],
  quiz: { total: 0, correct: 0, bestMs: null },
};
function usePreferencesState() {
  const [prefs, setPrefs] = useState(defaults);
  const [ready, setReady] = useState(false);
  const scheme = useColorScheme();
  useEffect(() => {
    AsyncStorage.getItem('atlas.preferences')
      .then((raw) => {
        if (!raw) return;
        const value = JSON.parse(raw);
        if (
          ['Sistem', 'Açık', 'Koyu'].includes(value.theme) &&
          Array.isArray(value.favorites)
        )
          setPrefs({
            ...defaults,
            ...value,
            palette: isPaletteId(value.palette)
              ? value.palette
              : defaults.palette,
            visited: Array.isArray(value.visited) ? value.visited : [],
            quiz: value.quiz ?? defaults.quiz,
          });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem('atlas.preferences', JSON.stringify(prefs)).catch(
        console.warn,
      );
  }, [prefs, ready]);
  const dark =
    prefs.theme === 'Koyu' || (prefs.theme === 'Sistem' && scheme === 'dark');
  return {
    ...prefs,
    ready,
    dark,
    ...palettes[prefs.palette][dark ? 'dark' : 'light'],
    setPalette: (palette: PaletteId) => setPrefs((p) => ({ ...p, palette })),
    setTheme: (theme: Theme) => setPrefs((p) => ({ ...p, theme })),
    toggleVisit: (id: number) =>
      setPrefs((p) => ({
        ...p,
        visited: p.visited.includes(id)
          ? p.visited.filter((v) => v !== id)
          : [...p.visited, id],
      })),
    recordAnswer: (correct: boolean, ms: number) =>
      setPrefs((p) => ({
        ...p,
        quiz: {
          total: p.quiz.total + 1,
          correct: p.quiz.correct + Number(correct),
          bestMs: correct
            ? Math.min(p.quiz.bestMs ?? Infinity, ms)
            : p.quiz.bestMs,
        },
      })),
    toggle: (id: number) =>
      setPrefs((p) => ({
        ...p,
        favorites: p.favorites.includes(id)
          ? p.favorites.filter((v) => v !== id)
          : [...p.favorites, id],
      })),
  };
}
const PreferencesContext = createContext<ReturnType<
  typeof usePreferencesState
> | null>(null);
export function PreferencesProvider({ children }: PropsWithChildren) {
  return (
    <PreferencesContext.Provider value={usePreferencesState()}>
      {children}
    </PreferencesContext.Provider>
  );
}
export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw Error('PreferencesProvider missing');
  return value;
}
