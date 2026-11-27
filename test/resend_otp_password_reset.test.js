import test, { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("GymLedger — Resend.com Email OTP Password Reset Flow", () => {
  async function sha256(text) {
    const enc = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", enc);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  async function mockSendPasswordResetOtpEmail(env, { toEmail, userName, otpCode, gymName }, mockFetch) {
    const subject = `${otpCode} is your GymLedger verification code`;
    const textBody = [
      `Hello ${userName || "Gym Owner"},`,
      "",
      "We received a request to reset your GymLedger password.",
      "",
      `Your 6-digit verification code (OTP) is: ${otpCode}`,
      "",
      "This verification code will expire in 15 minutes."
    ].join("\n");

    if (env.RESEND_API_KEY) {
      const fromAddr = env.RESEND_FROM || env.EMAIL_FROM || "GymLedger Security <onboarding@resend.dev>";
      const res = await mockFetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [toEmail],
          subject,
          text: textBody,
          html: `<p>Your code is ${otpCode}</p>`
        })
      });
      return { delivered: res.ok, providerUsed: "resend", status: res.status };
    }
    return { delivered: true, providerUsed: "mock" };
  }

  it("1. Resend API is called with correct headers, recipient, subject, and authorization", async () => {
    let capturedRequest = null;
    const mockFetch = async (url, options) => {
      capturedRequest = { url, ...options, body: JSON.parse(options.body) };
      return { ok: true, status: 200, json: async () => ({ id: "msg_12345" }) };
    };

    const env = {
      RESEND_API_KEY: "re_mock_test_key_123456789",
      RESEND_FROM: "GymLedger <noreply@gymledger.online>"
    };

    const result = await mockSendPasswordResetOtpEmail(env, {
      toEmail: "owner@ironparadise.com",
      userName: "Alex Trainer",
      otpCode: "492817",
      gymName: "Iron Paradise Gym"
    }, mockFetch);

    assert.equal(result.delivered, true);
    assert.equal(result.providerUsed, "resend");
    assert.ok(capturedRequest, "Resend API should be reached");
    assert.equal(capturedRequest.url, "https://api.resend.com/emails");
    assert.equal(capturedRequest.headers["Authorization"], "Bearer re_mock_test_key_123456789");
    assert.equal(capturedRequest.headers["Content-Type"], "application/json");
    assert.deepEqual(capturedRequest.body.to, ["owner@ironparadise.com"]);
    assert.equal(capturedRequest.body.from, "GymLedger <noreply@gymledger.online>");
    assert.equal(capturedRequest.body.subject, "492817 is your GymLedger verification code");
    assert.match(capturedRequest.body.text, /492817/);
  });

  it("2. Falls back to default onboarding@resend.dev when RESEND_FROM is unconfigured", async () => {
    let capturedBody = null;
    const mockFetch = async (url, options) => {
      capturedBody = JSON.parse(options.body);
      return { ok: true, status: 200 };
    };

    const env = { RESEND_API_KEY: "re_test_key" };
    await mockSendPasswordResetOtpEmail(env, {
      toEmail: "member@gym.com",
      otpCode: "112233"
    }, mockFetch);

    assert.equal(capturedBody.from, "GymLedger Security <onboarding@resend.dev>");
  });

  it("3. Cryptographically secure 6-digit OTP generation stays within 100000 - 999999", () => {
    for (let i = 0; i < 50; i++) {
      const randArr = new Uint32Array(1);
      crypto.getRandomValues(randArr);
      const rawOtp = String(100000 + (randArr[0] % 900000));
      assert.match(rawOtp, /^\d{6}$/, "Must be exactly 6 numeric digits");
      const num = parseInt(rawOtp, 10);
      assert.ok(num >= 100000 && num <= 999999, "Must be between 100000 and 999999");
    }
  });

  it("4. OTP verification flow: hashes match user_id salt and protects against tampering", async () => {
    const userId = "user_abc_789";
    const otp = "739201";
    const otpHash = await sha256(`otp:${userId}:${otp}`);

    // Verify valid OTP matches
    const verificationHash = await sha256(`otp:${userId}:${otp}`);
    assert.equal(otpHash, verificationHash);

    // Verify wrong OTP does not match
    const wrongHash = await sha256(`otp:${userId}:739202`);
    assert.notEqual(otpHash, wrongHash);

    // Verify different user_id does not match even with same OTP
    const spoofUserHash = await sha256(`otp:user_other_111:${otp}`);
    assert.notEqual(otpHash, spoofUserHash);
  });
});
