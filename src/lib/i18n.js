/**
 * GymLedger Internationalization (i18n) Engine
 * Designed for seamless integration with Crowdin & Lokalise translation workflows.
 * 
 * Translators work on JSON string catalogs in /public/locales/ without developer intervention.
 * CI/CD pipelines sync catalogs directly to/from translation management tools.
 */

import enCatalog from "../../public/locales/en.json" with { type: "json" };
import hiCatalog from "../../public/locales/hi.json" with { type: "json" };

export const SUPPORTED_LOCALES = ["en", "hi", "es"];
export const DEFAULT_LOCALE = "en";

export const LOCALES = {
  en: enCatalog,
  hi: hiCatalog,
};

/**
 * Resolve client language preference from Accept-Language header or cookie
 * @param {string} [acceptLanguageHeader]
 * @param {string} [cookieHeader]
 * @returns {string} 2-letter ISO locale
 */
export function resolveLocale(acceptLanguageHeader = "", cookieHeader = "") {
  // 1. Check user explicit cookie override first
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)gym_locale=([a-z]{2})/i);
    if (match && SUPPORTED_LOCALES.includes(match[1].toLowerCase())) {
      return match[1].toLowerCase();
    }
  }

  // 2. Parse Accept-Language header (e.g. "hi-IN,hi;q=0.9,en-US;q=0.8,en;q=0.7")
  if (acceptLanguageHeader) {
    const parts = acceptLanguageHeader.split(",").map(part => {
      const [lang, qVal] = part.trim().split(";q=");
      const q = qVal ? parseFloat(qVal) : 1.0;
      return { lang: lang.split("-")[0].toLowerCase(), q };
    }).sort((a, b) => b.q - a.q);

    for (const item of parts) {
      if (SUPPORTED_LOCALES.includes(item.lang)) {
        return item.lang;
      }
    }
  }

  return DEFAULT_LOCALE;
}

/**
 * Translate a key with variable interpolation and fallback
 * @param {string} key - Dot-separated path, e.g. "pricing.currency_switch"
 * @param {Record<string, any>} [params] - Replacement variables, e.g. { countryName: "India" }
 * @param {string} [locale=DEFAULT_LOCALE] - Target locale
 * @returns {string}
 */
export function t(key, params = {}, locale = DEFAULT_LOCALE) {
  const currentCatalog = LOCALES[locale] || LOCALES[DEFAULT_LOCALE];
  const fallbackCatalog = LOCALES[DEFAULT_LOCALE];

  let raw = getNestedValue(currentCatalog, key);
  if (raw === undefined && currentCatalog !== fallbackCatalog) {
    raw = getNestedValue(fallbackCatalog, key);
  }

  if (raw === undefined) {
    return key; // return key as safe fallback
  }

  if (typeof raw !== "string") {
    return String(raw);
  }

  // Handle pluralization shorthand {count, plural, one {# ...} other {# ...}}
  if (raw.includes("{count, plural,") && typeof params.count === "number") {
    raw = resolvePlural(raw, params.count);
  }

  // Interpolate parameters: {key}
  return raw.replace(/\{(\w+)\}/g, (_, match) => {
    return params[match] !== undefined ? String(params[match]) : `{${match}}`;
  });
}

function getNestedValue(obj, path) {
  if (!obj || typeof obj !== "object") return undefined;
  const parts = path.split(".");
  let curr = obj;
  for (const part of parts) {
    if (curr == null || typeof curr !== "object") return undefined;
    curr = curr[part];
  }
  return curr;
}

function resolvePlural(template, count) {
  const pluralMatch = template.match(/\{count,\s*plural,\s*one\s*\{([^}]+)\}\s*other\s*\{([^}]+)\}\}/);
  if (!pluralMatch) return template;
  const selectedText = (count === 1) ? pluralMatch[1] : pluralMatch[2];
  const rendered = selectedText.replace(/#/g, String(count));
  return template.replace(pluralMatch[0], rendered);
}
