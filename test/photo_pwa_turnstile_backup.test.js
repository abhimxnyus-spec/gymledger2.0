import test, { describe, it, before } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

describe("GymLedger — Member Photo, PWA, Backup & Turnstile Security Suite", () => {
  let cookie = null;
  const nonce = Date.now().toString(36);

  before(async () => {
    // Sign up a test gym owner using the test fixture harness
    const res = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: `Photo Gym ${nonce}`,
        ownerName: "Photo Coach",
        email: `photo_${nonce}@gym.test`,
        password: "Password123456!"
      })
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const m = setCookie.match(/fl_session=[^;]+/);
      if (m) cookie = m[0];
    }
    assert.equal(res.status, 201, "Sign up must succeed");
  });

  it("1.1 PWA Manifest and Service Worker are served with proper headers", async () => {
    const manifestRes = await fetch(`${BASE_URL}/manifest.json`);
    assert.equal(manifestRes.status, 200, "manifest.json must be accessible (200)");
    const manifestData = await manifestRes.json();
    assert.equal(manifestData.name, "GymLedger");
    assert.equal(manifestData.display, "standalone");

    const swRes = await fetch(`${BASE_URL}/sw.js`);
    assert.equal(swRes.status, 200, "sw.js must be accessible (200)");
  });

  it("1.2 Permissions-Policy allows camera=(self) and CSP permits Turnstile", async () => {
    const res = await fetch(`${BASE_URL}/api/auth/me`);
    const permPolicy = res.headers.get("permissions-policy") || "";
    assert.match(permPolicy, /camera=\(self\)/, "Permissions-Policy must allow camera=(self)");
    const csp = res.headers.get("content-security-policy") || "";
    assert.match(csp, /challenges\.cloudflare\.com/, "CSP must allow Cloudflare Turnstile");
  });

  it("1.3 Create member with Profile Picture photo_url data URL", async () => {
    const dummyPhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
    const createRes = await fetch(`${BASE_URL}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookie },
      body: JSON.stringify({
        full_name: "Camera Member Test",
        phone: "9876543210",
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        photo_url: dummyPhoto
      })
    });

    assert.equal(createRes.status, 201, "Member creation with photo must return 201");
    const data = await createRes.json();
    assert.ok(data.id, "Must return member id");

    // Fetch members and verify photo_url is preserved
    const listRes = await fetch(`${BASE_URL}/api/members`, {
      headers: { "Cookie": cookie }
    });
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    const created = listData.items.find(m => m.id === data.id);
    assert.ok(created, "Created member must be in directory");
    assert.equal(created.photo_url, dummyPhoto, "Photo URL must match stored data");
  });

  it("1.4 Update member photo and clear photo support", async () => {
    const createRes = await fetch(`${BASE_URL}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookie },
      body: JSON.stringify({
        full_name: "Photo Update Member",
        phone: "9876543211",
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
      })
    });
    const created = await createRes.json();

    const newPhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
    const updateRes = await fetch(`${BASE_URL}/api/members/${created.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookie },
      body: JSON.stringify({
        photo_url: newPhoto
      })
    });
    assert.equal(updateRes.status, 200, "Update with photo must succeed");

    const getRes = await fetch(`${BASE_URL}/api/members`, {
      headers: { "Cookie": cookie }
    });
    const found = (await getRes.json()).items.find(m => m.id === created.id);
    assert.equal(found.photo_url, newPhoto);

    // Clear photo
    const clearRes = await fetch(`${BASE_URL}/api/members/${created.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookie },
      body: JSON.stringify({
        clear_photo: true
      })
    });
    assert.equal(clearRes.status, 200, "Clear photo must succeed");

    const getAfterClear = await fetch(`${BASE_URL}/api/members`, {
      headers: { "Cookie": cookie }
    });
    const foundCleared = (await getAfterClear.json()).items.find(m => m.id === created.id);
    assert.equal(foundCleared.photo_url, null, "photo_url must be null after clear");
  });
});
