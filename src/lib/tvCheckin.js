// -------------------------------------------------------------
// Pure JavaScript TV QR Self Check-In Module for GymLedger
// Cloudflare Workers compatible (Web Crypto, zero external dependencies)
// -------------------------------------------------------------

function htmlEscape(str) {
  return String(str ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function b64UrlEncode(buf) {
  const binary = String.fromCharCode(...new Uint8Array(buf));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecode(str) {
  let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// -------------------------------------------------------------
// Remembered Member Token Helpers (HMAC-SHA256 Signed)
// -------------------------------------------------------------
export async function createSignedRememberToken(memberId, gymId, fullName, memberCode, env) {
  const secret = env.JWT_SECRET || env.SESSION_SECRET || "gymledger-tv-remember-token-secret-key-32b";
  const expiresAt = Math.floor(Date.now() / 1000) + (90 * 86400); // 90 days validity
  const payload = JSON.stringify({ mId: memberId, gId: gymId, name: fullName, code: memberCode, exp: expiresAt });

  const enc = new TextEncoder();
  const b64Payload = b64UrlEncode(enc.encode(payload));

  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(b64Payload));
  const b64Sig = b64UrlEncode(sigBuf);

  return `${b64Payload}.${b64Sig}`;
}

export async function verifySignedRememberToken(tokenStr, env) {
  if (!tokenStr || typeof tokenStr !== "string" || !tokenStr.includes(".")) return null;
  const [b64Payload, b64Sig] = tokenStr.split(".");
  if (!b64Payload || !b64Sig) return null;

  const secret = env.JWT_SECRET || env.SESSION_SECRET || "gymledger-tv-remember-token-secret-key-32b";
  const enc = new TextEncoder();

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedSigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(b64Payload));
    const expectedSig = b64UrlEncode(expectedSigBuf);

    if (!constantTimeEqual(b64Sig, expectedSig)) return null;

    const payloadBytes = b64UrlDecode(b64Payload);
    const jsonStr = new TextDecoder().decode(payloadBytes);
    const payload = JSON.parse(jsonStr);

    if (!payload.mId || !payload.gId || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;

    return payload;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// In-Memory Brute Force Lockout Tracker (5 failed attempts -> 15 min lock)
// -------------------------------------------------------------
const failedAttemptsMap = new Map();

export function recordFailedCheckinAttempt(key) {
  const now = Date.now();
  const entry = failedAttemptsMap.get(key) || { count: 0, lockedUntil: 0 };
  if (entry.lockedUntil > now) return true;
  entry.count += 1;
  if (entry.count >= 5) {
    entry.lockedUntil = now + (15 * 60 * 1000); // 15 minutes lockout
    failedAttemptsMap.set(key, entry);
    return true;
  }
  failedAttemptsMap.set(key, entry);
  return false;
}

export function isCheckinLockedOut(key) {
  const now = Date.now();
  const entry = failedAttemptsMap.get(key);
  if (!entry) return false;
  if (entry.lockedUntil > now) return true;
  if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
    failedAttemptsMap.delete(key);
    return false;
  }
  return false;
}

export function resetFailedCheckinAttempts(key) {
  failedAttemptsMap.delete(key);
}

export function _resetTvLockouts() {
  failedAttemptsMap.clear();
}

// -------------------------------------------------------------
// TV Display HTML Page Generator (10-Foot UI for Android TV / Smart TV)
// -------------------------------------------------------------
export function renderTvDisplayHtml(gym, key, errorMsg = "") {
  if (errorMsg) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>TV Display · GymLedger</title>
  <style>
    body {
      margin: 0; background: #080b0a; color: #f3f6f4;
      font-family: system-ui, -apple-system, sans-serif;
      display: grid; min-height: 100vh; place-items: center; padding: 24px; box-sizing: border-box;
    }
    .card {
      max-width: 680px; width: 100%; background: #121815; border: 2px solid #28372f;
      border-radius: 24px; padding: 48px; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    }
    h1 { font-size: 38px; color: #f87171; margin: 0 0 16px; font-weight: 800; letter-spacing: -0.02em; }
    p { font-size: 22px; color: #a9b5ae; line-height: 1.5; margin: 0 0 24px; }
    .badge {
      display: inline-block; padding: 8px 18px; border-radius: 999px;
      font-size: 16px; font-weight: 700; background: #1c2621; color: #8dfa04; border: 1px solid #2f4438;
    }
  </style>
</head>
<body>
  <div class="card">
    <div style="font-size: 48px; margin-bottom: 12px;">📺⚠️</div>
    <h1>TV Display Inactive</h1>
    <p>${htmlEscape(errorMsg)}</p>
    <div class="badge">GymLedger TV Display Engine</div>
  </div>
</body>
</html>`;
  }

  const gymName = htmlEscape(gym.name || "GymLedger");
  const codePrefix = htmlEscape(gym.code_prefix || "GYM");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${gymName} · Live TV Check-In</title>
  <style>
    :root {
      --bg: #080b0a;
      --surface: #101614;
      --surface-2: #16201b;
      --border: #23352b;
      --border-bright: #395746;
      --accent: #8dfa04;
      --accent-glow: rgba(141, 250, 4, 0.25);
      --text: #f3f6f4;
      --muted: #9aa6a0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      background-image: radial-gradient(ellipse at 50% 10%, #112217 0%, var(--bg) 75%);
      color: var(--text);
      font-family: system-ui, -apple-system, sans-serif;
      min-height: 100vh;
      overflow-x: hidden;
      user-select: none;
    }

    /* TV 10-foot Layout */
    .tv-container {
      max-width: 1720px;
      margin: 0 auto;
      padding: 32px 40px;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      box-sizing: border-box;
      gap: 32px;
    }

    /* Header Bar */
    .tv-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 20px 32px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.4);
    }
    .tv-brand {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .tv-brand h1 {
      font-size: 38px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #fff;
    }
    .tv-prefix-badge {
      background: #17241d;
      color: var(--accent);
      border: 1.5px solid var(--border-bright);
      padding: 6px 16px;
      border-radius: 999px;
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .tv-meta {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .tv-clock {
      font-family: 'DM Mono', monospace, monospace;
      font-size: 32px;
      font-weight: 700;
      color: var(--accent);
      letter-spacing: 0.05em;
    }
    .tv-status {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 16px;
      font-weight: 700;
      color: var(--muted);
      background: #151e19;
      padding: 8px 18px;
      border-radius: 999px;
      border: 1px solid var(--border);
    }
    .tv-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 10px var(--accent);
      display: inline-block;
      transition: background 0.3s;
    }
    .tv-dot.offline { background: #ef4444; box-shadow: 0 0 10px #ef4444; }

    /* Main Grid */
    .tv-main {
      display: grid;
      grid-template-columns: 1fr 480px;
      gap: 32px;
      flex: 1;
    }
    @media (max-width: 1100px) {
      .tv-main { grid-template-columns: 1fr; }
    }

    /* Left QR Hero Stage */
    .qr-stage {
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: 28px;
      padding: 44px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      position: relative;
      box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    }
    .qr-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(141, 250, 4, 0.12);
      border: 1px solid rgba(141, 250, 4, 0.3);
      color: var(--accent);
      padding: 8px 20px;
      border-radius: 999px;
      font-size: 17px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      margin-bottom: 20px;
    }
    .qr-title {
      font-size: 44px;
      font-weight: 800;
      color: #fff;
      letter-spacing: -0.02em;
      margin-bottom: 12px;
    }
    .qr-subtitle {
      font-size: 22px;
      color: var(--muted);
      margin-bottom: 32px;
      max-width: 600px;
      line-height: 1.4;
    }
    .qr-wrapper {
      position: relative;
      background: #ffffff;
      padding: 20px;
      border-radius: 24px;
      box-shadow: 0 0 60px var(--accent-glow);
      display: inline-block;
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .qr-wrapper:hover {
      transform: scale(1.02);
    }
    .qr-img {
      width: 320px;
      height: 320px;
      display: block;
      border-radius: 12px;
      image-rendering: pixelated;
    }
    .qr-timer-wrap {
      margin-top: 36px;
      width: 100%;
      max-width: 460px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .qr-timer-bar {
      height: 8px;
      background: #1c2822;
      border-radius: 999px;
      overflow: hidden;
      border: 1px solid var(--border);
    }
    .qr-timer-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent), #4ade80);
      width: 100%;
      border-radius: 999px;
      transition: width 1s linear;
    }
    .qr-timer-text {
      font-size: 16px;
      color: var(--muted);
      font-weight: 600;
      display: flex;
      justify-content: space-between;
    }

    /* Right Check-ins Panel */
    .checkins-panel {
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: 28px;
      padding: 32px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 50px rgba(0,0,0,0.4);
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 20px;
    }
    .panel-title {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #fff;
    }
    .panel-count {
      background: #17241d;
      color: var(--accent);
      border: 1px solid var(--border-bright);
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 700;
    }
    .checkins-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
      overflow-y: auto;
    }
    .checkin-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px 20px;
      animation: fadeIn 0.4s ease-out;
    }
    .checkin-row-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .checkin-member-name {
      font-size: 18px;
      font-weight: 700;
      color: #fff;
    }
    .checkin-member-id {
      font-size: 13px;
      font-weight: 600;
      color: var(--accent);
      font-family: 'DM Mono', monospace;
    }
    .checkin-time-badge {
      font-size: 13px;
      font-weight: 700;
      color: #4ade80;
      background: rgba(74, 222, 128, 0.12);
      border: 1px solid rgba(74, 222, 128, 0.3);
      padding: 6px 12px;
      border-radius: 8px;
    }
    .empty-checkins {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex: 1;
      color: var(--muted);
      font-size: 18px;
      text-align: center;
      gap: 12px;
      padding: 40px 20px;
    }

    /* Celebration Modal Overlay */
    .celeb-overlay {
      position: fixed;
      inset: 0;
      background: rgba(8, 11, 10, 0.92);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.35s ease-out;
    }
    .celeb-overlay.active {
      opacity: 1;
      pointer-events: auto;
    }
    .celeb-card {
      background: #121c17;
      border: 2px solid var(--accent);
      box-shadow: 0 0 100px rgba(141, 250, 4, 0.4);
      border-radius: 36px;
      padding: 60px 80px;
      text-align: center;
      max-width: 820px;
      width: 90%;
      transform: scale(0.92);
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .celeb-overlay.active .celeb-card {
      transform: scale(1);
    }
    .celeb-icon {
      font-size: 72px;
      margin-bottom: 20px;
      animation: bounce 1s infinite alternate;
    }
    .celeb-tag {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 12px;
    }
    .celeb-name {
      font-size: 54px;
      font-weight: 900;
      color: #fff;
      letter-spacing: -0.02em;
      margin-bottom: 18px;
    }
    .celeb-details {
      font-size: 22px;
      color: var(--muted);
      line-height: 1.5;
      margin-bottom: 28px;
    }
    .celeb-footer {
      font-size: 20px;
      font-weight: 700;
      color: var(--accent);
      background: rgba(141, 250, 4, 0.1);
      border: 1.5px solid rgba(141, 250, 4, 0.25);
      border-radius: 999px;
      padding: 12px 32px;
      display: inline-block;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes bounce {
      from { transform: translateY(0); }
      to { transform: translateY(-10px); }
    }
  </style>
</head>
<body>
  <div class="tv-container">
    <!-- Header -->
    <header class="tv-header">
      <div class="tv-brand">
        <picture class="brand-picture">
          <source srcset="/logo.webp" type="image/webp">
          <img src="/logo.png" alt="GymLedger" style="height:48px;width:auto;object-fit:contain;border-radius:10px;background:#0d1410;padding:4px;border:1px solid #23352b;" />
        </picture>
        <h1>${gymName}</h1>
        <span class="tv-prefix-badge">${codePrefix}</span>
      </div>
      <div class="tv-meta">
        <div class="tv-clock" id="tv-clock">--:--:--</div>
        <div class="tv-status">
          <span class="tv-dot" id="tv-dot"></span>
          <span id="tv-status-text">Live Display</span>
        </div>
      </div>
    </header>

    <!-- Main -->
    <main class="tv-main">
      <!-- QR Stage -->
      <section class="qr-stage">
        <div class="qr-badge">⚡ QR Self Check-In</div>
        <h2 class="qr-title">Scan to Check In</h2>
        <p class="qr-subtitle">Scan this QR code with your mobile camera to mark your attendance instantly.</p>
        
        <div class="qr-wrapper">
          <img id="tv-qr-image" class="qr-img" alt="Scan to check in" src="" />
        </div>

        <div class="qr-timer-wrap">
          <div class="qr-timer-bar">
            <div id="tv-timer-fill" class="qr-timer-fill"></div>
          </div>
          <div class="qr-timer-text">
            <span>Dynamic QR Code</span>
            <span id="tv-timer-sec">Refreshes in --s</span>
          </div>
        </div>
      </section>

      <!-- Checkins Panel -->
      <aside class="checkins-panel">
        <div class="panel-head">
          <span class="panel-title">Today's Check-Ins</span>
          <span class="panel-count" id="recent-count">0</span>
        </div>
        <div class="checkins-list" id="recent-list">
          <div class="empty-checkins">
            <div style="font-size:36px;">🏋️</div>
            <div>No check-ins yet today. Be the first!</div>
          </div>
        </div>
      </aside>
    </main>
  </div>

  <!-- Celebration Modal -->
  <div class="celeb-overlay" id="tv-celebration">
    <div class="celeb-card">
      <div class="celeb-icon">✅</div>
      <div class="celeb-tag">ATTENDANCE RECORDED</div>
      <div class="celeb-name" id="celeb-name">Member Name</div>
      <div class="celeb-details" id="celeb-details">Member ID: #0000 · Valid till: --</div>
      <div class="celeb-footer">HAVE A GREAT WORKOUT! 💪</div>
    </div>
  </div>

  <script>
    (function() {
      const KEY = ${JSON.stringify(key)};
      let currentToken = null;
      let expirySeconds = 60;
      let remainingSeconds = 60;
      let timerInterval = null;
      let isCelebrating = false;

      // Update Live Clock (IST)
      function updateClock() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
        const clockEl = document.getElementById('tv-clock');
        if (clockEl) clockEl.textContent = timeStr;
      }
      setInterval(updateClock, 1000);
      updateClock();

      // Sound feedback (synthesizer via Web Audio API)
      function playCheckinChime() {
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (!AudioContext) return;
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.4);
        } catch (_) {}
      }

      function updateStatus(online) {
        const dot = document.getElementById('tv-dot');
        const txt = document.getElementById('tv-status-text');
        if (dot) dot.className = 'tv-dot' + (online ? '' : ' offline');
        if (txt) txt.textContent = online ? 'Live Display' : 'Reconnecting...';
      }

      function renderRecentList(recent) {
        const listEl = document.getElementById('recent-list');
        const countEl = document.getElementById('recent-count');
        if (countEl) countEl.textContent = recent.length;
        if (!listEl) return;

        if (!recent || recent.length === 0) {
          listEl.innerHTML = '<div class="empty-checkins"><div style="font-size:36px;">🏋️</div><div>No check-ins yet today. Be the first!</div></div>';
          return;
        }

        listEl.innerHTML = recent.map(r => {
          let timeDisplay = '';
          if (r.created_at) {
            try {
              timeDisplay = new Date(r.created_at).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
            } catch (_) { timeDisplay = r.attended_on; }
          }
          const code = r.member_number || r.member_code || '';
          return '<div class="checkin-row">' +
            '<div class="checkin-row-info">' +
              '<span class="checkin-member-name">' + (r.full_name || 'Member') + '</span>' +
              (code ? '<span class="checkin-member-id">#' + code + '</span>' : '') +
            '</div>' +
            '<span class="checkin-time-badge">' + (timeDisplay || 'Checked in ✓') + '</span>' +
          '</div>';
        }).join('');
      }

      function triggerCelebration(member) {
        isCelebrating = true;
        playCheckinChime();
        const overlay = document.getElementById('tv-celebration');
        const nameEl = document.getElementById('celeb-name');
        const detailsEl = document.getElementById('celeb-details');

        const memberName = member.fullName || 'Member';
        if (nameEl) nameEl.textContent = memberName + ' checked in';
        if (detailsEl) {
          const parts = [];
          if (member.memberCode) parts.push('Gym ID: #' + member.memberCode);
          if (member.planName) parts.push(member.planName);
          if (member.endDate) parts.push('Valid till: ' + member.endDate);
          detailsEl.textContent = parts.join(' · ') || 'Attendance Confirmed';
        }
        if (overlay) overlay.classList.add('active');

        setTimeout(function() {
          if (overlay) overlay.classList.remove('active');
          isCelebrating = false;
          fetchNextToken();
        }, 3500);
      }

      async function fetchNextToken() {
        if (isCelebrating) return;
        try {
          const res = await fetch('/api/tv/next-token?key=' + encodeURIComponent(KEY));
          if (!res.ok) {
            updateStatus(false);
            setTimeout(fetchNextToken, 3000);
            return;
          }
          const data = await res.json();
          if (data.ok) {
            updateStatus(true);
            currentToken = data.token;
            expirySeconds = data.expirySeconds || 60;
            remainingSeconds = expirySeconds;

            const qrImg = document.getElementById('tv-qr-image');
            if (qrImg) qrImg.src = data.qrBase64;

            startTimer();
          }
        } catch (e) {
          updateStatus(false);
          setTimeout(fetchNextToken, 3000);
        }
      }

      function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        const fillEl = document.getElementById('tv-timer-fill');
        const secEl = document.getElementById('tv-timer-sec');

        function tick() {
          if (isCelebrating) return;
          remainingSeconds--;
          if (remainingSeconds <= 0) {
            clearInterval(timerInterval);
            fetchNextToken();
            return;
          }
          const pct = Math.max(0, (remainingSeconds / expirySeconds) * 100);
          if (fillEl) fillEl.style.width = pct + '%';
          if (secEl) secEl.textContent = 'Refreshes in ' + remainingSeconds + 's';
        }

        tick();
        timerInterval = setInterval(tick, 1000);
      }

      // Polling Loop (Every 1300ms)
      async function pollStatus() {
        if (!isCelebrating && currentToken) {
          try {
            const res = await fetch('/api/tv/poll?key=' + encodeURIComponent(KEY) + '&t=' + encodeURIComponent(currentToken));
            if (res.ok) {
              updateStatus(true);
              const data = await res.json();
              if (data.recentCheckins) renderRecentList(data.recentCheckins);
              if (data.used && data.checkedInMember) {
                triggerCelebration(data.checkedInMember);
              }
            } else {
              updateStatus(false);
            }
          } catch (e) {
            updateStatus(false);
          }
        }
        setTimeout(pollStatus, 2000);
      }

      // Initial kickoff
      fetchNextToken();
      pollStatus();
    })();
  </script>
</body>
</html>`;
}

// -------------------------------------------------------------
// Phone Self Check-In HTML Page Generator (Mobile-First View)
// -------------------------------------------------------------
export function renderPhoneCheckinHtml(gym, tokenRow, token, errorMsg = "") {
  const gymName = htmlEscape(gym?.name || "GymLedger");
  const codePrefix = htmlEscape(gym?.code_prefix || "GYM");
  const verifyMethod = gym?.tv_verify_method || "gym_id_and_phone4";
  const rememberEnabled = Number(gym?.tv_remember_member) === 1;

  if (errorMsg) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Self Check-In · ${gymName}</title>
  <style>
    :root {
      --bg: #080b0a; --surface: #121815; --border: #23352b;
      --text: #f3f6f4; --muted: #9aa6a0; --accent: #8dfa04;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg); color: var(--text);
      font-family: system-ui, -apple-system, sans-serif;
      min-height: 100vh; display: flex; flex-direction: column;
      align-items: center; justify-content: center; padding: 20px;
    }
    .card {
      width: 100%; max-width: 440px; background: var(--surface);
      border: 1px solid var(--border); border-radius: 24px; padding: 32px 24px;
      text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.5);
    }
    .icon { font-size: 48px; margin-bottom: 16px; }
    h1 { font-size: 24px; font-weight: 800; color: #f87171; margin-bottom: 12px; }
    p { font-size: 15px; color: var(--muted); line-height: 1.5; margin-bottom: 24px; }
    .hint-box {
      background: #17221c; border: 1px solid #2f4438; border-radius: 12px;
      padding: 16px; font-size: 14px; color: var(--accent); font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">⚠️</div>
    <h1>QR Code Expired or Invalid</h1>
    <p>${htmlEscape(errorMsg)}</p>
    <div class="hint-box">
      📺 Please look at the TV screen and scan the fresh QR code currently displayed.
    </div>
  </div>
</body>
</html>`;
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Self Check-In · ${gymName}</title>
  <style>
    :root {
      --bg: #080b0a;
      --surface: #121815;
      --surface-2: #18221d;
      --border: #23352b;
      --border-bright: #395746;
      --accent: #8dfa04;
      --text: #f3f6f4;
      --muted: #9aa6a0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      background-image: radial-gradient(ellipse at 50% 10%, #112217 0%, var(--bg) 80%);
      color: var(--text);
      font-family: system-ui, -apple-system, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 16px;
    }
    .checkin-card {
      width: 100%;
      max-width: 440px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 32px 24px;
      box-shadow: 0 15px 45px rgba(0,0,0,0.5);
    }
    .brand-bar {
      text-align: center;
      margin-bottom: 24px;
    }
    .gym-title {
      font-size: 26px;
      font-weight: 800;
      color: #fff;
      letter-spacing: -0.02em;
      margin-bottom: 6px;
    }
    .checkin-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #17241d;
      color: var(--accent);
      border: 1px solid var(--border-bright);
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .field {
      margin-bottom: 18px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
    }
    .field label {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .input {
      width: 100%;
      background: var(--surface-2);
      border: 1.5px solid var(--border);
      color: #fff;
      border-radius: 12px;
      padding: 14px 16px;
      font-size: 16px;
      font-weight: 600;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 10px rgba(141, 250, 4, 0.25);
    }
    .remember-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 24px;
      cursor: pointer;
      user-select: none;
    }
    .remember-wrap input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: var(--accent);
      cursor: pointer;
    }
    .remember-label {
      font-size: 13px;
      color: var(--text);
      font-weight: 500;
    }
    .btn-submit {
      width: 100%;
      background: var(--accent);
      color: #080b0a;
      border: none;
      border-radius: 14px;
      padding: 16px;
      font-size: 16px;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 5px 20px rgba(141, 250, 4, 0.3);
      transition: transform 0.15s, opacity 0.2s;
    }
    .btn-submit:active { transform: scale(0.98); }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

    /* 1-Tap Quick Checkin Box */
    .tap-box {
      background: var(--surface-2);
      border: 1px solid var(--border-bright);
      border-radius: 18px;
      padding: 24px;
      text-align: center;
      margin-bottom: 20px;
    }
    .tap-welcome { font-size: 14px; color: var(--muted); text-transform: uppercase; font-weight: 700; margin-bottom: 6px; }
    .tap-name { font-size: 26px; font-weight: 800; color: #fff; margin-bottom: 4px; }
    .tap-id { font-size: 14px; color: var(--accent); font-family: monospace; font-weight: 700; margin-bottom: 18px; }
    .btn-quick {
      width: 100%;
      background: var(--accent);
      color: #080b0a;
      border: none;
      border-radius: 12px;
      padding: 14px;
      font-size: 16px;
      font-weight: 800;
      cursor: pointer;
    }
    .switch-link {
      display: inline-block;
      margin-top: 14px;
      font-size: 13px;
      color: var(--muted);
      text-decoration: underline;
      cursor: pointer;
    }

    /* Feedback Alerts */
    .alert {
      padding: 14px 16px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 18px;
      display: none;
      line-height: 1.4;
      text-align: left;
    }
    .alert-error {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #fca5a5;
    }
    .alert-success {
      background: rgba(74, 222, 128, 0.12);
      border: 1px solid rgba(74, 222, 128, 0.3);
      color: #86efac;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="checkin-card">
    <div class="brand-bar">
      <h1 class="gym-title">${gymName}</h1>
      <span class="checkin-tag">📱 Quick Self Check-In</span>
    </div>

    <div id="checkin-error" class="alert alert-error"></div>
    <div id="checkin-success" class="alert alert-success"></div>

    <!-- 1-Tap Check-In View (Shown if remembered member found) -->
    <div id="tap-view" style="display:none;">
      <div class="tap-box">
        <div class="tap-welcome">Welcome back</div>
        <div class="tap-name" id="tap-member-name">--</div>
        <div class="tap-id" id="tap-member-id">#--</div>
        <button type="button" class="btn-quick" id="btn-quick-checkin">⚡ Check In Now</button>
      </div>
      <div style="text-align:center;">
        <span class="switch-link" id="btn-switch-member">Not you? Check in with another ID</span>
      </div>
    </div>

    <!-- Full Form View (Single Gym ID Input & Check In Button) -->
    <form id="checkin-form">
      <div class="field">
        <label for="input-code">Gym ID</label>
        <input
          type="text"
          id="input-code"
          name="memberCode"
          class="input"
          placeholder="e.g. 0001 or ${codePrefix}-0001"
          required
          autocomplete="off"
          autofocus
          autocapitalize="characters"
        >
      </div>

      <button type="submit" class="btn-submit" id="btn-submit-checkin">
        <span>Check in</span>
        <span>➔</span>
      </button>
    </form>
  </div>

  <script>
    (function() {
      const TOKEN = ${JSON.stringify(token)};
      const form = document.getElementById('checkin-form');
      const tapView = document.getElementById('tap-view');
      const btnQuick = document.getElementById('btn-quick-checkin');
      const btnSwitch = document.getElementById('btn-switch-member');
      const errorBox = document.getElementById('checkin-error');
      const successBox = document.getElementById('checkin-success');
      const submitBtn = document.getElementById('btn-submit-checkin');

      function showError(msg) {
        if (errorBox) {
          errorBox.textContent = msg;
          errorBox.style.display = 'block';
        }
        if (successBox) successBox.style.display = 'none';
      }

      function showSuccess(msg) {
        if (successBox) {
          successBox.innerHTML = msg;
          successBox.style.display = 'block';
        }
        if (errorBox) errorBox.style.display = 'none';
        if (form) form.style.display = 'none';
        if (tapView) tapView.style.display = 'none';
      }

      // Check for remembered member
      let rememberedToken = null;
      try {
        rememberedToken = localStorage.getItem('gl_tv_remember');
      } catch (_) {}

      if (rememberedToken) {
        fetch('/api/self-checkin/verify-remembered', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ rememberToken: rememberedToken })
        }).then(r => r.json()).then(data => {
          if (data && data.ok && data.member) {
            document.getElementById('tap-member-name').textContent = data.member.fullName || 'Member';
            document.getElementById('tap-member-id').textContent = '#' + (data.member.memberCode || '');
            if (tapView) tapView.style.display = 'block';
            if (form) form.style.display = 'none';
          }
        }).catch(() => {});
      }

      if (btnSwitch) {
        btnSwitch.addEventListener('click', function() {
          if (tapView) tapView.style.display = 'none';
          if (form) form.style.display = 'block';
        });
      }

      async function doCheckin(payload) {
        if (errorBox) errorBox.style.display = 'none';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Checking in...'; }
        if (btnQuick) { btnQuick.disabled = true; btnQuick.textContent = 'Checking in...'; }

        payload.token = TOKEN;

        try {
          const res = await fetch('/api/self-checkin', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            if (data.rememberToken) {
              try { localStorage.setItem('gl_tv_remember', data.rememberToken); } catch (_) {}
            }
            const member = data.member || {};
            const memberName = data.memberName || member.fullName || 'Member';
            const successHtml = '<div style="font-size:42px;margin-bottom:8px;">✅</div>' +
              '<h2 style="font-size:22px;color:#8dfa04;margin-bottom:8px;font-weight:800;">Checked in, welcome ' + memberName + '</h2>' +
              '<p style="font-size:16px;color:#fff;margin-bottom:12px;">Your attendance has been recorded for today.</p>' +
              '<div style="background:#17221c;border:1px solid #2f4438;border-radius:12px;padding:12px;font-size:13px;color:#9aa6a0;margin-top:10px;">' +
                '📺 Please look up at the TV screen! Have a great workout! 💪' +
              '</div>';
            showSuccess(successHtml);
          } else {
            showError(data.error || 'Failed to check in. Please check your details.');
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Check in ➔'; }
            if (btnQuick) { btnQuick.disabled = false; btnQuick.textContent = '⚡ Check In Now'; }
          }
        } catch (err) {
          showError('Network error. Please check your connection and try again.');
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Check in ➔'; }
          if (btnQuick) { btnQuick.disabled = false; btnQuick.textContent = '⚡ Check In Now'; }
        }
      }

      if (form) {
        form.addEventListener('submit', function(e) {
          e.preventDefault();
          const memberCode = form.elements.memberCode ? form.elements.memberCode.value.trim() : '';
          const phoneLast4 = form.elements.phoneLast4 ? form.elements.phoneLast4.value.trim() : '';
          const phone = form.elements.phone ? form.elements.phone.value.trim() : '';
          const rememberMe = form.elements.rememberMe ? Boolean(form.elements.rememberMe.checked) : false;

          doCheckin({ memberCode, phoneLast4, phone, rememberMe });
        });
      }

      if (btnQuick) {
        btnQuick.addEventListener('click', function() {
          doCheckin({ rememberToken: rememberedToken });
        });
      }
    })();
  </script>
</body>
</html>`;
}
