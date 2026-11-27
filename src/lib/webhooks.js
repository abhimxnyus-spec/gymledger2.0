/**
 * GymLedger Outbound Webhook Dispatcher & Verifier
 * 
 * Emits real-time events to external gym systems (turnstiles, WhatsApp bots, CRMs).
 * Supported events:
 * - member.created
 * - member.updated
 * - member.deleted
 * - attendance.recorded
 * - fee.received
 * - membership.expiring
 */

/**
 * Generate HMAC-SHA256 signature for webhook payload
 * @param {string} payload - JSON string payload
 * @param {string} secret - Gym webhook signing secret
 * @param {number} timestamp - Unix timestamp in seconds
 * @returns {Promise<string>}
 */
export async function signWebhookPayload(payload, secret, timestamp) {
  const encoder = new TextEncoder();
  const message = `${timestamp}.${payload}`;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  const signatureHex = Array.from(new Uint8Array(signatureBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

  return `t=${timestamp},v1=${signatureHex}`;
}

/**
 * Verify HMAC-SHA256 signature on an incoming webhook
 * @param {string} payload - Raw JSON string payload
 * @param {string} signatureHeader - Value of X-GymLedger-Signature header
 * @param {string} secret - Signing secret
 * @param {number} [toleranceSeconds=300] - Clock drift tolerance
 * @returns {Promise<boolean>}
 */
export async function verifyWebhookSignature(payload, signatureHeader, secret, toleranceSeconds = 300) {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(",");
  let timestampStr = null;
  let signatureV1 = null;

  for (const part of parts) {
    const [k, v] = part.trim().split("=");
    if (k === "t") timestampStr = v;
    if (k === "v1") signatureV1 = v;
  }

  if (!timestampStr || !signatureV1) return false;

  const timestamp = parseInt(timestampStr, 10);
  if (isNaN(timestamp)) return false;

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > toleranceSeconds) {
    // Expired or clock drift too high (replay attack prevention)
    return false;
  }

  const expectedSignature = await signWebhookPayload(payload, secret, timestamp);
  const expectedV1 = expectedSignature.split("v1=")[1];

  return timingSafeEqual(signatureV1, expectedV1);
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Dispatch a webhook event to all subscribed endpoints for a gym
 * @param {object} params
 * @param {object} params.env - Worker env containing DB
 * @param {string} params.gymId - Gym workspace ID
 * @param {string} params.eventType - e.g. "attendance.recorded"
 * @param {object} params.data - Event payload data
 */
export async function dispatchWebhookEvent({ env, gymId, eventType, data }) {
  if (!env || !env.DB || !gymId) return [];

  const endpoints = await env.DB.prepare(
    `SELECT id, url, secret_key, subscribed_events, failure_count 
     FROM gym_webhook_endpoints 
     WHERE gym_id = ? AND is_active = 1`
  ).bind(gymId).all().catch(() => ({ results: [] }));

  if (!endpoints?.results?.length) return [];

  const timestamp = Math.floor(Date.now() / 1000);
  const payloadObj = {
    id: `evt_${crypto.randomUUID()}`,
    event: eventType,
    created_at: new Date().toISOString(),
    gym_id: gymId,
    data
  };
  const payloadStr = JSON.stringify(payloadObj);

  const deliveries = [];

  for (const ep of endpoints.results) {
    const subs = (ep.subscribed_events || "").split(",").map(s => s.trim());
    const isSubscribed = subs.includes("*") || subs.includes(eventType) || subs.includes(`${eventType.split(".")[0]}.*`);
    if (!isSubscribed) continue;

    const signature = await signWebhookPayload(payloadStr, ep.secret_key, timestamp);

    // Perform HTTP delivery in the background
    const deliveryPromise = (async () => {
      let status = "delivered";
      let responseStatus = null;
      let responseBody = null;

      try {
        const res = await fetch(ep.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "GymLedger-Webhook/1.0",
            "X-GymLedger-Signature": signature,
            "X-GymLedger-Request-Timestamp": String(timestamp),
            "X-GymLedger-Event": eventType
          },
          body: payloadStr,
          signal: AbortSignal.timeout(6000)
        });

        responseStatus = res.status;
        responseBody = (await res.text()).slice(0, 1024);

        if (!res.ok) {
          status = "failed";
        }
      } catch (err) {
        status = "failed";
        responseBody = err?.message || String(err);
      }

      // Record delivery log in D1
      const deliveryId = `del_${crypto.randomUUID()}`;
      await env.DB.prepare(
        `INSERT INTO gym_webhook_deliveries 
         (id, endpoint_id, gym_id, event_type, payload_json, signature, response_status, response_body, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
      ).bind(
        deliveryId, ep.id, gymId, eventType, payloadStr, signature, responseStatus, responseBody, status
      ).run().catch(() => {});

      // Increment failure count if failed
      if (status === "failed") {
        await env.DB.prepare(
          "UPDATE gym_webhook_endpoints SET failure_count = failure_count + 1 WHERE id = ?"
        ).bind(ep.id).run().catch(() => {});
      } else {
        await env.DB.prepare(
          "UPDATE gym_webhook_endpoints SET failure_count = 0, last_triggered_at = datetime('now') WHERE id = ?"
        ).bind(ep.id).run().catch(() => {});
      }

      return { endpointId: ep.id, status, responseStatus };
    })();

    deliveries.push(deliveryPromise);
  }

  return Promise.allSettled(deliveries);
}
