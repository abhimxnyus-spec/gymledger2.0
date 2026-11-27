/**
 * GymLedger Public API Authentication & Authorization Engine
 * 
 * Allows gym owners and developers to connect their own access turnstiles,
 * biometric hardware, custom mobile apps, CRMs, and accounting software.
 */

const API_KEY_PREFIX = "gym_live_";

/**
 * Generate a new cryptographically secure API key
 * Returns the plaintext key (to show once) and the SHA-256 hash (to store in DB)
 */
export async function generateApiKey() {
  const randomBytes = new Uint8Array(24);
  crypto.getRandomValues(randomBytes);
  const rawHex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, "0")).join("");
  
  // Format: gym_live_abc12345_6789...
  const keyPrefix = `${API_KEY_PREFIX}${rawHex.slice(0, 8)}`;
  const fullKey = `${keyPrefix}_${rawHex.slice(8)}`;
  
  const hash = await hashApiKey(fullKey);

  return {
    key: fullKey,
    keyPrefix,
    keyHash: hash
  };
}

/**
 * Hash an API key with SHA-256
 * @param {string} key 
 * @returns {Promise<string>}
 */
export async function hashApiKey(key) {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Authenticate an incoming Public API request
 * @param {Request} request 
 * @param {object} env - Cloudflare worker env with DB
 * @param {string} [requiredScope] - Required scope, e.g. "read:members"
 * @returns {Promise<{ authenticated: boolean, gymId?: string, keyId?: string, error?: string, status?: number }>}
 */
export async function authenticatePublicApi(request, env, requiredScope = null) {
  const authHeader = request.headers.get("Authorization") || "";
  const apiKeyHeader = request.headers.get("X-Gym-API-Key") || "";

  let token = "";
  if (authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (apiKeyHeader) {
    token = apiKeyHeader.trim();
  }

  if (!token || !token.startsWith(API_KEY_PREFIX)) {
    return {
      authenticated: false,
      error: "Missing or invalid Public API key. Provide 'Authorization: Bearer gym_live_...' or 'X-Gym-API-Key'.",
      status: 401
    };
  }

  if (!env || !env.DB) {
    return { authenticated: false, error: "Database unavailable", status: 500 };
  }

  const keyHash = await hashApiKey(token);

  try {
    const keyRecord = await env.DB.prepare(
      `SELECT id, gym_id, scopes, rate_limit_per_min, is_active, expires_at 
       FROM gym_api_keys 
       WHERE key_hash = ? AND is_active = 1 LIMIT 1`
    ).bind(keyHash).first();

    if (!keyRecord) {
      return { authenticated: false, error: "Invalid or revoked API key.", status: 401 };
    }

    if (keyRecord.expires_at && new Date(keyRecord.expires_at) < new Date()) {
      return { authenticated: false, error: "API key has expired.", status: 401 };
    }

    // Verify Scope
    if (requiredScope) {
      const scopes = (keyRecord.scopes || "").split(",").map(s => s.trim());
      const hasWildcard = scopes.includes("*");
      const hasDirectScope = scopes.includes(requiredScope);
      const hasWildcardCategory = scopes.includes(`${requiredScope.split(":")[0]}:*`);

      if (!hasWildcard && !hasDirectScope && !hasWildcardCategory) {
        return {
          authenticated: false,
          error: `Insufficient permissions. This endpoint requires scope '${requiredScope}'.`,
          status: 403
        };
      }
    }

    // Update last_used_at asynchronously
    env.DB.prepare(
      "UPDATE gym_api_keys SET last_used_at = datetime('now') WHERE id = ?"
    ).bind(keyRecord.id).run().catch(() => {});

    return {
      authenticated: true,
      gymId: keyRecord.gym_id,
      keyId: keyRecord.id,
      scopes: keyRecord.scopes
    };
  } catch (err) {
    console.error("[Public API Auth] Exception:", err);
    return { authenticated: false, error: "Authentication internal error.", status: 500 };
  }
}
