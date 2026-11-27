import React, { createContext, useContext, useState, useEffect } from 'react';
import { safeStorage, stopSpeaking } from './storageService';
import { BRAND_NAME, BRAND_SEO } from '../data/brand';

const LanguageContext = createContext({
  lang: "tr",
  setLang: () => {},
  isEn: false,
  t: (trText, enText) => trText
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => safeStorage.get("siyer_lang", "tr"));

  useEffect(() => {
    stopSpeaking();
    safeStorage.set("siyer_lang", lang);
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      const metadata = BRAND_SEO[lang] || BRAND_SEO.tr;
      document.title = metadata.title;
      for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
        document.querySelector(selector)?.setAttribute('content', metadata.description);
      }
      for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
        document.querySelector(selector)?.setAttribute('content', metadata.title);
      }
      document.querySelector('meta[property="og:site_name"]')?.setAttribute('content', BRAND_NAME);
      document.querySelector('meta[property="og:locale"]')?.setAttribute('content', lang === 'en' ? 'en_GB' : 'tr_TR');
      document.querySelector('meta[property="og:locale:alternate"]')?.setAttribute('content', lang === 'en' ? 'tr_TR' : 'en_GB');
    }
  }, [lang]);

  const isEn = lang === "en";
  const t = (trText, enText) => (lang === "en" && enText ? enText : trText);

  return (
    <LanguageContext.Provider value={{ lang, setLang, isEn, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/**
 * Verilen öğe için dil İngilizceyse enMap[id] üzerindeki çeviriyi birleştirir,
 * Türkçe ise orijinal öğeyi döndürür.
 */
export function localizeItem(item, enMap, lang, keyOverride) {
  if (lang !== "en" || !item || !enMap) return item;
  const k = keyOverride !== undefined ? keyOverride : item.id;
  const trOverride = enMap[k];
  if (!trOverride) return item;
  return { ...item, ...trOverride };
}
