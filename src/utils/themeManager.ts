export type ThemeId = 'win98' | 'sakura' | 'coffee' | 'cyberpunk';

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  icon: string;
  previewColor: string;
  accentColor: string;
  description: string;
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'win98',
    label: 'Windows 98',
    icon: '💾',
    previewColor: '#008080',
    accentColor: '#000080',
    description: 'Quintessential Windows 98 desktop teal & chrome',
  },
  {
    id: 'sakura',
    label: 'Sakura Milk',
    icon: '🌸',
    previewColor: '#EBB6CE',
    accentColor: '#C2396E',
    description: 'Pastel strawberry milk, cherry blossoms & soft cream',
  },
  {
    id: 'coffee',
    label: 'Autumn Café',
    icon: '☕',
    previewColor: '#4A3525',
    accentColor: '#5D3A1A',
    description: 'Warm espresso, aged parchment & cozy mocha vibes',
  },
  {
    id: 'cyberpunk',
    label: 'CRT Cyberpunk',
    icon: '⚡',
    previewColor: '#0C081E',
    accentColor: '#7B1FA2',
    description: 'Midnight phosphor CRT, neon cyan & synthwave',
  },
];

const STORAGE_KEY = 'studyhub_theme';

export function getSavedTheme(): ThemeId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
    if (saved && (saved === 'win98' || saved === 'sakura' || saved === 'coffee' || saved === 'cyberpunk')) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'win98';
}

export function applyTheme(themeId: ThemeId): void {
  try {
    localStorage.setItem(STORAGE_KEY, themeId);
  } catch {
    // Ignore storage errors
  }

  // Remove existing theme classes
  document.body.classList.remove('theme-win98', 'theme-sakura', 'theme-coffee', 'theme-cyberpunk');
  document.body.classList.add(`theme-${themeId}`);

  // Dispatch custom event for listeners
  window.dispatchEvent(new CustomEvent('studyhub_theme_changed', { detail: { theme: themeId } }));
}

export function cycleNextTheme(current: ThemeId): ThemeId {
  const currentIndex = THEMES.findIndex((t) => t.id === current);
  const nextIndex = (currentIndex + 1) % THEMES.length;
  const nextTheme = THEMES[nextIndex].id;
  applyTheme(nextTheme);
  return nextTheme;
}
