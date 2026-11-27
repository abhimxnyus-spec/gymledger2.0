"use client";

import React, { useState, useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";

interface MemberResult {
  n: string;
  p: string;
  c: "ok" | "warn" | "bad";
  b: string;
  i: string;
  x?: string;
}

const MEMBERS: MemberResult[] = [
  { n: "Karan Sharma", p: "Quarterly · 32 days left", c: "ok", b: "✓ Check-in confirmed", i: "KS" },
  { n: "Priya Singh", p: "Monthly · expires in 3 days", c: "warn", b: "! Renew soon", i: "PS" },
  { n: "Rahul Verma", p: "Membership expired on 20 Nov", c: "bad", b: "✕ Not checked in", i: "RV", x: "Please renew at the front desk" },
  { n: "Anjali Gupta", p: "Annual · 214 days left", c: "ok", b: "✓ Check-in confirmed", i: "AG" }
];

const PERIOD = 30;

export default function KioskSection() {
  const [timeStr, setTimeStr] = useState<string>("--:--");
  const [qrToken, setQrToken] = useState<string>("init");
  const [countdown, setCountdown] = useState<number>(PERIOD);
  const [phoneScanState, setPhoneScanState] = useState<number>(1); // 1: scan, 2: pin, 3: done
  const [phoneScanning, setPhoneScanning] = useState<boolean>(false);
  const [isShowingResult, setIsShowingResult] = useState<boolean>(false);
  const [currentMember, setCurrentMember] = useState<MemberResult>(MEMBERS[0]);
  const [memberCount, setMemberCount] = useState<number>(48);
  const [recentCheckins, setRecentCheckins] = useState<string[]>([
    "Rahul V. · 2 min ago",
    "Priya S. · 6 min ago"
  ]);

  const memberIdxRef = useRef<number>(0);

  // 1. Clock & QR Countdown Timer (30s)
  useEffect(() => {
    function generateNewToken() {
      return Math.random().toString(36).slice(2, 10);
    }
    setQrToken(generateNewToken());

    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        })
      );

      setCountdown((prev) => {
        if (prev <= 1) {
          setQrToken(generateNewToken());
          return PERIOD;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 2. Interactive Loop: idle -> scan -> pin -> result (green / amber / red)
  useEffect(() => {
    let isCancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timeoutId = setTimeout(() => {
          if (!isCancelled) resolve();
        }, ms);
      });

    async function runLoop() {
      while (!isCancelled) {
        // Step 1: Idle waiting for scan
        setPhoneScanState(1);
        setPhoneScanning(false);
        setIsShowingResult(false);
        await wait(5500);
        if (isCancelled) break;

        // Step 2: Phone aims at screen
        setPhoneScanning(true);
        await wait(900);
        if (isCancelled) break;

        // Step 3: PIN verification step
        setPhoneScanState(2);
        await wait(1400);
        if (isCancelled) break;

        // Step 4: Show result on TV screen and phone
        const member = MEMBERS[memberIdxRef.current % MEMBERS.length];
        memberIdxRef.current += 1;
        setCurrentMember(member);
        setPhoneScanState(3);
        setIsShowingResult(true);

        if (member.c !== "bad") {
          setMemberCount((c) => c + 1);
          const parts = member.n.split(" ");
          const shortName = `${parts[0]} ${parts[1] ? parts[1][0] + "." : ""} · just now`;
          setRecentCheckins((prev) => [shortName, ...prev.slice(0, 1)]);
        }

        // Display check-in result for 4 seconds
        await wait(4000);
        if (isCancelled) break;

        // Reset back to idle QR screen
        setIsShowingResult(false);
        setPhoneScanning(false);
      }
    }

    runLoop();

    return () => {
      isCancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const strokeDashoffset = 308 * (1 - countdown / PERIOD);
  const demoUrl = `https://gymledger.online/c/iron-pulse?t=${qrToken}`;

  return (
    <section className="kiosk-section" id="tv-checkin" aria-label="Android TV Self Check-In Kiosk">
      <style>{`
        .kiosk-section {
          --font: inherit;
          color-scheme: dark;
          --bg: #070b07;
          --card: #0e150e;
          --line: #1d2b1d;
          --tx: #eef5ee;
          --mu: #8fa38f;
          --g: #7dff1a;
          --am: #ffb020;
          --rd: #ff4d4d;
          box-sizing: border-box;
          max-width: 1180px;
          margin: 0 auto;
          padding: 56px 20px;
          font-family: var(--font);
          color: var(--tx);
        }
        .kiosk-section *, .kiosk-section *::before, .kiosk-section *::after {
          box-sizing: border-box;
        }
        .kiosk-section h2 {
          font-size: clamp(26px, 4vw, 38px);
          margin: 0 0 10px;
          text-align: center;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .kiosk-section .sub {
          color: var(--mu);
          text-align: center;
          max-width: 620px;
          margin: 0 auto 40px;
          line-height: 1.5;
          font-size: 16px;
        }
        .kiosk-grid {
          display: grid;
          grid-template-columns: 1.25fr 1fr;
          gap: 28px;
          align-items: center;
        }
        @media (max-width: 900px) {
          .kiosk-grid {
            grid-template-columns: 1fr;
          }
        }
        .kiosk-stage {
          position: relative;
          padding-bottom: 70px;
        }
        .kiosk-tv {
          background: #030503;
          border: 10px solid #1a1f1a;
          border-radius: 14px;
          aspect-ratio: 16/9;
          position: relative;
          overflow: hidden;
          box-shadow: 0 30px 80px -30px rgba(125, 255, 26, 0.25);
        }
        .kiosk-tv::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, rgba(255, 255, 255, 0.06), transparent 35%);
          pointer-events: none;
        }
        .kiosk-stand {
          width: 22%;
          height: 14px;
          background: #1a1f1a;
          margin: 0 auto;
          border-radius: 0 0 8px 8px;
        }
        .kiosk-top {
          display: flex;
          justify-content: space-between;
          padding: 12px 18px;
          border-bottom: 1px solid var(--line);
          font-weight: 800;
          font-size: clamp(11px, 1.6vw, 15px);
        }
        .kiosk-top b {
          color: var(--g);
        }
        .kiosk-top span {
          font-variant-numeric: tabular-nums;
          color: var(--mu);
          font-weight: 600;
        }
        .kiosk-live {
          color: var(--g);
        }
        .kiosk-body {
          position: absolute;
          inset: 44px 0 38px;
          display: grid;
          place-items: center;
        }
        .kiosk-pane {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          transition: opacity 0.4s ease;
        }
        .kiosk-hide {
          opacity: 0;
          pointer-events: none;
        }
        .kiosk-qrbox {
          display: flex;
          align-items: center;
          gap: clamp(12px, 3vw, 32px);
        }
        .kiosk-qr {
          position: relative;
          width: clamp(96px, 17vw, 176px);
          aspect-ratio: 1;
          background: #fff;
          border-radius: 10px;
          padding: 8px;
          display: grid;
          place-items: center;
        }
        .kiosk-ring {
          position: absolute;
          inset: -9px;
          width: calc(100% + 18px);
          height: calc(100% + 18px);
          transform: rotate(-90deg);
        }
        .kiosk-ring circle {
          fill: none;
          stroke-width: 3;
        }
        .kiosk-qtxt {
          font-size: clamp(11px, 1.7vw, 16px);
          line-height: 1.5;
        }
        .kiosk-qtxt strong {
          display: block;
          font-size: clamp(14px, 2.4vw, 24px);
          margin-bottom: 4px;
        }
        .kiosk-qtxt em {
          font-style: normal;
          color: var(--g);
          font-variant-numeric: tabular-nums;
        }
        .kiosk-res {
          text-align: center;
          padding: 0 16px;
        }
        .kiosk-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 99px;
          font-size: clamp(10px, 1.4vw, 13px);
          font-weight: 700;
          border: 1px solid currentColor;
          margin-bottom: 10px;
        }
        .kiosk-av {
          width: clamp(40px, 7vw, 68px);
          aspect-ratio: 1;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-weight: 800;
          font-size: clamp(14px, 2.6vw, 26px);
          margin: 0 auto 8px;
          background: currentColor;
        }
        .kiosk-av i {
          font-style: normal;
          color: #030503;
        }
        .kiosk-res h3 {
          margin: 0;
          font-size: clamp(16px, 3vw, 30px);
        }
        .kiosk-res p {
          margin: 6px 0 0;
          color: var(--mu);
          font-size: clamp(11px, 1.6vw, 15px);
        }
        .kiosk-ok { color: var(--g); }
        .kiosk-warn { color: var(--am); }
        .kiosk-bad { color: var(--rd); }
        .kiosk-foot {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 38px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 18px;
          border-top: 1px solid var(--line);
          font-size: clamp(9px, 1.3vw, 13px);
          color: var(--mu);
        }
        .kiosk-foot b {
          color: var(--tx);
          font-variant-numeric: tabular-nums;
        }
        .kiosk-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--g);
          margin-right: 6px;
          animation: kiosk-pulse 1.6s infinite;
        }
        @keyframes kiosk-pulse {
          50% { opacity: 0.3; }
        }
        .kiosk-phone {
          position: absolute;
          right: -6px;
          bottom: 0;
          width: clamp(118px, 20%, 150px);
          aspect-ratio: 9/17;
          background: #0b0f0b;
          border: 5px solid #262d26;
          border-radius: 22px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
          overflow: hidden;
          transition: transform 0.5s ease;
        }
        .kiosk-phone.scan {
          transform: translateY(-14px) rotate(-3deg);
        }
        .kiosk-cam {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          font-size: 11px;
          text-align: center;
          padding: 10px;
          color: var(--mu);
          transition: opacity 0.3s;
        }
        .kiosk-cam .vf {
          width: 64px;
          height: 64px;
          border: 2px solid var(--g);
          border-radius: 10px;
          margin: 0 auto 8px;
          position: relative;
          overflow: hidden;
        }
        .kiosk-cam .vf::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--g);
          box-shadow: 0 0 8px var(--g);
          animation: kiosk-scan 1.2s linear infinite;
        }
        @keyframes kiosk-scan {
          from { top: 0; }
          to { top: 100%; }
        }
        .kiosk-pin {
          position: absolute;
          inset: 0;
          padding: 12px;
          font-size: 11px;
          text-align: center;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 8px;
          transition: opacity 0.3s;
        }
        .kiosk-pin .cells {
          display: flex;
          gap: 4px;
          justify-content: center;
        }
        .kiosk-pin .cells span {
          width: 20px;
          height: 26px;
          border: 1px solid var(--line);
          border-radius: 5px;
          display: grid;
          place-items: center;
          font-weight: 700;
          color: var(--g);
        }
        .kiosk-btn {
          background: var(--g);
          color: #031003;
          border-radius: 8px;
          padding: 6px;
          font-weight: 800;
          font-size: 11px;
        }
        .kiosk-done {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          text-align: center;
          font-size: 12px;
          font-weight: 800;
          color: var(--g);
          transition: opacity 0.3s;
        }
        .kiosk-cards {
          display: grid;
          gap: 12px;
        }
        .kiosk-card {
          background: var(--card);
          border: 1px solid var(--line);
          border-radius: 14px;
          padding: 16px 18px;
        }
        .kiosk-card h4 {
          margin: 0 0 4px;
          font-size: 16px;
          font-weight: 700;
          color: var(--tx);
        }
        .kiosk-card p {
          margin: 0;
          color: var(--mu);
          font-size: 14px;
          line-height: 1.5;
        }
        @media (prefers-reduced-motion: reduce) {
          .kiosk-section *,
          .kiosk-section *::before,
          .kiosk-section *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <h2>No front-desk PC? Use any smart TV.</h2>
      <p className="sub">
        Open your gym&apos;s private TV link on any Android TV or smart display. Members scan the screen with their phone and check themselves in.
      </p>

      <div className="kiosk-grid">
        {/* Stage: Interactive TV & Phone Simulation */}
        <div className="kiosk-stage">
          <div className="kiosk-tv">
            {/* TV Top Header */}
            <div className="kiosk-top">
              <b>IRON PULSE GYM · JAMMU</b>
              <span>
                <span className="kiosk-live">● LIVE</span> &nbsp;<span>{timeStr}</span>
              </span>
            </div>

            {/* TV Screen Body */}
            <div className="kiosk-body">
              {/* Idle Pane: QR Code with Countdown Ring */}
              <div className={`kiosk-pane ${isShowingResult ? "kiosk-hide" : ""}`}>
                <div className="kiosk-qrbox">
                  <div className="kiosk-qr">
                    <QRCodeSVG
                      value={demoUrl}
                      size={140}
                      level="M"
                      style={{ width: "100%", height: "100%", display: "block" }}
                    />
                    <svg className="kiosk-ring" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <circle cx="50" cy="50" r="49" stroke="#1d2b1d" vectorEffect="non-scaling-stroke" />
                      <circle
                        cx="50"
                        cy="50"
                        r="49"
                        stroke="#7dff1a"
                        strokeDasharray="308"
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        style={{ transition: "stroke-dashoffset 1s linear" }}
                      />
                    </svg>
                  </div>
                  <div className="kiosk-qtxt">
                    <strong>Scan to check in</strong>
                    Open your phone camera
                    <br />
                    New code in <em>{countdown}s</em>
                  </div>
                </div>
              </div>

              {/* Result Pane: Member Check-In Status */}
              <div className={`kiosk-pane ${!isShowingResult ? "kiosk-hide" : ""}`}>
                <div className="kiosk-res">
                  <span className={`kiosk-badge kiosk-${currentMember.c}`}>{currentMember.b}</span>
                  <div className={`kiosk-av kiosk-${currentMember.c}`}>
                    <i>{currentMember.i}</i>
                  </div>
                  <h3>
                    {currentMember.c === "bad"
                      ? currentMember.n
                      : `Welcome, ${currentMember.n.split(" ")[0]}!`}
                  </h3>
                  <p>{currentMember.p}</p>
                  {currentMember.x && <p className={`kiosk-${currentMember.c}`}>{currentMember.x}</p>}
                </div>
              </div>
            </div>

            {/* TV Bottom Footer */}
            <div className="kiosk-foot">
              <span>
                <i className="kiosk-dot"></i>
                <b>{memberCount}</b> members in gym today
              </span>
              <span>Recent: {recentCheckins.slice(0, 2).join("  ·  ")}</span>
            </div>
          </div>

          <div className="kiosk-stand"></div>

          {/* Phone Mockup overlay */}
          <div className={`kiosk-phone ${phoneScanning ? "scan" : ""}`}>
            {/* Camera Viewfinder */}
            <div className="kiosk-cam" style={{ opacity: phoneScanState === 1 ? 1 : 0 }}>
              <div>
                <div className="vf"></div>
                Scanning TV…
              </div>
            </div>

            {/* PIN Verification Step */}
            <div className="kiosk-pin" style={{ opacity: phoneScanState === 2 ? 1 : 0 }}>
              <b>Verify yourself</b>
              <div className="cells">
                <span>4</span>
                <span>8</span>
                <span>2</span>
                <span>1</span>
              </div>
              <div className="kiosk-btn">Check in</div>
            </div>

            {/* Checked-in Confirmation Step */}
            <div className="kiosk-done" style={{ opacity: phoneScanState === 3 ? 1 : 0 }}>
              <div>
                ✓<br />Checked in
              </div>
            </div>
          </div>
        </div>

        {/* Four Feature Cards */}
        <div className="kiosk-cards">
          <div className="kiosk-card">
            <h4>Zero typing on TV</h4>
            <p>Built for the 10-foot view. No keyboard or mouse needed — the TV only displays.</p>
          </div>
          <div className="kiosk-card">
            <h4>Members check in on their phone</h4>
            <p>They scan with the iPhone camera or Google Lens, confirm their Member ID or last 4 digits, and they&apos;re in.</p>
          </div>
          <div className="kiosk-card">
            <h4>QR codes that expire</h4>
            <p>The code refreshes every 30, 60 or 120 seconds. Old screenshots are rejected by the server.</p>
          </div>
          <div className="kiosk-card">
            <h4>One-tap repeat visits</h4>
            <p>Members who opt in can check in with a single tap next time, using a secure token.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
