import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import de from "./de";
import en from "./en";
import type { Translations } from "./de";

export type Lang = "de" | "en";

const dict: Record<Lang, Translations> = { de, en };
const STORAGE_KEY = "auschwitz-biografie-lang";

function detectLang(): Lang {
  if (typeof window === "undefined") return "de";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "de" || stored === "en") return stored;
  } catch {}
  const navLang =
    (typeof navigator !== "undefined" && navigator.language) || "en";
  return navLang.toLowerCase().startsWith("de") ? "de" : "en";
}

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Deutsch als Basis, damit SSR/Client identisch starten. */
  t: Translations;
}

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // SSR & first client render always start from DE to avoid hydration mismatch.
  const [lang, setLangState] = useState<Lang>("de");

  useEffect(() => {
    const detected = detectLang();
    if (detected !== "de") setLangState(detected);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {}
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t: dict[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

/** Convenience hook that returns only the translation dictionary. */
export function useT(): Translations {
  return useI18n().t;
}

/** Fills {placeholders} in a template string. */
export function fmt(template: string, params: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    params[k] === undefined ? `{${k}}` : String(params[k])
  );
}

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      className="fixed right-3 top-3 z-[200] flex gap-1 rounded-sm border border-border/60 bg-card/70 p-1 backdrop-blur-sm"
      aria-label={t.lang.switchAria}
    >
      {(["de", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-sm px-2 py-1 font-display text-[10px] uppercase tracking-widest transition-colors ${
            lang === l
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-primary"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
