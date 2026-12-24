"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Lang, L } from "./types";

interface Ctx {
  lang: Lang;
  dir: "rtl" | "ltr";
  setLang: (l: Lang) => void;
  /** Pick the string for the current language. */
  tx: (ar: string, en: string) => string;
  l: (v: L) => string;
  fmtDate: (iso: string) => string;
  fmtMoney: (n: number) => string;
}

const LangCtx = createContext<Ctx | null>(null);
const KEY = "securey_lang";

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "en" || saved === "ar") setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((v: Lang) => {
    setLangState(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  }, []);

  const value = useMemo<Ctx>(() => {
    const loc = lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB";
    return {
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      setLang,
      tx: (ar, en) => (lang === "ar" ? ar : en),
      l: (v) => v[lang],
      fmtDate: (iso) => new Date(iso).toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" }),
      fmtMoney: (n) => new Intl.NumberFormat(loc, { style: "currency", currency: "SAR", maximumFractionDigits: 0 }).format(n),
    };
  }, [lang, setLang]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang(): Ctx {
  const c = useContext(LangCtx);
  if (!c) throw new Error("useLang must be used inside LangProvider");
  return c;
}
