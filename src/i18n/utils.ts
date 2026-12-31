import { ui, type Locale, type UIKey } from './ui';

export type { Locale, UIKey };

export const defaultLocale: Locale = 'zh';
export const locales: readonly Locale[] = ['zh', 'en'];

export function getLocaleFromUrl(url: URL): Locale {
  const [, firstSegment] = url.pathname.split('/');
  if (firstSegment === 'en') return 'en';
  return 'zh';
}

export function t(locale: Locale, key: UIKey): string {
  return ui[locale][key] ?? ui[defaultLocale][key];
}

export function localizePath(path: string, locale: Locale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  // Strip any existing /en prefix first.
  const withoutLocale =
    normalized === '/en' || normalized === '/en/'
      ? '/'
      : normalized.startsWith('/en/')
        ? normalized.slice(3)
        : normalized;

  if (locale === defaultLocale) {
    return withoutLocale;
  }
  return withoutLocale === '/' ? '/en/' : `/en${withoutLocale}`;
}

export function getAlternatePath(url: URL, targetLocale: Locale): string {
  return localizePath(url.pathname, targetLocale);
}

export function getHtmlLang(locale: Locale): string {
  return locale === 'zh' ? 'zh-CN' : 'en';
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: locale === 'zh' ? '2-digit' : 'short',
    day: '2-digit',
  }).format(date);
}
