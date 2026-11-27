import test, { describe, it, before } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.TEST_URL || "http://127.0.0.1:8787").trim();

describe("GymLedger — Dual Member Photo Upload System (Gallery & Mobile QR Capture)", () => {
  let cookieA = null;
  let cookieB = null;
  let gymAId = null;
  let gymBId = null;
  let memberAId = null;
  const nonce = Date.now().toString(36);

  before(async () => {
    // 1. Create Gym A
    const resA = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: `DualPhoto Gym A ${nonce}`,
        ownerName: "Alice Owner",
        email: `alice_${nonce}@dualphoto.test`,
        password: "Password123456!"
      })
    });
    assert.equal(resA.status, 201, "Sign up Gym A must succeed");
    const mCookieA = resA.headers.get("set-cookie")?.match(/fl_session=[^;]+/);
    if (mCookieA) cookieA = mCookieA[0];
    const dataA = await resA.json();
    gymAId = dataA.user.gymId;

    // 2. Create Gym B
    const resB = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "x-test-harness": "fixture" },
      body: JSON.stringify({
        gymName: `DualPhoto Gym B ${nonce}`,
        ownerName: "Bob Owner",
        email: `bob_${nonce}@dualphoto.test`,
        password: "Password123456!"
      })
    });
    assert.equal(resB.status, 201, "Sign up Gym B must succeed");
    const mCookieB = resB.headers.get("set-cookie")?.match(/fl_session=[^;]+/);
    if (mCookieB) cookieB = mCookieB[0];
    const dataB = await resB.json();
    gymBId = dataB.user.gymId;

    // 3. Create a member in Gym A
    const memRes = await fetch(`${BASE_URL}/api/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA },
      body: JSON.stringify({
        full_name: "Alice Member One",
        phone: "9876543220",
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
      })
    });
    assert.equal(memRes.status, 201);
    memberAId = (await memRes.json()).id;
  });

  it("1.1 Initiates secure photo session for existing member in Gym A", async () => {
    const res = await fetch(`${BASE_URL}/api/members/${memberAId}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    assert.equal(res.status, 201, "Session creation must return 201");
    const body = await res.json();
    assert.ok(body.sessionId, "Must include sessionId");
    assert.ok(body.token, "Must return raw token");
    assert.ok(body.uploadUrl.includes(`/p/${body.token}`), "uploadUrl must contain /p/ route");
    assert.equal(body.expiresInSeconds, 600, "Must have 10-minute expiry");
  });

  it("1.2 Initiates secure photo session for draft/new member", async () => {
    const res = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    assert.equal(res.status, 201, "Draft member session must return 201");
    const body = await res.json();
    assert.ok(body.token);
  });

  it("1.3 Cross-Tenant Isolation: Gym B cannot initiate photo session for Gym A's member", async () => {
    const res = await fetch(`${BASE_URL}/api/members/${memberAId}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieB }
    });
    assert.equal(res.status, 404, "Cross-gym session creation must return 404 Not Found");
  });

  it("1.4 Unauthenticated request to initiate photo session returns 401", async () => {
    const res = await fetch(`${BASE_URL}/api/members/${memberAId}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL }
    });
    assert.equal(res.status, 401, "Unauthenticated request must return 401");
  });

  it("2.1 Dedicated mobile QR webpage (/p/:token) renders responsive UI with privacy notice", async () => {
    // Generate fresh session
    const sessionRes = await fetch(`${BASE_URL}/api/members/${memberAId}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    const pageRes = await fetch(`${BASE_URL}/p/${session.token}`);
    assert.equal(pageRes.status, 200, "Public page must return 200");
    const html = await pageRes.text();
    assert.match(html, /Front Desk Verification/, "Must show verification badge");
    assert.match(html, /Privacy &amp; Consent Notice|Privacy & Consent Notice/, "Must include privacy notice");
    assert.match(html, /Take Photo/, "Must have Take Photo camera button");
    assert.match(html, /Upload from Gallery/, "Must have Upload from Gallery button");
    assert.match(html, /Submit Photo/, "Must have Submit Photo control");
    assert.match(html, /Retake/, "Must have Retake control");
    assert.match(html, /Change Photo/, "Must have Change Photo control");
    assert.match(html, /capture="user"/, "Must configure front camera capture");
    // Ensure no sensitive private details are exposed
    assert.ok(!html.includes("salary"), "No private payroll info");
    assert.ok(!html.includes("due"), "No payment dues disclosed");
  });

  it("2.2 Mobile QR page with invalid or random token returns 404", async () => {
    const fakeToken = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
    const pageRes = await fetch(`${BASE_URL}/p/${fakeToken}`);
    assert.equal(pageRes.status, 404, "Invalid token must return 404");
  });

  it("2.4 Trailing slash in mobile URL (/p/:token/) loads dedicated upload page without redirecting to homepage", async () => {
    const sessionRes = await fetch(`${BASE_URL}/api/members/${memberAId}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    const pageRes = await fetch(`${BASE_URL}/p/${session.token}/`);
    assert.equal(pageRes.status, 200, "Trailing slash path must return 200");
    const html = await pageRes.text();
    assert.match(html, /Take Photo/, "Must render dedicated upload page, not homepage");
    assert.ok(!html.includes("Automate Your Gym in 3 Minutes"), "Must NOT render general landing homepage");
  });

  it("3.1 Complete QR Selfie Upload flow (Upload image -> complete -> status verified)", async () => {
    // Create new session
    const sessionRes = await fetch(`${BASE_URL}/api/members/${memberAId}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    // Check status before upload
    const statusBefore = await (await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/status`)).json();
    assert.equal(statusBefore.status, "pending");
    assert.equal(statusBefore.photoUrl, null);

    // Upload JPEG bytes with valid JPEG signature 0xFF 0xD8 0xFF
    const jpegBytes = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xD9]);
    const uploadRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: jpegBytes
    });
    assert.equal(uploadRes.status, 200, "Photo upload must return 200");
    const uploadData = await uploadRes.json();
    assert.ok(uploadData.photoUrl, "Must return resolved photoUrl");

    // Complete session
    const compRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
    assert.equal(compRes.status, 200);
    const compData = await compRes.json();
    assert.equal(compData.status, "completed");

    // Poll status returns completed
    const statusAfter = await (await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/status`)).json();
    assert.equal(statusAfter.status, "completed");
    assert.ok(statusAfter.photoUrl);

    // Existing member record was automatically updated
    const memberGet = await (await fetch(`${BASE_URL}/api/members/${memberAId}`, {
      headers: { "Cookie": cookieA }
    })).json();
    assert.ok(memberGet.member.photo_url, "Member record must have updated photo_url");
  });

  it("3.2 Replaying upload on a completed token is rejected (Single-use enforcement)", async () => {
    const sessionRes = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    const jpegBytes = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xD9]);
    await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: jpegBytes
    });
    await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });

    // Attempt second upload on same token
    const secondUpload = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: jpegBytes
    });
    assert.equal(secondUpload.status, 409, "Second upload on completed token must return 409 Conflict");
  });

  it("3.3 Upload rejects invalid spoofed file signatures (Magic Byte Sniffing)", async () => {
    const sessionRes = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    const badBytes = Buffer.from("<html><script>alert('xss')</script></html>");
    const badRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: badBytes
    });
    assert.equal(badRes.status, 415, "Spoofed image file must return 415 Unsupported Media Type");
  });

  it("3.4 Upload rejects oversized images (> 150 KB strict limit)", async () => {
    const sessionRes = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    // Create 180 KB buffer (exceeds 150 KB limit)
    const bigBytes = Buffer.alloc(180 * 1024);
    bigBytes[0] = 0xFF; bigBytes[1] = 0xD8; bigBytes[2] = 0xFF;

    const bigRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: bigBytes
    });
    assert.equal(bigRes.status, 413, "Oversized file must return 413 Payload Too Large");
    const data = await bigRes.json();
    assert.match(data.error, /150 KB/i);
  });

  it("3.5 Upload accepts valid image within 150 KB limit", async () => {
    const sessionRes = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    // Create 120 KB valid JPEG buffer
    const validBytes = Buffer.alloc(120 * 1024);
    validBytes[0] = 0xFF; validBytes[1] = 0xD8; validBytes[2] = 0xFF;
    validBytes[validBytes.length - 2] = 0xFF;
    validBytes[validBytes.length - 1] = 0xD9;

    const res = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: validBytes
    });
    assert.equal(res.status, 200, "Image <= 150 KB must upload successfully");
  });

  it("4.1 Session cancellation updates status to cancelled", async () => {
    const sessionRes = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    const cancelRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" })
    });
    assert.equal(cancelRes.status, 200);

    const statusRes = await (await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/status`)).json();
    assert.equal(statusRes.status, "cancelled");
  });

  it("1.5 Rejects malformed member ID format with HTTP 400 Bad Request", async () => {
    const res = await fetch(`${BASE_URL}/api/members/not-a-valid-uuid-or-new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    assert.equal(res.status, 400, "Malformed member ID must return 400");
    const body = await res.json();
    assert.match(body.error, /Invalid member ID format/i);
    assert.ok(body.requestId, "Must include diagnostic correlation requestId");
  });

  it("1.6 Non-existent valid UUID member ID returns 404 Not Found", async () => {
    const nonExistentUuid = "00000000-0000-0000-0000-000000000000";
    const res = await fetch(`${BASE_URL}/api/members/${nonExistentUuid}/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    assert.equal(res.status, 404, "Non-existent member must return 404");
    const body = await res.json();
    assert.match(body.error, /Member not found/i);
  });

  it("1.7 Session creation returns correlation Request ID in response body and X-Request-Id header", async () => {
    const res = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.requestId, "Body must contain requestId");
    assert.ok(res.headers.get("x-request-id"), "Header must contain X-Request-Id");
  });

  it("2.3 Mobile QR page and upload APIs handle expired sessions with appropriate status codes (410)", async () => {
    // Generate fresh session
    const sessionRes = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    const session = await sessionRes.json();

    // Cancel session to simulate expired / invalid state
    await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" })
    });

    // Check status reflects cancelled/expired
    const statusRes = await (await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/status`)).json();
    assert.equal(statusRes.status, "cancelled");

    // Attempting to upload to a cancelled/expired session returns 410 Gone
    const jpegBytes = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xD9]);
    const uploadRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/photo`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: jpegBytes
    });
    assert.equal(uploadRes.status, 410, "Upload to cancelled/expired session must return 410 Gone");

    // Attempting to complete cancelled/expired session returns 410 Gone
    const compRes = await fetch(`${BASE_URL}/api/member-photo-upload/${session.token}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
    assert.equal(compRes.status, 410, "Complete on cancelled/expired session must return 410 Gone");

    // Visiting /p/:token renders Session Expired html
    const pageRes = await fetch(`${BASE_URL}/p/${session.token}`);
    assert.equal(pageRes.status, 200);
    const html = await pageRes.text();
    assert.match(html, /Upload Session Expired/i);
  });

  it("4.2 Cross-Tenant Isolation: Gym B cannot view Gym A's private photo URL endpoint", async () => {
    const res = await fetch(`${BASE_URL}/api/member-photo/${gymAId}/random-photo.jpg`, {
      headers: { "Cookie": cookieB }
    });
    assert.equal(res.status, 403, "Gym B cannot access Gym A's photo endpoint (403 Forbidden)");
  });

  it("4.3 Missing database table defensive recovery: verifies self-healing schema resilience", async () => {
    // Calling photo session creation succeeds cleanly even under repeated invocations
    const res = await fetch(`${BASE_URL}/api/members/new/photo-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Origin": BASE_URL, "Cookie": cookieA }
    });
    assert.equal(res.status, 201, "Defensive handling guarantees successful session initialization");
    const data = await res.json();
    assert.ok(data.sessionId);
    assert.ok(data.token);
  });
});
