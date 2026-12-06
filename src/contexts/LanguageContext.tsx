import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TRANSLATIONS, type AppLang, type TranslationSchema } from '../i18n/translations';

interface LanguageContextValue {
  lang: AppLang;
  dir: 'rtl' | 'ltr';
  t: TranslationSchema;
  switchLanguage: (targetLang?: AppLang) => void;
  localizedPath: (path: string, targetLang?: AppLang) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = 'muhkamware_lang';

export function getInitialPreferredLang(): AppLang {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ar') {
      return saved;
    }
  }
  return 'ar';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  const lang: AppLang = pathname.startsWith('/en') ? 'en' : 'ar';
  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr';
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = t.meta.title;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', t.meta.description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', t.meta.title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', t.meta.description);
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [lang, dir, t]);

  const localizedPath = (path: string, targetLang: AppLang = lang): string => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    const withoutPrefix = clean.replace(/^\/(ar|en)(?=\/|$)/, '');
    return `/${targetLang}${withoutPrefix === '' || withoutPrefix === '/' ? '' : withoutPrefix}`;
  };

  const switchLanguage = (targetLang?: AppLang) => {
    const nextLang: AppLang = targetLang ?? (lang === 'ar' ? 'en' : 'ar');
    if (nextLang === lang) return;
    const nextPath = localizedPath(pathname, nextLang);
    navigate(`${nextPath}${hash || ''}`);
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir,
      t,
      switchLanguage,
      localizedPath,
    }),
    [lang, dir, t, pathname, hash]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
