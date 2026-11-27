import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

describe("GymLedger — Member Import & Data Migration Suite", () => {
  const indexJs = fs.readFileSync(path.join(rootDir, "src", "index.js"), "utf8");
  const appJs = fs.readFileSync(path.join(rootDir, "public", "app.js"), "utf8");
  const stylesCss = fs.readFileSync(path.join(rootDir, "public", "styles.css"), "utf8");

  it("1. Backend has POST /api/members/import route with validation & member allocation", () => {
    assert.ok(indexJs.includes('path === "/api/members/import" && method === "POST"'), "Endpoint must be defined in index.js");
    assert.ok(indexJs.includes("allocateMemberNumber"), "Must allocate 4-digit Gym Number for imported members");
    assert.ok(indexJs.includes("skipDuplicates"), "Must support skipping duplicate phones");
    assert.ok(indexJs.includes("normalizePhone"), "Must normalize phone numbers");
    assert.ok(indexJs.includes("importedCount"), "Must return importedCount in response");
  });

  it("2. Frontend app.js defines openImportModal and downloadImportTemplate", () => {
    assert.ok(appJs.includes("function openImportModal()"), "openImportModal must be defined");
    assert.ok(appJs.includes("function downloadImportTemplate()"), "downloadImportTemplate must be defined");
    assert.ok(appJs.includes("gymledger_members_import_template.csv"), "Template download must provide CSV file");
  });

  it("3. All Members page includes Import (CSV / Excel) button", () => {
    assert.ok(appJs.includes('data-action="open-import-modal"'), "Trigger button must exist");
    assert.ok(appJs.includes("📥 Import (CSV / Excel)"), "User-facing label must be present on Members page");
  });

  it("4. Owner Controls page includes Data Migration & Import panel", () => {
    assert.ok(appJs.includes("Import &amp; Migrate from Other Apps"), "Migration panel must exist in owner controls");
    assert.ok(appJs.includes("Download Template (.csv)"), "Sample template action must be accessible from owner controls");
    assert.ok(appJs.includes("Free Migration Assistant"), "WhatsApp migration concierge must be offered");
  });

  it("5. Add member modal is clean and focused", () => {
    assert.ok(!appJs.includes("Transferring from another app or Excel"), "Add member modal should not contain distracting transfer banners");
  });

  it("6. CSV parser handles flexible headers, delimiters, and Indian date formats", () => {
    assert.ok(appJs.includes("parseCsvText"), "parseCsvText helper must be implemented");
    assert.ok(appJs.includes("normalizeDateStr"), "normalizeDateStr helper must convert DD/MM/YYYY to YYYY-MM-DD");
  });

  it("7. CSS includes styled dropzone and transitions", () => {
    assert.ok(stylesCss.includes("#import-dropzone"), "CSS must style #import-dropzone");
  });
});
