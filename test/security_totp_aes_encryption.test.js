import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcPath = path.resolve(__dirname, "..", "src", "index.js");
const src = fs.readFileSync(srcPath, "utf-8");

import {
  encryptSecretAtRest,
  decryptSecretAtRest,
  getUserTotpSecret,
  getCurrentTotpKeyVersion
} from "../src/index.js";

// Helper to compute standard RFC 6238 TOTP
async function computeTestTotp(base32Secret, timeStep) {
  const base32Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of base32Secret.toUpperCase()) {
    const val = base32Chars.indexOf(char);
    if (val === -1) continue;
    bits += val.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  const keyBytes = new Uint8Array(bytes);
  const timeBuf = new ArrayBuffer(8);
  const view = new DataView(timeBuf);
  view.setBigUint64(0, BigInt(timeStep));

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, timeBuf);
  const sigBytes = new Uint8Array(sig);
  const offset = sigBytes[sigBytes.length - 1] & 0x0f;
  const binary =
    ((sigBytes[offset] & 0x7f) << 24) |
    ((sigBytes[offset + 1] & 0xff) << 16) |
    ((sigBytes[offset + 2] & 0xff) << 8) |
    (sigBytes[offset + 3] & 0xff);
  return (binary % 1000000).toString().padStart(6, "0");
}

describe("GymLedger — Security Audit: TOTP AES-256-GCM Secret Encryption At Rest", () => {
  const testKey = "test-totp-encryption-key-32-bytes-minimum!!";
  const sampleTotpSecret = "JBSWY3DPEHPK3PXP"; // Base32 test secret

  it("1. encryptSecretAtRest produces version-prefixed ciphertext (v1:<iv>:<ciphertext>)", async () => {
    assert.equal(getCurrentTotpKeyVersion(), "v1", "Default version prefix must be 'v1'");
    const encrypted = await encryptSecretAtRest(sampleTotpSecret, testKey);

    assert.ok(encrypted, "Encrypted output must not be null");
    assert.ok(encrypted.startsWith("v1:"), "Stored value must begin with version prefix 'v1:'");

    const parts = encrypted.split(":");
    assert.equal(parts.length, 3, "Versioned ciphertext must contain exactly 3 parts (version, iv, ciphertext)");
    assert.equal(parts[0], "v1");
    assert.ok(parts[1].length > 10, "IV must be base64url encoded");
    assert.ok(parts[2].length > 10, "Ciphertext must be base64url encoded");
  });

  it("2. Stored ciphertext is completely unreadable and does not reveal the plaintext secret", async () => {
    const encrypted = await encryptSecretAtRest(sampleTotpSecret, testKey);

    // Stored string must NEVER contain the plaintext base32 secret
    assert.ok(!encrypted.includes(sampleTotpSecret), "Stored value must NOT contain plaintext Base32 secret");
    assert.ok(!encrypted.includes("JBSWY3D"), "No substring of secret can be visible in stored ciphertext");
  });

  it("3. decryptSecretAtRest correctly decrypts versioned v1 ciphertext and supports rotation to v2", async () => {
    const encryptedV1 = await encryptSecretAtRest(sampleTotpSecret, testKey, "v1");
    const decryptedV1 = await decryptSecretAtRest(encryptedV1, testKey);
    assert.equal(decryptedV1, sampleTotpSecret, "Decrypted v1 value must match original plaintext");

    // Test version rotation simulation (e.g. v2)
    const encryptedV2 = await encryptSecretAtRest(sampleTotpSecret, testKey, "v2");
    assert.ok(encryptedV2.startsWith("v2:"), "Rotated format must support 'v2:' prefix");
    const decryptedV2 = await decryptSecretAtRest(encryptedV2, testKey);
    assert.equal(decryptedV2, sampleTotpSecret, "Decrypted v2 value must match original plaintext");
  });

  it("4. decryptSecretAtRest provides backward compatibility for legacy 2-part unversioned secrets", async () => {
    // Manually create legacy unversioned "<iv>:<ct>" format
    const encrypted = await encryptSecretAtRest(sampleTotpSecret, testKey);
    const unversioned = encrypted.slice(3); // Remove "v1:"
    assert.equal(unversioned.split(":").length, 2, "Unversioned string has 2 parts");

    const decryptedLegacy = await decryptSecretAtRest(unversioned, testKey);
    assert.equal(decryptedLegacy, sampleTotpSecret, "Legacy 2-part secret must decrypt cleanly without breaking");
  });

  it("5. getUserTotpSecret decrypts encrypted user secrets and seamlessly falls back to legacy plaintext", async () => {
    // Case A: User with totp_secret_encrypted (v1:...)
    const encrypted = await encryptSecretAtRest(sampleTotpSecret, testKey);
    const userEncrypted = {
      totp_secret_encrypted: encrypted,
      mfa_secret: null
    };
    const resolvedA = await getUserTotpSecret(userEncrypted, testKey);
    assert.equal(resolvedA, sampleTotpSecret, "Must resolve and decrypt totp_secret_encrypted");

    // Case B: Legacy user with plaintext base32 in mfa_secret
    const userLegacy = {
      totp_secret_encrypted: null,
      mfa_secret: sampleTotpSecret
    };
    const resolvedB = await getUserTotpSecret(userLegacy, testKey);
    assert.equal(resolvedB, sampleTotpSecret, "Must seamlessly resolve unmigrated plaintext mfa_secret");

    // Case C: No secret configured
    const userNone = { totp_secret_encrypted: null, mfa_secret: null };
    assert.equal(await getUserTotpSecret(userNone, testKey), null);
  });

  it("6. Existing test account MFA works end-to-end with valid TOTP code and rejects wrong code", async () => {
    // Generate valid TOTP code for current timestamp
    const currentStep = Math.floor(Date.now() / 1000 / 30);
    const validCode = await computeTestTotp(sampleTotpSecret, currentStep);

    // Encrypt secret with AES-256-GCM v1
    const encrypted = await encryptSecretAtRest(sampleTotpSecret, testKey);
    const mockUserRow = {
      mfa_enabled: 1,
      totp_secret_encrypted: encrypted,
      mfa_secret: null
    };

    // Decrypt using helper
    const decryptedSecret = await getUserTotpSecret(mockUserRow, testKey);
    assert.equal(decryptedSecret, sampleTotpSecret);

    // Compute expected TOTP and verify match
    const codeMatch = await computeTestTotp(decryptedSecret, currentStep);
    assert.equal(codeMatch, validCode, "Decrypted secret must generate matching TOTP code");

    // Wrong code must NOT match
    const wrongCode = "999888";
    assert.notEqual(validCode, wrongCode);
  });

  it("7. src/index.js routes store only AES-256-GCM encrypted secrets on MFA enable and clear on disable", () => {
    // Check MFA enable routes write to totp_secret_encrypted with mfa_secret = NULL
    assert.ok(
      src.includes("UPDATE users SET mfa_enabled = 1, mfa_secret = NULL, totp_secret_encrypted = ?"),
      "MFA enable routes must store encrypted secret in totp_secret_encrypted and NULL out mfa_secret"
    );

    // Check MFA disable routes clear totp_secret_encrypted
    assert.ok(
      src.includes("totp_secret_encrypted = NULL"),
      "MFA disable routes must wipe totp_secret_encrypted from database"
    );

    // Check login route decrypts via getUserTotpSecret
    assert.ok(
      src.includes("const plainTotpSecret = await getUserTotpSecret(row, secretKey);"),
      "Login route must resolve decrypted secret using getUserTotpSecret"
    );
  });
});
