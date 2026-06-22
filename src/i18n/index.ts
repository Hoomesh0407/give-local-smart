import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en';
import te from './locales/te';

const STORED = typeof window !== 'undefined' ? localStorage.getItem('cdc.lang') : null;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, te: { translation: te } },
    lng: STORED || undefined,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'], lookupLocalStorage: 'cdc.lang' },
  });

export const setLanguage = (lang: 'en' | 'te') => {
  localStorage.setItem('cdc.lang', lang);
  i18n.changeLanguage(lang);
  document.documentElement.lang = lang;
  document.documentElement.classList.toggle('font-telugu', lang === 'te');
};

export default i18n;
