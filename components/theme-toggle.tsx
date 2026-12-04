'use client';

import { useSyncExternalStore } from 'react';
import { MoonIcon, SunIcon } from '@/components/icons';

const storageKey = 'theme';
const mediaQuery = '(prefers-color-scheme: dark)';
const toggleEvent = 'portfolio-theme-change';
type Theme = 'light' | 'dark';

let temporaryTheme: Theme | null = null;

function savedTheme(): Theme | null {
  if (temporaryTheme) return temporaryTheme;
  try {
    const stored = localStorage.getItem(storageKey);
    return stored === 'dark' || stored === 'light' ? stored : null;
  } catch {
    return null;
  }
}

function currentTheme(): Theme {
  return savedTheme() ?? (matchMedia(mediaQuery).matches ? 'dark' : 'light');
}

function serverTheme(): Theme {
  return 'light';
}

function applyTheme() {
  document.documentElement.dataset.theme = currentTheme();
}

function subscribe(update: () => void) {
  const media = matchMedia(mediaQuery);
  const sync = () => {
    applyTheme();
    update();
  };

  media.addEventListener('change', sync);
  window.addEventListener('storage', sync);
  window.addEventListener(toggleEvent, sync);
  applyTheme();

  return () => {
    media.removeEventListener('change', sync);
    window.removeEventListener('storage', sync);
    window.removeEventListener(toggleEvent, sync);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, currentTheme, serverTheme);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const label = nextTheme === 'dark' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng';

  function toggle() {
    try {
      localStorage.setItem(storageKey, nextTheme);
      temporaryTheme = null;
    } catch {
      temporaryTheme = nextTheme;
    }
    applyTheme();
    window.dispatchEvent(new Event(toggleEvent));
  }

  return (
    <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={toggle}>
      {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
    </button>
  );
}
