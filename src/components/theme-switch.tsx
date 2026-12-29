'use client';
import { useEffect, useState } from 'react';
import { DeviceIcon, MoonIcon, SunIcon } from '../assets/icons.js';
import { SegmentedControl } from './choice.js';

export type Theme = 'system' | 'light' | 'dark';
const OPTIONS = [
  { value: 'system', label: <DeviceIcon aria-label="Like the device" /> },
  { value: 'light', label: <SunIcon aria-label="Light" /> },
  { value: 'dark', label: <MoonIcon aria-label="Dark" /> },
] as const;

/** Some browsers refuse storage, for example in a frame. The switch then works without a memory. */
const stored = (use: (storage: Storage) => string | null | void) => {
  try {
    return use(localStorage) ?? null;
  } catch {
    return null;
  }
};

export interface ThemeSwitcherProps {
  /** The theme, when you keep it yourself. Otherwise the switch sets `data-theme` on the page and remembers it. */
  value?: Theme;
  /** Gets the chosen theme. */
  onChange?: (theme: Theme) => void;
  /** Where the choice is kept in `localStorage`. @default 'theme' */
  storageKey?: string;
  className?: string;
}

/** Follows the device until somebody chooses light or dark. */
export function ThemeSwitcher({ value, onChange, storageKey = 'theme', className }: ThemeSwitcherProps) {
  const [own, setOwn] = useState<Theme>('system');
  useEffect(() => {
    if (value !== undefined) return;
    const saved = stored((storage) => storage.getItem(storageKey));
    if (saved === 'light' || saved === 'dark') {
      setOwn(saved);
      document.documentElement.dataset.theme = saved;
    }
  }, [value, storageKey]);
  const choose = (theme: Theme) => {
    if (value === undefined) {
      setOwn(theme);
      if (theme === 'system') {
        stored((storage) => storage.removeItem(storageKey));
        delete document.documentElement.dataset.theme;
      } else {
        stored((storage) => storage.setItem(storageKey, theme));
        document.documentElement.dataset.theme = theme;
      }
    }
    onChange?.(theme);
  };
  return <SegmentedControl label="Theme" size="small" options={OPTIONS} value={value ?? own} onChange={choose} className={className} />;
}
