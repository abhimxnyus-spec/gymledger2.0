import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

const PERIOD = 30;

type MemberStatus = "ok" | "warn" | "bad";

interface DemoMember {
  name: string;
  plan: string;
  status: MemberStatus;
  badge: string;
  initials: string;
  extra?: string;
}

const DEMO_MEMBERS: DemoMember[] = [
  { name: "Karan Sharma", plan: "Quarterly · 32 days left", status: "ok", badge: "✓ Check-in confirmed", initials: "KS" },
  { name: "Priya Singh", plan: "Monthly · expires in 3 days", status: "warn", badge: "! Renew soon", initials: "PS" },
  { name: "Rahul Verma", plan: "Membership expired on 20 Nov", status: "bad", badge: "✕ Not checked in", initials: "RV", extra: "Please renew at the front desk" },
  { name: "Anjali Gupta", plan: "Annual · 214 days left", status: "ok", badge: "✓ Check-in confirmed", initials: "AG" },
];

const FEATURE_CARDS = [
  {
    title: "Zero typing on TV",
    description: "Built for the 10-foot view. No keyboard or mouse needed — the TV only displays.",
  },
  {
    title: "Members check in on their phone",
    description: "They scan with the iPhone camera or Google Lens, confirm their Member ID or last 4 digits, and they're in.",
  },
  {
    title: "QR codes that expire",
    description: "The code refreshes every 30, 60 or 120 seconds. Old screenshots are rejected by the server.",
  },
  {
    title: "One-tap repeat visits",
    description: "Members who opt in can check in with a single tap next time, using a secure token.",
  },
];

function randomToken() {
  return Math.random().toString(36).slice(2, 10);
}

export function KioskSection() {
  const [clock, setClock] = useState("--:--");
  const [left, setLeft] = useState(PERIOD);
  const [qrUrl, setQrUrl] = useState(() => `https://gymledger.online/c/iron-pulse?t=${randomToken()}`);
  const [phoneStep, setPhoneStep] = useState<1 | 2 | 3>(1);
  const [phoneScan, setPhoneScan] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [activeMember, setActiveMember] = useState<DemoMember>(DEMO_MEMBERS[0]);
  const [count, setCount] = useState(48);
  const [recent, setRecent] = useState<string[]>(["Rahul V. · 2 min ago", "Priya S. · 6 min ago"]);

  useEffect(() => {
    const updateClockAndCountdown = () => {
      const d = new Date();
      setClock(
        d.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setLeft((prev) => {
        if (prev <= 1) {
          setQrUrl(`https://gymledger.online/c/iron-pulse?t=${randomToken()}`);
          return PERIOD;
        }
        return prev - 1;
      });
    };

    updateClockAndCountdown();
    const intervalId = setInterval(updateClockAndCountdown, 1000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let idx = 0;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const tid = setTimeout(resolve, ms);
        timers.push(tid);
      });

    async function runLoop() {
      while (!cancelled) {
        setPhoneStep(1);
        await wait(5500);
        if (cancelled) break;

        setPhoneScan(true);
        await wait(900);
        if (cancelled) break;

        setPhoneStep(2);
        await wait(1400);
        if (cancelled) break;

        const m = DEMO_MEMBERS[idx % DEMO_MEMBERS.length];
        idx += 1;
        setActiveMember(m);
        setPhoneStep(3);
        setShowResult(true);

        if (m.status !== "bad") {
          setCount((c) => c + 1);
          const parts = m.name.split(" ");
          const shortName = `${parts[0]} ${parts[1][0]}. · just now`;
          setRecent((prev) => [shortName, ...prev].slice(0, 3));
        }

        await wait(4000);
        if (cancelled) break;

        setShowResult(false);
        setPhoneScan(false);
      }
    }

    runLoop();

    return () => {
      cancelled = true;
      timers.forEach((tid) => clearTimeout(tid));
    };
  }, []);

  const strokeDashoffset = 308 * (1 - left / PERIOD);

  return (
    <section id="tv-checkin" className="kiosk-section" aria-label="Android TV Self Check-In Kiosk">
      <style>{`
        #tv-checkin {
          --font: inherit;
          --bg: #070b07;
          --card: #0e150e;
          --line: #1d2b1d;
          --tx: #eef5ee;
          --mu: #8fa38f;
          --g: #7dff1a;
          --am: #ffb020;
          --rd: #ff4d4d;
          font-family: var(--font);
          color: var(--tx);
          box-sizing: border-box;
        }
        #tv-checkin *, #tv-checkin *::before, #tv-checkin *::after {
          box-sizing: border-box;
        }
        #tv-checkin .kiosk-wrap { max-width: 1180px; margin: 0 auto; padding: 56px 20px; }
        #tv-checkin .kiosk-h2 { font-size: clamp(26px, 4vw, 38px); margin: 0 0 10px; text-align: center; }
        #tv-checkin .kiosk-sub { color: var(--mu); text-align: center; max-width: 620px; margin: 0 auto 40px; line-height: 1.5; }
        #tv-checkin .kiosk-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 28px; align-items: center; }
        @media (max-width: 900px) { #tv-checkin .kiosk-grid { grid-template-columns: 1fr; } }
        #tv-checkin .kiosk-stage { position: relative; padding-bottom: 70px; }
        #tv-checkin .kiosk-tv { background: #030503; border: 10px solid #1a1f1a; border-radius: 14px; aspect-ratio: 16 / 9; position: relative; overflow: hidden; box-shadow: 0 30px 80px -30px rgba(125,255,26,.25); }
        #tv-checkin .kiosk-tv::after { content: ""; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.06), transparent 35%); pointer-events: none; }
        #tv-checkin .kiosk-stand { width: 22%; height: 14px; background: #1a1f1a; margin: 0 auto; border-radius: 0 0 8px 8px; }
        #tv-checkin .kiosk-top { display: flex; justify-content: space-between; padding: 12px 18px; border-bottom: 1px solid var(--line); font-weight: 800; font-size: clamp(11px, 1.6vw, 15px); }
        #tv-checkin .kiosk-top b { color: var(--g); }
        #tv-checkin .kiosk-top span { font-variant-numeric: tabular-nums; color: var(--mu); font-weight: 600; }
        #tv-checkin .kiosk-live { color: var(--g); }
        #tv-checkin .kiosk-body { position: absolute; inset: 44px 0 38px; display: grid; place-items: center; }
        #tv-checkin .kiosk-pane { position: absolute; inset: 0; display: grid; place-items: center; transition: opacity .4s; }
        #tv-checkin .kiosk-hide { opacity: 0; pointer-events: none; }
        #tv-checkin .kiosk-qrbox { display: flex; align-items: center; gap: clamp(12px, 3vw, 32px); }
        #tv-checkin .kiosk-qr { position: relative; width: clamp(96px, 17vw, 176px); aspect-ratio: 1; background: #fff; border-radius: 10px; padding: 8px; }
        #tv-checkin .kiosk-qr svg { width: 100%; height: 100%; display: block; }
        #tv-checkin .kiosk-ring { position: absolute; inset: -9px; width: calc(100% + 18px); height: calc(100% + 18px); transform: rotate(-90deg); }
        #tv-checkin .kiosk-ring circle { fill: none; stroke-width: 3; }
        #tv-checkin .kiosk-qtxt { font-size: clamp(11px, 1.7vw, 16px); line-height: 1.5; }
        #tv-checkin .kiosk-qtxt strong { display: block; font-size: clamp(14px, 2.4vw, 24px); margin-bottom: 4px; }
        #tv-checkin .kiosk-qtxt em { font-style: normal; color: var(--g); font-variant-numeric: tabular-nums; }
        #tv-checkin .kiosk-res { text-align: center; padding: 0 16px; }
        #tv-checkin .kiosk-badge { display: inline-block; padding: 4px 12px; border-radius: 99px; font-size: clamp(10px, 1.4vw, 13px); font-weight: 700; border: 1px solid currentColor; margin-bottom: 10px; }
        #tv-checkin .kiosk-av { width: clamp(40px, 7vw, 68px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: clamp(14px, 2.6vw, 26px); margin: 0 auto 8px; background: currentColor; }
        #tv-checkin .kiosk-av i { font-style: normal; color: #030503; }
        #tv-checkin .kiosk-res h3 { margin: 0; font-size: clamp(16px, 3vw, 30px); }
        #tv-checkin .kiosk-res p { margin: 6px 0 0; color: var(--mu); font-size: clamp(11px, 1.6vw, 15px); }
        #tv-checkin .kiosk-ok { color: var(--g); }
        #tv-checkin .kiosk-warn { color: var(--am); }
        #tv-checkin .kiosk-bad { color: var(--rd); }
        #tv-checkin .kiosk-foot { position: absolute; left: 0; right: 0; bottom: 0; height: 38px; display: flex; justify-content: space-between; align-items: center; padding: 0 18px; border-top: 1px solid var(--line); font-size: clamp(9px, 1.3vw, 13px); color: var(--mu); }
        #tv-checkin .kiosk-foot b { color: var(--tx); font-variant-numeric: tabular-nums; }
        #tv-checkin .kiosk-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--g); margin-right: 6px; animation: kiosk-p 1.6s infinite; }
        @keyframes kiosk-p { 50% { opacity: .3; } }
        #tv-checkin .kiosk-phone { position: absolute; right: -6px; bottom: 0; width: clamp(118px, 20%, 150px); aspect-ratio: 9 / 17; background: #0b0f0b; border: 5px solid #262d26; border-radius: 22px; box-shadow: 0 20px 40px rgba(0,0,0,.6); overflow: hidden; transition: transform .5s; }
        #tv-checkin .kiosk-phone.kiosk-scan { transform: translateY(-14px) rotate(-3deg); }
        #tv-checkin .kiosk-cam { position: absolute; inset: 0; display: grid; place-items: center; font-size: 11px; text-align: center; padding: 10px; color: var(--mu); transition: opacity .3s; }
        #tv-checkin .kiosk-cam .kiosk-vf { width: 64px; height: 64px; border: 2px solid var(--g); border-radius: 10px; margin: 0 auto 8px; position: relative; overflow: hidden; }
        #tv-checkin .kiosk-cam .kiosk-vf::after { content: ""; position: absolute; left: 0; right: 0; height: 2px; background: var(--g); box-shadow: 0 0 8px var(--g); animation: kiosk-sc 1.2s linear infinite; }
        @keyframes kiosk-sc { from { top: 0; } to { top: 100%; } }
        #tv-checkin .kiosk-pin { position: absolute; inset: 0; padding: 12px; font-size: 11px; text-align: center; display: flex; flex-direction: column; justify-content: center; gap: 8px; transition: opacity .3s; }
        #tv-checkin .kiosk-pin .kiosk-cells { display: flex; gap: 4px; justify-content: center; }
        #tv-checkin .kiosk-pin .kiosk-cells span { width: 20px; height: 26px; border: 1px solid var(--line); border-radius: 5px; display: grid; place-items: center; font-weight: 700; color: var(--g); }
        #tv-checkin .kiosk-pin-btn { background: var(--g); color: #031003; border-radius: 8px; padding: 6px; font-weight: 800; }
        #tv-checkin .kiosk-done { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; font-size: 12px; font-weight: 800; color: var(--g); transition: opacity .3s; }
        #tv-checkin .kiosk-cards { display: grid; gap: 12px; }
        #tv-checkin .kiosk-c { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 16px 18px; }
        #tv-checkin .kiosk-c h4 { margin: 0 0 4px; font-size: 16px; }
        #tv-checkin .kiosk-c p { margin: 0; color: var(--mu); font-size: 14px; line-height: 1.5; }
        @media (prefers-reduced-motion: reduce) { #tv-checkin * { animation: none !important; transition: none !important; } }
      `}</style>

      <div className="kiosk-wrap">
        <h2 className="kiosk-h2">No front-desk PC? Use any smart TV.</h2>
        <p className="kiosk-sub">
          Open your gym&apos;s private TV link on any Android TV or smart display. Members scan the screen with their phone and check themselves in.
        </p>

        <div className="kiosk-grid">
          <div className="kiosk-stage">
            <div className="kiosk-tv">
              <div className="kiosk-top">
                <b>IRON PULSE GYM · JAMMU</b>
                <span>
                  <span className="kiosk-live">● LIVE</span> &nbsp;<span>{clock}</span>
                </span>
              </div>

              <div className="kiosk-body">
                <div className={`kiosk-pane${showResult ? " kiosk-hide" : ""}`}>
                  <div className="kiosk-qrbox">
                    <div className="kiosk-qr">
                      <QRCodeSVG value={qrUrl} level="M" bgColor="#ffffff" fgColor="#000000" />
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
                        />
                      </svg>
                    </div>
                    <div className="kiosk-qtxt">
                      <strong>Scan to check in</strong>
                      Open your phone camera
                      <br />
                      New code in <em>{left}s</em>
                    </div>
                  </div>
                </div>

                <div className={`kiosk-pane${showResult ? "" : " kiosk-hide"}`}>
                  <div className="kiosk-res">
                    <span className={`kiosk-badge kiosk-${activeMember.status}`}>{activeMember.badge}</span>
                    <div className={`kiosk-av kiosk-${activeMember.status}`}>
                      <i>{activeMember.initials}</i>
                    </div>
                    <h3>
                      {activeMember.status === "bad"
                        ? activeMember.name
                        : `Welcome, ${activeMember.name.split(" ")[0]}!`}
                    </h3>
                    <p>{activeMember.plan}</p>
                    {activeMember.extra && <p className={`kiosk-${activeMember.status}`}>{activeMember.extra}</p>}
                  </div>
                </div>
              </div>

              <div className="kiosk-foot">
                <span>
                  <i className="kiosk-dot" />
                  <b>{count}</b> members in gym today
                </span>
                <span>Recent: {recent.slice(0, 2).join("  ·  ")}</span>
              </div>
            </div>

            <div className="kiosk-stand" />

            <div className={`kiosk-phone${phoneScan ? " kiosk-scan" : ""}`}>
              <div className="kiosk-cam" style={{ opacity: phoneStep === 1 ? 1 : 0 }}>
                <div>
                  <div className="kiosk-vf" />
                  Scanning TV…
                </div>
              </div>
              <div className="kiosk-pin" style={{ opacity: phoneStep === 2 ? 1 : 0 }}>
                <b>Verify yourself</b>
                <div className="kiosk-cells">
                  <span>4</span>
                  <span>8</span>
                  <span>2</span>
                  <span>1</span>
                </div>
                <div className="kiosk-pin-btn">Check in</div>
              </div>
              <div className="kiosk-done" style={{ opacity: phoneStep === 3 ? 1 : 0 }}>
                <div>
                  ✓
                  <br />
                  Checked in
                </div>
              </div>
            </div>
          </div>

          <div className="kiosk-cards">
            {FEATURE_CARDS.map((card) => (
              <div className="kiosk-c" key={card.title}>
                <h4>{card.title}</h4>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default KioskSection;
