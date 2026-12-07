import { createContext, useState, useEffect, useContext } from 'react';

// Étape 1 — DÉCLARER : le canal, une seule fois, en dehors de tout composant
export const ThemeContext = createContext(null);

// Étape 2 — FOURNIR : le Provider garde l'état et le diffuse à tous ses enfants
export function ThemeProvider({ children }) {
  // Le thème est relu depuis localStorage (il survit au F5)
  const [theme, setTheme] = useState(() => localStorage.getItem('app_theme') || 'light');

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Étape 4 — CONSOMMER : hook personnalisé qui détecte l'oubli du Provider
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme doit etre utilise a l'interieur d'un <ThemeProvider>");
  }
  return context;
}
