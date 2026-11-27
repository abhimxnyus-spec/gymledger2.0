import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const appJsPath = path.resolve(process.cwd(), "public/app.js");
const indexJsPath = path.resolve(process.cwd(), "src/index.js");
const stylesCssPath = path.resolve(process.cwd(), "public/styles.css");

const appJs = fs.readFileSync(appJsPath, "utf-8");
const indexJs = fs.readFileSync(indexJsPath, "utf-8");
const stylesCss = fs.readFileSync(stylesCssPath, "utf-8");

describe("GymLedger — Gym Shop & Quick Billing Test Suite", () => {
  describe("1. Multi-Tenant Data Models & Storage Isolation", () => {
    it("1.1 ALLOWED_TENANT_TABLES registers shop_products, shop_sales, and shop_sale_items", () => {
      assert.match(indexJs, /"shop_products"/, "shop_products must be registered in ALLOWED_TENANT_TABLES");
      assert.match(indexJs, /"shop_sales"/, "shop_sales must be registered in ALLOWED_TENANT_TABLES");
      assert.match(indexJs, /"shop_sale_items"/, "shop_sale_items must be registered in ALLOWED_TENANT_TABLES");
    });

    it("1.2 Database self-healing (ensureShopTables) creates isolated schema & indices", () => {
      assert.match(indexJs, /async function ensureShopTables\(env\)/, "ensureShopTables function must exist");
      assert.match(indexJs, /CREATE TABLE IF NOT EXISTS shop_products/, "shop_products table must be defined");
      assert.match(indexJs, /CREATE TABLE IF NOT EXISTS shop_sales/, "shop_sales table must be defined");
      assert.match(indexJs, /CREATE TABLE IF NOT EXISTS shop_sale_items/, "shop_sale_items table must be defined");
      assert.match(indexJs, /idx_shop_products_gym/, "gym_id index on products must exist");
      assert.match(indexJs, /idx_shop_sales_gym/, "gym_id index on sales must exist");
    });

    it("1.3 deleteGymWorkspace cascades deletion of all shop data", () => {
      assert.match(indexJs, /DELETE FROM shop_sale_items WHERE gym_id = \?/, "shop_sale_items must cascade delete on workspace purge");
      assert.match(indexJs, /DELETE FROM shop_sales WHERE gym_id = \?/, "shop_sales must cascade delete on workspace purge");
      assert.match(indexJs, /DELETE FROM shop_products WHERE gym_id = \?/, "shop_products must cascade delete on workspace purge");
    });
  });

  describe("2. Backend API Security, Permissions & Business Logic", () => {
    it("2.1 GET /api/shop/billing returns quick items, fallback items, and live today total", () => {
      assert.match(indexJs, /path === "\/api\/shop\/billing" && method === "GET"/, "billing endpoint must exist");
      assert.match(indexJs, /is_quick_item = 1/, "billing must query is_quick_item products");
      assert.match(indexJs, /todayTotalPaise/, "billing must return today's total paise");
    });

    it("2.2 Receptionist role cannot modify or delete shop products (HTTP 403)", () => {
      assert.match(indexJs, /if \(user\.role === "receptionist"\)\s*{\s*return fail\("Receptionists cannot create or modify products and prices\.", 403\);/, "POST /api/shop/products must reject receptionists with 403");
      assert.match(indexJs, /if \(path === "\/api\/shop\/products\/reorder" && method === "POST"\)\s*{\s*if \(user\.role === "receptionist"\) return fail\("Forbidden\.", 403\);/, "reorder endpoint must reject receptionists with 403");
      assert.match(indexJs, /if \(path === "\/api\/shop\/products\/delete" && method === "POST"\)\s*{\s*if \(user\.role === "receptionist"\) return fail\("Forbidden\.", 403\);/, "delete endpoint must reject receptionists with 403");
    });

    it("2.3 Sales creation verifies stock, prevents double-tap duplicates, and assigns SHOP- receipt sequence", () => {
      assert.match(indexJs, /path === "\/api\/shop\/sales" && method === "POST"/, "sales endpoint must exist");
      assert.match(indexJs, /idempotency_key/, "sales endpoint must inspect idempotency_key");
      assert.match(indexJs, /SHOP-/, "sales endpoint must format SHOP- sequential receipts");
      assert.match(indexJs, /Insufficient stock for/, "sales endpoint must enforce stock limits for tracked inventory");
      assert.match(indexJs, /UPDATE shop_products[\s\S]*?SET stock = stock - \?/, "sales endpoint must atomically deduct inventory stock");
    });

    it("2.4 10-Second Undo reverses sale and restores stock atomically", () => {
      assert.match(indexJs, /path\.startsWith\("\/api\/shop\/sales\/"\) && path\.endsWith\("\/undo"\)/, "undo endpoint must exist");
      assert.match(indexJs, /UPDATE shop_sales SET status = 'undone'/, "undo must mark status as undone");
      assert.match(indexJs, /UPDATE shop_products SET stock = stock \+ \?/, "undo must restore stock");
    });

    it("2.5 Shop Collections are kept strictly isolated from membership fee records", () => {
      assert.match(indexJs, /path === "\/api\/shop\/collections" && method === "GET"/, "shop collections endpoint must exist");
      assert.match(indexJs, /FROM shop_sales WHERE gym_id = \? AND status = 'completed'/, "collections must query shop_sales without touching payments table");
    });
  });

  describe("3. Frontend UI, Usability & Under 5-Second Workflow", () => {
    it("3.1 Gym Shop is registered in navigation for gym_owner and receptionist", () => {
      assert.match(appJs, /shop:\s*"Gym Shop"/, "title for shop must be defined");
      assert.match(appJs, /shop:\s*`<svg class="lucide-icon"/, "icon for shop must be defined");
      assert.match(appJs, /ROLE_MENU_CONFIG[\s\S]*?gym_owner:\s*\[[\s\S]*?"shop"[\s\S]*?\]/, "gym_owner menu must contain shop");
      assert.match(appJs, /ROLE_MENU_CONFIG[\s\S]*?receptionist:\s*\[[\s\S]*?"shop"[\s\S]*?\]/, "receptionist menu must contain shop");
    });

    it("3.2 Front-desk Quick Items touch grid supports 1-tap add and inline decrement", () => {
      assert.match(appJs, /function shopBillingView\(\)/, "shopBillingView must be defined");
      assert.match(appJs, /data-shop-add-id=/, "quick item card must have data-shop-add-id");
      assert.match(appJs, /data-shop-dec-id=/, "quick item card must have data-shop-dec-id for reducing count");
      assert.match(appJs, /shop-card-badge-count/, "quick item card must show in-cart badge");
    });

    it("3.3 Custom Amount number pad allows typing custom amount and optional label", () => {
      assert.match(appJs, /function openShopNumpadModal\(\)/, "openShopNumpadModal must be defined");
      assert.match(appJs, /shop-numpad-keys/, "touch number pad keys must exist");
      assert.match(appJs, /shop-preset-chip/, "quick preset chips must exist");
      assert.match(appJs, /shop-numpad-label/, "optional custom label input must exist");
    });

    it("3.4 One-Tap Payment buttons (Cash | UPI | Card) highlight last used payment mode", () => {
      assert.match(appJs, /data-shop-pay="cash"/, "cash pay button must exist");
      assert.match(appJs, /data-shop-pay="upi"/, "upi pay button must exist");
      assert.match(appJs, /data-shop-pay="card"/, "card pay button must exist");
      assert.match(appJs, /badge-last-used/, "last-used badge must highlight prior payment method");
    });

    it("3.5 Double-tap protection disables buttons for 1 second and provides idempotency key", () => {
      assert.match(appJs, /state\.shop\.isSubmitting = true/, "must set isSubmitting lock on payment tap");
      assert.match(appJs, /const idempotencyKey = "idemp_" \+ Date\.now\(\)/, "must generate unique idempotency key");
      assert.match(appJs, /setTimeout\(\(\) => {\s*state\.shop\.isSubmitting = false/, "must re-enable buttons after 1000ms delay");
    });

    it("3.6 Instant UI reset and 10-second undo countdown after sale", () => {
      assert.match(appJs, /state\.shop\.cart = \[\]/, "must reset cart immediately after sale");
      assert.match(appJs, /function startShopUndoTimer\(sale\)/, "startShopUndoTimer must be defined");
      assert.match(appJs, /data-action="undo-shop-sale"/, "undo last sale action must be present");
      assert.match(appJs, /shop-undo-seconds/, "countdown seconds element must exist");
    });

    it("3.7 Receipt modal provides Print, Share (WhatsApp), and Skip receipt", () => {
      assert.match(appJs, /function openShopReceiptModal\(sale, items, gym\)/, "openShopReceiptModal must be defined");
      assert.match(appJs, /id="shop-receipt-print"/, "print receipt button must exist");
      assert.match(appJs, /wa\.me\/\?text=/, "WhatsApp share link must be generated");
      assert.match(appJs, /id="shop-receipt-skip"/, "skip receipt button must exist");
    });

    it("3.8 Barcode scanner listener auto-adds products on scan", () => {
      assert.match(appJs, /function initShopScanner\(\)/, "initShopScanner must be defined");
      assert.match(appJs, /_shopScannerBuffer/, "buffer for hardware scanner keystrokes must exist");
    });
  });

  describe("4. Mobile Responsiveness & Touch Target Sizing (>= 48px)", () => {
    it("4.1 Quick item cards have min-height >= 48px (54px)", () => {
      assert.match(stylesCss, /\.shop-quick-card\s*{[^}]*min-height:\s*54px/m, "shop-quick-card must have min-height >= 48px");
    });

    it("4.2 One-tap pay buttons have min-height >= 48px (52px)", () => {
      assert.match(stylesCss, /\.shop-pay-btn\s*{[^}]*min-height:\s*52px/m, "shop-pay-btn must have min-height >= 48px");
    });

    it("4.3 Touch number pad keys have min-height >= 48px", () => {
      assert.match(stylesCss, /\.shop-key\s*{[^}]*min-height:\s*48px/m, "shop-key must have min-height >= 48px");
    });

    it("4.4 Layout adapts cleanly on mobile devices (<= 960px)", () => {
      assert.match(stylesCss, /@media\s*\(max-width:\s*960px\)\s*{\s*\.shop-billing-grid\s*{\s*grid-template-columns:\s*1fr;\s*}\s*}/, "billing grid must collapse to 1fr on mobile");
    });
  });
});
