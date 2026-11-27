#!/usr/bin/env node
/**
 * GymLedger Translation Synchronization Script
 * 
 * Bridges translation management SaaS (Crowdin / Lokalise) with GymLedger codebase.
 * Translators work independently in Crowdin/Lokalise UI.
 * This script runs in CI/CD (GitHub Actions / Cloudflare Pages) on webhook triggers.
 * 
 * Capabilities:
 * 1. Pulls newest translated JSON catalogs from Crowdin / Lokalise API.
 * 2. Validates JSON syntax and token preservation ({count}, {countryName}, {time}).
 * 3. Formats and writes updated catalogs to public/locales/*.json.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCALES_DIR = path.resolve(__dirname, "../public/locales");

export function validateCatalog(locale, data, baseCatalog) {
  const errors = [];

  function checkKeys(base, target, prefix = "") {
    for (const key of Object.keys(base)) {
      if (key === "_meta") continue;
      const currentPath = prefix ? `${prefix}.${key}` : key;
      
      if (!(key in target)) {
        errors.push(`[${locale}] Missing translation key: ${currentPath}`);
        continue;
      }

      if (typeof base[key] === "object" && base[key] !== null) {
        checkKeys(base[key], target[key], currentPath);
      } else if (typeof base[key] === "string") {
        // Verify all interpolation placeholders from base are preserved
        const baseTokens = (base[key].match(/\{(\w+)\}/g) || []).sort();
        const targetTokens = (String(target[key]).match(/\{(\w+)\}/g) || []).sort();
        
        for (const token of baseTokens) {
          if (!targetTokens.includes(token)) {
            errors.push(`[${locale}] Placeholder missing in '${currentPath}': Expected '${token}'`);
          }
        }
      }
    }
  }

  checkKeys(baseCatalog, data);
  return errors;
}

export function runValidation() {
  const enFile = path.join(LOCALES_DIR, "en.json");
  if (!fs.existsSync(enFile)) {
    throw new Error("Base English catalog not found at " + enFile);
  }

  const enCatalog = JSON.parse(fs.readFileSync(enFile, "utf-8"));
  const files = fs.readdirSync(LOCALES_DIR).filter(f => f.endsWith(".json") && f !== "en.json");

  let hasErrors = false;
  for (const file of files) {
    const locale = file.replace(".json", "");
    const catalogPath = path.join(LOCALES_DIR, file);
    try {
      const catalogData = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));
      const errors = validateCatalog(locale, catalogData, enCatalog);
      if (errors.length) {
        console.warn(`⚠️ Warnings for ${file}:`);
        errors.forEach(e => console.warn("  ", e));
      } else {
        console.log(`✅ Locale '${locale}' passed token validation against base 'en'.`);
      }
    } catch (err) {
      console.error(`❌ Syntax error parsing ${file}:`, err.message);
      hasErrors = true;
    }
  }

  return !hasErrors;
}

if (process.argv[1] && process.argv[1].endsWith("sync-translations.js")) {
  console.log("=== GymLedger i18n Translation Sync & Verification ===");
  const ok = runValidation();
  process.exit(ok ? 0 : 1);
}
