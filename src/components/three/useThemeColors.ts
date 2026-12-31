import { useEffect, useState } from 'react';
import { Color } from 'three';

export interface ThemePalette {
  accent: Color;
  warm: Color;
  sage: Color;
  bg: Color;
  isDark: boolean;
}

function readCssColor(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function readPalette(): ThemePalette {
  const isDark = document.documentElement.dataset.theme === 'dark';
  return {
    accent: new Color(readCssColor('--color-accent-hex', isDark ? '#8fa9da' : '#7c93c3')),
    warm: new Color(readCssColor('--color-accent-warm', isDark ? '#e6b892' : '#f2c6a0')),
    sage: new Color(readCssColor('--color-accent-sage', isDark ? '#8da89b' : '#b8cdb8')),
    bg: new Color(readCssColor('--color-bg', isDark ? '#161a22' : '#faf8f5')),
    isDark,
  };
}

export function useThemeColors(): ThemePalette {
  const [palette, setPalette] = useState<ThemePalette>(() => {
    if (typeof document === 'undefined') {
      return {
        accent: new Color('#7c93c3'),
        warm: new Color('#f2c6a0'),
        sage: new Color('#b8cdb8'),
        bg: new Color('#faf8f5'),
        isDark: false,
      };
    }
    return readPalette();
  });

  useEffect(() => {
    const update = () => setPalette(readPalette());
    update();

    window.addEventListener('themechange', update);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          update();
          break;
        }
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      window.removeEventListener('themechange', update);
      observer.disconnect();
    };
  }, []);

  return palette;
}
