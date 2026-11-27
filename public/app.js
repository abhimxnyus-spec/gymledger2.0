
// ============================================================================
// TRUSTED BY LOGO STRIP CONFIG & DETAILS
// ============================================================================
const TRUSTED_GYMS = [
  {
    id: "l1",
    name: "Iron Forge Fitness",
    primaryText: "IRON FORGE",
    secondaryText: "FITNESS",
    tagline: "High-Performance Strength, Conditioning & Powerlifting",
    workspaceId: "GL-BLR-0842",
    place_id: "ChIJbU60qzsUrjsR4MW_fclxtbU",
    rating: "⭐ 4.9 · 246 reviews",
    openStatus: "● Open now · Closes 10:30 PM",
    verifiedYear: "2023",
    timings: "Mon–Sat 5:30 AM – 10:30 PM<br>Sun 6:00 AM – 2:00 PM",
    plansFrom: "₹1,600",
    trainers: "10 certified coaches",
    phone: "+91 98450 ••••• (Protected)",
    location: {
      address: "1204, 100 Feet Road, HAL 2nd Stage, Indiranagar",
      area: "Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
      landmark: "Near Domlur Flyover & Metro Pillar 84",
      zone: "East Bengaluru Zone"
    },
    logoSrc: null,
    svg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M24 3l17.3 10v22L24 45 6.7 35V13L24 3z"/><path d="M13 19h22c0 4-3 6-7 6h-1v3h4v4H17v-4h4v-3h-1c-4 0-7-2-7-6z" fill="currentColor" stroke="none"/></svg>`
  },
  {
    id: "l2",
    name: "PowerHouse Gym",
    primaryText: "POWERHOUSE",
    secondaryText: "GYM",
    tagline: "Heavy-Duty Iron, Functional Fitness & Bodybuilding Hub",
    workspaceId: "GL-MUM-1109",
    place_id: "ChIJW2xM81W35zsRv_w8qM16zEU",
    rating: "⭐ 4.8 · 380 reviews",
    openStatus: "● Open now · Closes 11:00 PM",
    verifiedYear: "2022",
    timings: "Mon–Sat 5:00 AM – 11:00 PM<br>Sun 7:00 AM – 3:00 PM",
    plansFrom: "₹1,800",
    trainers: "15 certified coaches",
    phone: "+91 98201 ••••• (Protected)",
    location: {
      address: "3rd Floor, Crystal Plaza, New Link Road, Andheri West",
      area: "Andheri West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400053",
      landmark: "Opposite Infinity Mall",
      zone: "Western Suburbs"
    },
    logoSrc: null,
    svg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 23L24 6l19 17"/><path d="M10 20v22h28V20"/><path d="M26 15l-8 12h6l-2 9 9-13h-6l1-8z" fill="currentColor" stroke="none"/></svg>`
  },
  {
    id: "l3",
    name: "FitZone Studio",
    primaryText: "fitzone",
    secondaryText: "Studio",
    tagline: "Boutique Group Fitness, HIIT & Athletic Conditioning",
    workspaceId: "GL-GGN-2315",
    place_id: "ChIJ67yD6r4ZDTkRD0Xo7J4B_mY",
    rating: "⭐ 4.7 · 195 reviews",
    openStatus: "● Open now · Closes 10:00 PM",
    verifiedYear: "2024",
    timings: "Mon–Sat 6:00 AM – 10:00 PM<br>Sun 7:00 AM – 1:00 PM",
    plansFrom: "₹2,000",
    trainers: "8 specialized trainers",
    phone: "+91 98112 ••••• (Protected)",
    location: {
      address: "SCO 45-46, Sector 29 Main Market, Cyber City Corridor",
      area: "Sector 29",
      city: "Gurugram",
      state: "Haryana",
      pincode: "122002",
      landmark: "Near IFFCO Chowk Metro Station",
      zone: "Cyber City Belt"
    },
    logoSrc: null,
    svg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="12"/><path d="M15 17h18L15 31h18" stroke-width="4"/><circle cx="35" cy="13" r="2.4" fill="currentColor" stroke="none"/></svg>`
  },
  {
    id: "l4",
    name: "Titan Fitness Club",
    primaryText: "TITAN",
    secondaryText: "FITNESS CLUB",
    tagline: "Olympic Lifting Sanctuary & Strength Performance Facility",
    workspaceId: "GL-HYD-0418",
    place_id: "ChIJ11j5pL-RyzsR9Y54eXn8a9g",
    rating: "⭐ 4.7 · 312 reviews",
    openStatus: "● Open now · Closes 10:00 PM",
    verifiedYear: "2023",
    timings: "Mon–Sat 5:30 AM – 10:00 PM<br>Sun 7:00 AM – 1:00 PM",
    plansFrom: "₹1,500",
    trainers: "12 certified trainers",
    phone: "+91 99890 ••••• (Protected)",
    location: {
      address: "Plot 22, Road No. 12, Banjara Hills",
      area: "Banjara Hills",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500034",
      landmark: "Beside Park Hyatt Hotel",
      zone: "Central Hyderabad Zone"
    },
    logoSrc: null,
    svg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M24 3l17 6v13c0 11-7 18-17 23C14 40 7 33 7 22V9l17-6z"/><path d="M14 15h20v5h-7.5v16h-5V20H14z" fill="currentColor" stroke="none"/></svg>`
  },
  {
    id: "l5",
    name: "Alpha Strength",
    primaryText: "ALPHA",
    secondaryText: "STRENGTH",
    tagline: "Cross-Training, Calisthenics & Hypertrophy Facility",
    workspaceId: "GL-PUN-0761",
    place_id: "ChIJg8zN3tTBwjsRfJqL5hW7K0U",
    rating: "⭐ 4.9 · 210 reviews",
    openStatus: "● Open now · Closes 10:30 PM",
    verifiedYear: "2024",
    timings: "Mon–Sat 5:30 AM – 10:30 PM<br>Sun 6:30 AM – 1:30 PM",
    plansFrom: "₹1,700",
    trainers: "9 athletic coaches",
    phone: "+91 97644 ••••• (Protected)",
    location: {
      address: "Lane 7, North Main Road, Koregaon Park",
      area: "Koregaon Park",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      landmark: "Near Osho Teerth Park & German Bakery",
      zone: "East Pune Central"
    },
    logoSrc: null,
    svg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 42L24 6l16 36"/><path d="M12 30h24" stroke-width="3"/><path d="M9 25v10M39 25v10" stroke-width="3.6"/></svg>`
  },
  {
    id: "l6",
    name: "Summit Fit Gym",
    primaryText: "SUMMIT",
    secondaryText: "FIT GYM",
    tagline: "Modern Conditioning & Athletic Physique Facility",
    workspaceId: "GL-DEL-0994",
    place_id: "ChIJO-hGgBf7DDkR8s5Z8K9lQ_o",
    rating: "⭐ 4.8 · 340 reviews",
    openStatus: "● Open now · Closes 10:00 PM",
    verifiedYear: "2023",
    timings: "Mon–Sat 6:00 AM – 10:00 PM<br>Sun 7:00 AM – 2:00 PM",
    plansFrom: "₹1,650",
    trainers: "14 certified trainers",
    phone: "+91 98100 ••••• (Protected)",
    location: {
      address: "E-18, Ring Road, South Extension Part II",
      area: "South Extension II",
      city: "New Delhi",
      state: "Delhi",
      pincode: "110049",
      landmark: "Near South Extension Metro Station (Gate 2)",
      zone: "South Delhi District"
    },
    logoSrc: null,
    svg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 36L18 10l8 13 5-8 14 21"/><path d="M18 10l-4 7 4-2 4 4"/><path d="M4 42h40" stroke-width="3.4"/><path d="M8 39v6M40 39v6" stroke-width="3.4"/></svg>`
  }
];

function renderTrustedByGroup(ariaHidden = false) {
  return `
    <div class="group"${ariaHidden ? ' aria-hidden="true"' : ''}>
      ${TRUSTED_GYMS.map(gym => `
        <button type="button" class="logo ${gym.id} gl-gym-trigger" data-action="open-gym-details" data-gym-id="${gym.id}" title="Tap to view location & verified profile for ${esc(gym.name)}" aria-label="View verified details for ${esc(gym.name)}">
          ${gym.logoSrc ? `<img src="${esc(gym.logoSrc)}" alt="${esc(gym.name)}" loading="lazy" decoding="async">` : gym.svg}
          <span class="wm"><b>${esc(gym.primaryText)}</b><i>${esc(gym.secondaryText)}</i></span>
        </button>
      `).join("")}
    </div>
  `;
}

function renderTrustedBySection() {
  return `
    <section class="trusted" aria-label="Trusted by gyms">
      <span class="tag"><span class="dot"></span>Trusted by</span>

      <div class="marquee">
        <div class="track">
          ${renderTrustedByGroup(false)}
          ${renderTrustedByGroup(true)}
        </div>
      </div>
    </section>
  `;
}


const $ = (sel, root=document) => root.querySelector(sel);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const safeHttpUrl = (u) => { if (!u) return ""; const s = String(u).trim(); return /^(https?:|\/|#)/i.test(s) ? s : "#"; };
const money = (paise) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format((Number(paise)||0)/100);
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

function formatDateDMY(dateStr) {
  if (!dateStr) return "—";
  const parts = String(dateStr).split("T")[0].split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return String(dateStr);
}

// =============================================================
// Trusted Gym Details Modal & 3-Tile Gallery
// =============================================================
function renderGymDetailsModal(gym) {
  if (!gym) return "";
  const queryStr = `${gym.name} ${gym.location.address} ${gym.location.city}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryStr)}`;
  const fullAddress = `${gym.location.address}, ${gym.location.area}, ${gym.location.city}, ${gym.location.state} ${gym.location.pincode}`;

  const gymPhotoMap = {
    l1: { lifting: "/assets/gym/iron_lifting.jpg", cardio: "/assets/gym/iron_cardio.jpg", strength: "/assets/gym/iron_strength.jpg" },
    l2: { lifting: "/assets/gym/summit_lifting.jpg", cardio: "/assets/gym/summit_cardio.jpg", strength: "/assets/gym/summit_strength.jpg" },
    l3: { lifting: "/assets/gym/fitzone_lifting.jpg", cardio: "/assets/gym/fitzone_cardio.jpg", strength: "/assets/gym/fitzone_strength.jpg" },
    l4: { lifting: "/assets/gym/titan_lifting.jpg", cardio: "/assets/gym/titan_cardio.jpg", strength: "/assets/gym/titan_strength.jpg" },
    l5: { lifting: "/assets/gym/alpha_lifting.jpg", cardio: "/assets/gym/alpha_cardio.jpg", strength: "/assets/gym/alpha_strength.jpg" },
    l6: { lifting: "/assets/gym/summit_lifting.jpg", cardio: "/assets/gym/summit_cardio.jpg", strength: "/assets/gym/summit_strength.jpg" }
  };
  const gPhotos = gymPhotoMap[gym.id] || { lifting: "/assets/gym/alpha_lifting.jpg", cardio: "/assets/gym/alpha_cardio.jpg", strength: "/assets/gym/alpha_strength.jpg" };

  return `
    <div class="gl-gym-modal-dialog profile-card-dialog" role="dialog" aria-modal="true" aria-labelledby="gl-gym-modal-title">
      <article class="card" style="border:none;box-shadow:none;background:transparent;">
        <!-- 3-Tile Photo Gallery: 1 large + 2 small -->
        <div class="gal" id="gym-modal-gallery" aria-label="Gym photos">
          <div class="gal-tile" id="modal-tile-lifting">
            <img loading="lazy" decoding="async" src="${gPhotos.lifting}" alt="Olympic lifting zone at ${esc(gym.name)}" onerror="this.style.opacity='0'">
            <div class="gal-overlay"></div>
            <span class="gal-lbl">🏋️ Olympic Lifting Zone</span>
            <div class="gal-skel" id="modal-skel-1"></div>
          </div>
          <div class="gal-tile" id="modal-tile-cardio">
            <img loading="lazy" decoding="async" src="${gPhotos.cardio}" alt="Cardio floor at ${esc(gym.name)}" onerror="this.style.opacity='0'">
            <div class="gal-overlay"></div>
            <span class="gal-lbl">🏃 Cardio</span>
            <div class="gal-skel" id="modal-skel-2"></div>
          </div>
          <div class="gal-tile" id="modal-tile-strength">
            <img loading="lazy" decoding="async" src="${gPhotos.strength}" alt="Strength area at ${esc(gym.name)}" onerror="this.style.opacity='0'">
            <div class="gal-overlay"></div>
            <span class="gal-lbl">💪 Strength</span>
            <div class="gal-skel" id="modal-skel-3"></div>
          </div>
        </div>
        <div class="gal-attrib-bar">
          <span id="modal-gal-attribution">Representative photo</span>
        </div>

        <div class="pad">
          <div class="id">
            <div class="logo ${esc(gym.id)}" aria-hidden="true">
              ${gym.logoSrc ? `<img src="${esc(gym.logoSrc)}" alt="${esc(gym.name)}" loading="lazy" decoding="async">` : (gym.svg || `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--g,#3ddc84)" stroke-width="2"><path d="M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5l-8-3Z"/><path d="M9 9h6M12 9v6"/></svg>`)}
            </div>
            <div style="flex:1">
              <div class="badges">
                <span class="b v" tabindex="0">● VERIFIED PARTNER</span>
                <span class="b">ID: ${esc(gym.workspaceId || "GL-0842")}</span>
              </div>
              <h1 id="gl-gym-modal-title">${esc(gym.name)}</h1>
              <p class="tag">${esc(gym.tagline || "High-Performance Strength & Conditioning")}</p>
            </div>
            <button type="button" class="gl-gym-modal-close" data-action="close-gym-details-modal" aria-label="Close dialog">✕</button>
          </div>

          <div class="meta">
            <span class="chip">${esc(gym.rating || "⭐ 4.8 · 284 reviews")}</span>
            <span class="chip open">${esc(gym.openStatus || "● Open now · Closes 10:00 PM")}</span>
            <span class="chip">📍 ${esc(gym.location.area)}</span>
          </div>
        </div>

        <div class="act" role="toolbar" aria-label="Quick actions">
          <button type="button" data-act-toast="Front Desk: ${esc(gym.phone || "+91 98450 ••••• (Protected)")}">📞 Call</button>
          <button type="button" data-act-toast="WhatsApp booking available in Member Portal">💬 WhatsApp</button>
          <a href="${esc(mapsUrl)}" target="_blank" rel="noopener" class="act-btn-link" style="text-decoration:none;display:grid;place-items:center;">🧭 Directions</a>
          <button type="button" class="p" data-act-toast="Free 1-Day Trial Pass available at front desk">Enquire</button>
        </div>

        <div class="pad">
          <div class="lab" style="margin-top:0"><span class="tagp">PUBLIC RECORD</span>📍 Verified Gym Location</div>
          <div class="cols">
            <div class="box">
              <div class="k">Premises & street address</div>
              <div class="v2">${esc(gym.location.address)}</div>
              <div class="fg">
                <div><div class="k">Locality</div><div class="v2">${esc(gym.location.area)}</div></div>
                <div><div class="k">City & state</div><div class="v2">${esc(gym.location.city)}, ${esc(gym.location.state)}</div></div>
                <div><div class="k">Pincode</div><div class="v2 mono">${esc(gym.location.pincode)}</div></div>
                <div><div class="k">Zone</div><div class="v2">${esc(gym.location.zone)}</div></div>
              </div>
              <div class="k">Landmark</div>
              <div class="v2">🎯 ${esc(gym.location.landmark)}</div>
              <div class="row">
                <button class="sm" type="button" data-copy="${esc(fullAddress)}">Copy address</button>
                <button class="sm" type="button" data-copy="${esc(gym.location.pincode)}">Copy pincode</button>
              </div>
              <div class="ok">✔ Physical facility verification: Active & Operational</div>
            </div>

            <div class="map">
              <svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map preview of the gym location">
                <rect width="300" height="260" fill="var(--card2,#0f1b17)"/>
                <g stroke="var(--line,#1c3029)" stroke-width="10" fill="none" stroke-linecap="round"><path d="M-10 70 L310 40"/><path d="M-10 190 L310 160"/><path d="M80 -10 L110 270"/><path d="M210 -10 L190 270"/></g>
                <g stroke="var(--line,#1c3029)" stroke-width="3" fill="none"><path d="M-10 130 L310 110"/><path d="M150 -10 L150 270"/></g>
                <rect x="116" y="76" width="64" height="44" rx="8" fill="var(--gbg,rgba(61,220,132,.1))"/>
                <circle cx="150" cy="118" r="22" fill="var(--g,#3ddc84)" opacity=".15"/>
                <path d="M150 128c-8-10-12-16-12-22a12 12 0 0 1 24 0c0 6-4 12-12 22Z" fill="var(--g,#3ddc84)"/><circle cx="150" cy="106" r="4.5" fill="var(--card,#0b1411)"/>
              </svg>
              <div class="skel" id="modal-map-skel"></div>
              <a class="mapbtn" href="${esc(mapsUrl)}" target="_blank" rel="noopener">View on Maps ↗</a>
            </div>
          </div>

          <div class="lab"><span class="tagp">PUBLIC INFO</span>Facilities & plans</div>
          <div class="info">
            <div class="box"><div class="k">Timings</div><div class="v2">${gym.timings || "Mon–Sat 5:30 AM – 10:00 PM<br>Sun 7:00 AM – 1:00 PM"}</div></div>
            <div class="box"><div class="k">Plans from</div><div class="big">${esc(gym.plansFrom || "₹1,500")}<span style="font-size:13px;font-weight:500;color:var(--mute,#8ea79f)"> /month</span></div><div class="k" style="margin-top:8px">Trainers</div><div class="v2">${esc(gym.trainers || "12 certified trainers")}</div></div>
            <div class="box"><div class="k">Facilities</div><div class="fac" style="margin-top:6px"><span>❄️ AC</span><span>♨️ Steam</span><span>🅿️ Parking</span><span>🔐 Lockers</span><span>🚿 Showers</span></div></div>
          </div>
        </div>
      </article>
    </div>
  `;
}

function openGymDetailsModal(gymId) {
  const gym = TRUSTED_GYMS.find(g => g.id === gymId);
  if (!gym) return;

  let modal = document.getElementById('gl-gym-modal-root');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'gl-gym-modal-root';
    modal.className = 'gl-gym-modal-backdrop';
    document.body.appendChild(modal);
  }

  modal.innerHTML = renderGymDetailsModal(gym);
  modal.classList.add('open');
  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';

  // 1. Fade out skeleton shimmer once images settle
  setTimeout(() => {
    ['modal-skel-1', 'modal-skel-2', 'modal-skel-3', 'modal-map-skel'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('off');
    });
  }, 500);

  // 2. Dynamic 3-tier photo fetch: 1) DB Owner Photos -> 2) Google Places API -> 3) Distinct Gym Photos
  const fetchUrl = `/api/public/gyms/photos?gym_id=${encodeURIComponent(gym.id)}&gym_name=${encodeURIComponent(gym.name)}&place_id=${encodeURIComponent(gym.place_id || '')}`;
  fetch(fetchUrl)
    .then(r => r.json())
    .then(res => {
      if (res && res.ok && Array.isArray(res.photos) && res.photos.length >= 3) {
        const tiles = [
          { el: document.querySelector('#modal-tile-lifting img'), p: res.photos[0], alt: `Olympic lifting zone at ${gym.name}` },
          { el: document.querySelector('#modal-tile-cardio img'), p: res.photos[1], alt: `Cardio floor at ${gym.name}` },
          { el: document.querySelector('#modal-tile-strength img'), p: res.photos[2], alt: `Strength area at ${gym.name}` }
        ];
        tiles.forEach(t => {
          if (t.el && t.p && t.p.url) {
            t.el.style.opacity = '1';
            t.el.src = t.p.url;
            t.el.alt = t.alt;
          }
        });
        const attr = document.getElementById('modal-gal-attribution');
        if (attr && res.attribution) {
          if (res.source === "google_places") {
            attr.innerHTML = `<span>${esc(res.attribution)}</span>`;
          } else {
            attr.textContent = res.attribution;
          }
        }
      }
    })
    .catch(() => { /* keeps distinct gym fallback */ });
}

function closeGymDetailsModal() {
  const modal = document.getElementById('gl-gym-modal-root');
  if (modal) {
    modal.classList.remove('open');
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

window.GLGym = {
  open: openGymDetailsModal,
  close: closeGymDetailsModal
};

// Delegated listeners for gym details modal
document.addEventListener('click', function(e) {
  const trigger = e.target.closest('[data-action="open-gym-details"]');
  if (trigger) {
    e.preventDefault();
    const gymId = trigger.getAttribute('data-gym-id');
    openGymDetailsModal(gymId);
    return;
  }

  if (e.target.closest('[data-action="close-gym-details-modal"]') || (e.target.id === 'gl-gym-modal-root' && e.target.classList.contains('gl-gym-modal-backdrop'))) {
    e.preventDefault();
    closeGymDetailsModal();
    return;
  }

  // Copy button handler inside modal
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) {
    e.preventDefault();
    const textToCopy = copyBtn.getAttribute('data-copy');
    if (textToCopy && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        const orig = copyBtn.textContent;
        copyBtn.textContent = '✓ Copied!';
        copyBtn.style.borderColor = 'var(--g, #3ddc84)';
        copyBtn.style.color = 'var(--g, #3ddc84)';
        setTimeout(() => {
          copyBtn.textContent = orig;
          copyBtn.style.borderColor = '';
          copyBtn.style.color = '';
        }, 1800);
      }).catch(() => {});
    }
    return;
  }

  // Toast handler for quick actions
  const actToast = e.target.closest('[data-act-toast]');
  if (actToast) {
    e.preventDefault();
    const msg = actToast.getAttribute('data-act-toast');
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(window.__actToastTimer);
    window.__actToastTimer = setTimeout(() => { toast.classList.remove('on'); }, 2200);
    return;
  }
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeGymDetailsModal();
  }
});

// =============================================================
// Internationalization (i18n) Engine
// =============================================================
const I18N_DICTIONARIES = {
  en: {
    "nav.dashboard": "Dashboard",
    "nav.members": "Members",
    "nav.checkin": "Quick Check-in",
    "nav.attendance": "Attendance",
    "nav.payments": "Payments",
    "nav.shop": "Gym Shop",
    "nav.plans": "Plans",
    "nav.trainers": "Trainers",
    "nav.settings": "Settings",
    "nav.logout": "Log Out",
    "nav.pricing": "Pricing",
    "quick_search.placeholder": "Search member... (/)",
    "quick_search.no_results": "No member found",
    "quick_search.add_new_member": "＋ Add new member",
    "members.title": "Gym Members",
    "members.add_member": "＋ Add member",
    "members.tap_hint": "Tap on Name or Member ID to view complete details.",
    "members.status.active": "Active",
    "members.status.expiring_soon": "Expiring soon",
    "members.status.expired": "Expired",
    "members.status.paused": "Paused",
    "attendance.checkin_btn": "Check In ↵",
    "attendance.checkout_btn": "Check Out ↗",
    "attendance.currently_in_gym": "Currently in Gym",
    "attendance.today_checkins": "Today's Total Check-Ins",
        "subscription.page_title": "Subscription & Plan",
    "subscription.page_subtitle": "Manage your membership validity and choose a plan for your gym.",
    "subscription.status_trial": "Free trial",
    "subscription.status_active": "Pro plan active",
    "subscription.status_past_due": "Payment past due",
    "subscription.status_expired": "Subscription expired",
    "subscription.days_left": "{days} days left",
    "subscription.days_remaining": "{days} days remaining",
    "subscription.grace_days_left": "{days} days grace",
    "subscription.expired_tag": "Expired",
    "subscription.full_access": "Full access is active",
    "subscription.write_paused": "Write access paused. Choose a plan below.",
    "subscription.past_due_subtext": "Renew to keep full access",
    "subscription.choose_plan_btn": "Choose a plan",
    "subscription.choose_heading": "Choose your plan",
    "subscription.choose_subline": "Instant activation. No per-member charges.",
    "subscription.monthly": "Monthly",
    "subscription.yearly": "Yearly",
    "subscription.save_badge": "Save ₹489",
    "subscription.yearly_subtext": "Just ₹108 per month",
    "subscription.monthly_subtext": "Cancel anytime",
    "subscription.get_yearly": "Get yearly",
    "subscription.get_monthly": "Get monthly",
    "subscription.included_both": "Included in both plans",
    "subscription.feat_member_id": "Member ID for every member",
    "subscription.feat_qr_checkin": "Fast QR and Enter-key check-in",
    "subscription.feat_expiry": "Membership expiry tracking",
    "subscription.feat_receipts": "Fee collection records and digital receipts",
    "subscription.feat_staff": "Front-desk staff and receptionist accounts",
    "subscription.feat_export": "Complete data export in CSV",
    "subscription.show_more": "Show more",
    "subscription.show_less": "Show less",
    "subscription.yearly_only": "Yearly only",
    "subscription.feat_no_renewal": "No monthly renewal hassle",
    "subscription.feat_cheaper": "3 months cheaper than monthly",
    "subscription.feat_price_locked": "Price locked for the year",
    "subscription.feat_priority_support": "Priority support on WhatsApp",
    "subscription.cashfree_secured": "Payments are secured by Cashfree (UPI, card, net banking)",
    "subscription.faq_trial_q": "What happens when my trial ends?",
    "subscription.faq_trial_a": "Your gym data remains completely safe. You can view all member records and receipts anytime, but write actions (like adding new members or taking attendance) will be paused until you choose a plan.",
    "subscription.faq_change_q": "Can I change my plan later?",
    "subscription.faq_change_a": "Yes, you can upgrade from monthly to yearly at any time from your account settings.",
    "subscription.faq_refund_q": "Do you offer refunds?",
    "subscription.faq_refund_a": "We offer a 30-day free trial so you can test all features risk-free before paying. Payments once made are non-refundable.",
    "subscription.help_whatsapp": "Need help? Chat with us on WhatsApp",
"legal_notice.governing_statement": "GymLedger legal documentation and terms are maintained in English.",
    "nav.security": "Security",
    "nav.guide": "Guide",
    "nav.logout": "Log out",
    "trial.days_left": "Trial: {days} days left",
    "trial.day_left": "Trial: 1 day left",
    "trial.expired": "Trial expired",
    "profile.copy": "Copy",
    "profile.copied": "Copied!",
    "settings.checkin_mode_title": "Attendance Check-In Mode",
    "settings.checkin_mode_desc": "Control how gym members check in and check out each day.",
    "settings.badge_current_manual": "Current: Manual",
    "settings.badge_current_qr": "Current: QR Auto",
    "settings.manual_title": "Manual Check-In (Default)",
    "settings.manual_desc": "Front desk and receptionists search for members or type/scan member numbers at reception. Staff confirms check-ins manually.",
    "settings.qr_title": "QR Auto Check-In",
    "settings.qr_desc": "Members scan their personal QR pass or the gym kiosk QR code using their phones. Attendance is validated and recorded automatically without receptionist intervention.",
    "settings.self_checkin_title": "Allow Self Check-In via /c/:token (Default: Off)",
    "settings.self_checkin_desc": "When disabled, public pass links show \"Show this QR at reception\" to prevent members from checking in remotely. Enable only if you want members to confirm check-in on their own devices.",
    "settings.auto_checkout_title": "AUTO CHECK-OUT OPEN VISITS",
    "settings.auto_checkout_desc": "Automatically closes unclosed visits to maintain accurate live member headcounts.",
    "settings.btn_save_checkin": "Save Check-In Mode",
    "settings.unsaved_changes": "Unsaved changes",
    "settings.hours_2": "After 2 hours",
    "settings.hours_4": "After 4 hours (Default)",
    "settings.hours_6": "After 6 hours",
    "settings.hours_8": "After 8 hours",
    "settings.hours_12": "After 12 hours",
    "settings.staff_view_only": "Only gym owners can update the check-in mode. Staff members have view-only access.",
    "tv.settings_title": "QR Self Check-in (TV Mode)",
    "tv.settings_desc": "Display a dynamic QR code on an Android TV or tablet at reception. Members scan with their phones to check in instantly without staff typing.",
    "tv.badge_enabled": "Status: Enabled",
    "tv.badge_disabled": "Status: Disabled (Default Off)",
    "tv.enable_toggle_title": "Enable QR Self Check-in (TV Mode)",
    "tv.enable_toggle_desc": "When enabled, your TV display link is active and displays a refreshing QR code. When off, all TV and phone check-in endpoints are blocked.",
    "tv.verify_method_label": "Member Verification Method",
    "tv.verify_method_id_phone4": "Gym ID + Last 4 digits of phone (Recommended)",
    "tv.verify_method_id_only": "Gym ID only",
    "tv.verify_method_phone_only": "Phone number only",
    "tv.verify_method_hint": "How members verify their identity on their phone after scanning the TV QR code.",
    "tv.qr_expiry_label": "QR Token Expiry / Refresh Rate",
    "tv.qr_expiry_hint": "Each QR code is cryptographically single-use and auto-refreshes on the TV.",
    "tv.once_per_day_title": "Allow check-in only once per day",
    "tv.once_per_day_desc": "Restricts members from checking in multiple times on the same calendar day.",
    "tv.remember_member_title": "Remember member on this phone (1-tap check-in)",
    "tv.remember_member_desc": "Stores an HMAC-signed cryptographic identity token in the member's mobile browser for rapid 1-tap check-ins on future visits.",
    "tv.display_link_title": "TV Display Link",
    "tv.display_link_desc": "Open this URL on your Android TV browser (or Fully Kiosk Browser) at the front desk. No login credentials are required on the TV.",
    "tv.btn_regenerate_key": "Revoke & Regenerate Link",
    "tv.btn_preview": "Open TV Screen",
    "tv.btn_save_settings": "Save TV Check-in Settings"
  },
  hi: {
    "nav.dashboard": "डैशबोर्ड",
    "nav.members": "सदस्य",
    "nav.checkin": "त्वरित चेक-इन",
    "nav.attendance": "हाज़िरी",
    "nav.payments": "भुगतान",
    "nav.shop": "जिम शॉप",
    "nav.plans": "प्लान",
    "nav.trainers": "ट्रेनर्स",
    "nav.security": "सुरक्षा",
    "nav.guide": "गाइड",
    "nav.logout": "लॉग आउट",
    "trial.days_left": "ट्रायल: {days} दिन बचे",
    "trial.day_left": "ट्रायल: 1 दिन बचा",
    "trial.expired": "ट्रायल समाप्त",
    "profile.copy": "कॉपी",
    "profile.copied": "कॉपी हो गया!",
    "nav.settings": "सेटिंग्स",
    "nav.logout": "लॉग आउट",
    "nav.pricing": "मूल्य निर्धारण",
    "quick_search.placeholder": "सदस्य खोजें... (/)",
    "quick_search.no_results": "कोई सदस्य नहीं मिला",
    "quick_search.add_new_member": "＋ नया सदस्य जोड़ें",
    "members.title": "जिम सदस्य",
    "members.add_member": "＋ नया सदस्य जोड़ें",
    "members.status.active": "सक्रिय",
    "members.status.expiring_soon": "जल्द समाप्त",
    "members.status.expired": "समाप्त",
    "members.status.paused": "रोक दिया गया",
    "attendance.checkin_btn": "चेक-इन ↵",
    "attendance.checkout_btn": "चेक-आउट ↗",
    "attendance.currently_in_gym": "वर्तमान में जिम में",
    "attendance.today_checkins": "आज के कुल चेक-इन",
        "subscription.page_title": "सब्सक्रिप्शन और प्लान",
    "subscription.page_subtitle": "अपनी सदस्यता की वैधता देखें और अपने जिम के लिए प्लान चुनें।",
    "subscription.status_trial": "फ्री ट्रायल",
    "subscription.status_active": "प्रो प्लान सक्रिय",
    "subscription.status_past_due": "भुगतान बकाया",
    "subscription.status_expired": "सब्सक्रिप्शन समाप्त",
    "subscription.days_left": "{days} दिन बचे",
    "subscription.days_remaining": "{days} दिन शेष",
    "subscription.grace_days_left": "{days} दिन ग्रेस",
    "subscription.expired_tag": "समाप्त",
    "subscription.full_access": "पूरा एक्सेस चालू है",
    "subscription.write_paused": "राइट एक्शन रोके गए हैं। कृपया नीचे प्लान चुनें।",
    "subscription.past_due_subtext": "पूरा एक्सेस जारी रखने के लिए रिन्यू करें",
    "subscription.choose_plan_btn": "प्लान चुनें",
    "subscription.choose_heading": "अपना प्लान चुनें",
    "subscription.choose_subline": "तुरंत एक्टिवेशन। कोई प्रति-सदस्य शुल्क नहीं।",
    "subscription.monthly": "मंथली",
    "subscription.yearly": "ईयरली",
    "subscription.save_badge": "₹489 बचाएं",
    "subscription.yearly_subtext": "सिर्फ ₹108 प्रति माह",
    "subscription.monthly_subtext": "कभी भी रद्द करें",
    "subscription.get_yearly": "ईयरली लें",
    "subscription.get_monthly": "मंथली लें",
    "subscription.included_both": "दोनों प्लान में शामिल",
    "subscription.feat_member_id": "हर सदस्य के लिए मेंबर आईडी",
    "subscription.feat_qr_checkin": "तेज़ क्यूआर और एंटर-की चेक-इन",
    "subscription.feat_expiry": "सदस्यता समाप्ति ट्रैकिंग",
    "subscription.feat_receipts": "फीस कलेक्शन रिकॉर्ड और डिजिटल रसीदें",
    "subscription.feat_staff": "फ्रंट-डेस्क स्टाफ और रिसेप्शनिस्ट खाते",
    "subscription.feat_export": "सीएसवी में पूरा डेटा एक्सपोर्ट",
    "subscription.show_more": "और दिखाएं",
    "subscription.show_less": "कम दिखाएं",
    "subscription.yearly_only": "सिर्फ ईयरली में",
    "subscription.feat_no_renewal": "हर महीने रिन्यू का कोई झंझट नहीं",
    "subscription.feat_cheaper": "मंथली के मुकाबले 3 महीने सस्ता",
    "subscription.feat_price_locked": "पूरे साल के लिए तय कीमत",
    "subscription.feat_priority_support": "व्हाट्सएप पर प्राथमिकता सहायता",
    "subscription.cashfree_secured": "कैशफ्री द्वारा सुरक्षित भुगतान (यूपीआई, कार्ड, नेट बैंकिंग)",
    "subscription.faq_trial_q": "ट्रायल खत्म होने पर क्या होगा?",
    "subscription.faq_trial_a": "आपका डेटा पूरी तरह सुरक्षित रहेगा। आप अपने सदस्यों के रिकॉर्ड और रसीदें कभी भी देख सकते हैं, लेकिन नया सदस्य जोड़ना या हाज़िरी लगाने जैसे राइट एक्शन प्लान चुनने तक रुक जाएंगे।",
    "subscription.faq_change_q": "क्या मैं बाद में प्लान बदल सकता हूँ?",
    "subscription.faq_change_a": "हाँ, आप कभी भी अपनी अकाउंट सेटिंग्स से मंथली से ईयरली में अपग्रेड कर सकते हैं।",
    "subscription.faq_refund_q": "क्या रिफंड मिलता है?",
    "subscription.faq_refund_a": "हम 30 दिन का फ्री ट्रायल देते हैं ताकि आप भुगतान करने से पहले सभी फीचर्स जांच सकें। एक बार किया गया भुगतान नॉन-रिफंडेबल होता है।",
    "subscription.help_whatsapp": "मदद चाहिए? व्हाट्सएप पर हमसे बात करें",
"legal_notice.governing_statement": "GymLedger की कानूनी शर्तें और नीतियां आधिकारिक रूप से अंग्रेजी में संचालित होती हैं।",
    "settings.checkin_mode_title": "अटेंडेंस चेक-इन मोड",
    "settings.checkin_mode_desc": "नियंत्रित करें कि जिम सदस्य रोज़ाना कैसे चेक-इन और चेक-आउट करेंगे।",
    "settings.badge_current_manual": "वर्तमान: मैनुअल",
    "settings.badge_current_qr": "वर्तमान: क्यूआर ऑटो",
    "settings.manual_title": "मैनुअल चेक-इन (डिफ़ॉल्ट)",
    "settings.manual_desc": "फ्रंट डेस्क और रिसेप्शनिस्ट सदस्यों को खोजते हैं या रिसेप्शन पर सदस्य नंबर टाइप/स्कैन करते हैं। स्टाफ मैनुअल रूप से चेक-इन की पुष्टि करता है।",
    "settings.qr_title": "क्यूआर ऑटो चेक-इन",
    "settings.qr_desc": "सदस्य अपने फोन से अपना व्यक्तिगत क्यूआर पास या जिम कियोस्क क्यूआर कोड स्कैन करते हैं। रिसेप्शनिस्ट के बिना हाज़िरी अपने आप दर्ज हो जाती है।",
    "settings.self_checkin_title": "/c/:token के ज़रिए सेल्फ़ चेक-इन की अनुमति दें (डिफ़ॉल्ट: बंद)",
    "settings.self_checkin_desc": "अक्षम होने पर, सदस्यों को दूर से चेक-इन करने से रोकने के लिए सार्वजनिक पास लिंक \"यह क्यूआर रिसेप्शन पर दिखाएं\" प्रदर्शित करते हैं। केवल तभी सक्षम करें यदि आप चाहते हैं कि सदस्य अपने डिवाइस पर चेक-इन की पुष्टि करें।",
    "settings.auto_checkout_title": "खुली विज़िट्स को स्वतः चेक-आउट करें",
    "settings.auto_checkout_desc": "सटीक लाइव सदस्य संख्या बनाए रखने के लिए खुली विज़िट्स को अपने आप बंद करता है।",
    "settings.btn_save_checkin": "चेक-इन मोड सेव करें",
    "settings.unsaved_changes": "अनसेव्ड बदलाव",
    "settings.hours_2": "2 घंटे बाद",
    "settings.hours_4": "4 घंटे बाद (डिफ़ॉल्ट)",
    "settings.hours_6": "6 घंटे बाद",
    "settings.hours_8": "8 घंटे बाद",
    "settings.hours_12": "12 घंटे बाद",
    "settings.staff_view_only": "केवल जिम मालिक ही चेक-इन मोड अपडेट कर सकते हैं। स्टाफ सदस्यों के पास केवल देखने का अधिकार है।",
    "tv.settings_title": "क्यूआर सेल्फ चेक-इन (टीवी मोड)",
    "tv.settings_desc": "रिसेप्शन पर एंड्रॉइड टीवी या टैबलेट पर एक डायनामिक क्यूआर कोड दिखाएं। सदस्य स्टाफ के टाइप किए बिना तुरंत चेक-इन करने के लिए अपने फोन से स्कैन करते हैं।",
    "tv.badge_enabled": "स्थिति: सक्षम",
    "tv.badge_disabled": "स्थिति: अक्षम (डिफ़ॉल्ट बंद)",
    "tv.enable_toggle_title": "क्यूआर सेल्फ चेक-इन (टीवी मोड) चालू करें",
    "tv.enable_toggle_desc": "सक्षम होने पर, आपका टीवी डिस्प्ले लिंक सक्रिय होता है और रिफ्रेशिंग क्यूआर दिखाता है। बंद होने पर, सभी टीवी और फोन चेक-इन ब्लॉक रहते हैं।",
    "tv.verify_method_label": "सदस्य सत्यापन विधि",
    "tv.verify_method_id_phone4": "जिम आईडी + फोन के अंतिम 4 अंक (अनुशंसित)",
    "tv.verify_method_id_only": "केवल जिम आईडी",
    "tv.verify_method_phone_only": "केवल फोन नंबर",
    "tv.verify_method_hint": "टीवी क्यूआर कोड स्कैन करने के बाद सदस्य अपने फोन पर अपनी पहचान कैसे सत्यापित करेंगे।",
    "tv.qr_expiry_label": "क्यूआर टोकन समाप्ति / ताज़ा दर",
    "tv.qr_expiry_hint": "प्रत्येक क्यूआर कोड सिंगल-यूज़ होता है और टीवी पर अपने आप रीफ्रेश होता है।",
    "tv.once_per_day_title": "दिन में केवल एक बार चेक-इन की अनुमति दें",
    "tv.once_per_day_desc": "सदस्यों को एक ही दिन में कई बार चेक-इन करने से रोकता है।",
    "tv.remember_member_title": "इस फोन पर सदस्य को याद रखें (1-टैप चेक-इन)",
    "tv.remember_member_desc": "अगली विज़िट पर त्वरित 1-टैप चेक-इन के लिए सदस्य के मोबाइल ब्राउज़र में एक सुरक्षित टोकन सुरक्षित करता है।",
    "tv.display_link_title": "टीवी डिस्प्ले लिंक",
    "tv.display_link_desc": "रिसेप्शन पर अपने एंड्रॉइड टीवी ब्राउज़र (या फुली कियोस्क ब्राउज़र) पर यह यूआरएल खोलें। टीवी पर लॉगिन पासवर्ड की आवश्यकता नहीं है।",
    "tv.btn_regenerate_key": "रद्द करें और नया लिंक बनाएं",
    "tv.btn_preview": "टीवी स्क्रीन खोलें",
    "tv.btn_save_settings": "टीवी चेक-इन सेटिंग्स सेव करें"
  }
};

function getLanguagePreference() {
  try {
    return localStorage.getItem("gl_lang") || (navigator.language && navigator.language.startsWith("hi") ? "hi" : "en");
  } catch {
    return "en";
  }
}

function setLanguagePreference(lang) {
  const target = (lang === "hi") ? "hi" : "en";
  try { localStorage.setItem("gl_lang", target); } catch {}
  document.documentElement.setAttribute("lang", target);
  render();
}

// Permanent Dark Theme: Clean up legacy theme keys and enforce permanent dark styling
try {
  localStorage.removeItem("gl_theme");
  document.documentElement.removeAttribute("data-theme");
  document.body?.removeAttribute("data-theme");
} catch {}

function t(key, fallback = "", params = {}) {
  const lang = getLanguagePreference();
  let text = I18N_DICTIONARIES[lang]?.[key] ?? I18N_DICTIONARIES.en?.[key] ?? fallback ?? key;
  if (params && typeof params === "object") {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}


function getPageTitle(pageKey) {
  const titleMap = {
    dashboard: t("nav.dashboard", "Overview"),
    subscription: "Subscription & Plan",
    trials: "Trial Customers",
    members: "All Members",
    plans: "Membership plans",
    payments: "Fees & Payments",
    shop: "Gym Shop",
    trainers: "Trainers",
    "website-settings": "Website settings",
    "monthly-collections": "Monthly Collections",
    "owner-controls": "Data & ownership",
    "account-security": "Account & Security",
    "member-history": "History lookup",
    "business-suite": "Business suite",
    "super-admin": "Super Admin"
  };
  return titleMap[pageKey] || titles[pageKey] || "Overview";
}

function renderTrialBadge(user) {
  if (!user || user.role === "super_admin") return "";
  const status = user.subscriptionStatus || "trial";
  const daysLeft = user.subscriptionDaysLeft ?? 30;

  if (status === "active") {
    const planName = user.planName || "Premium";
    return `
      <button type="button" class="gl-header-badge gl-badge-paid" data-page="subscription" title="Active Plan">
        <span class="gl-badge-icon">✓</span>
        <span>${esc(planName)}</span>
      </button>
    `;
  }

  if (status === "expired") {
    return `
      <button type="button" class="gl-header-badge gl-badge-danger" data-page="subscription" title="Trial Expired — Click to choose a plan">
        <span class="gl-badge-icon">⏱️</span>
        <span>${esc(t("trial.expired", "Trial expired"))}</span>
      </button>
    `;
  }

  // 8+ days: green
  // 4-7 days: orange
  // 3 or fewer days: red
  let colorClass = "gl-badge-green";
  if (daysLeft <= 3) {
    colorClass = "gl-badge-danger";
  } else if (daysLeft <= 7) {
    colorClass = "gl-badge-warning";
  } else {
    colorClass = "gl-badge-green";
  }

  const badgeText = daysLeft === 1
    ? t("trial.day_left", "Trial: 1 day left")
    : t("trial.days_left", `Trial: ${daysLeft} days left`, { days: daysLeft });

  return `
    <button type="button" class="gl-header-badge ${colorClass}" data-page="subscription" title="Trial Validity — Click to view plans">
      <svg class="gl-badge-clock" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
      </svg>
      <span>${esc(badgeText)}</span>
    </button>
  `;
}

function renderHeaderRight(user, currentLang, isDemo) {
  const gymName = user?.gymName || "Gym Workspace";
  const gymInitial = esc(((gymName).trim().slice(0, 1) || "G").toUpperCase());
  return `
    <div class="header-right">
      <!-- 1. Language Toggle (EN / हिन्दी) -->
      <div class="gl-header-lang-toggle" role="group" aria-label="Language selection">
        <button type="button" class="gl-header-lang-btn ${currentLang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">EN</button>
        <button type="button" class="gl-header-lang-btn ${currentLang === 'hi' ? 'active' : ''}" data-action="set-lang" data-lang="hi">हिन्दी</button>
      </div>

      <!-- 3. Trial Badge -->
      ${renderTrialBadge(user)}

      <!-- 4. Profile Avatar & Dropdown -->
      <div class="gl-avatar-wrap">
        <button type="button" class="gl-avatar-btn" id="gl-avatar-btn" data-action="toggle-avatar-dropdown" aria-haspopup="true" aria-expanded="false" title="Account Menu">
          <span>${gymInitial}</span>
        </button>
        <div class="gl-avatar-dropdown" id="gl-avatar-dropdown" hidden role="menu" aria-label="Account details">
          <div class="gl-dropdown-header">
            <div class="gl-dropdown-gym-name">${esc(gymName)}</div>
            <div class="gl-dropdown-owner-name">${esc(user.ownerName || "Owner")}</div>
            <div class="gl-dropdown-id-row">
              <span class="gl-dropdown-id mono-code">${esc(user.ownerLoginId || "")}</span>
              <button type="button" class="gl-id-copy-btn" data-action="copy-account-id" data-copy="${esc(user.ownerLoginId || "")}" title="Copy Account ID" aria-label="Copy Account ID">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                <span class="gl-copy-feedback" id="gl-copy-feedback">${t("profile.copy", "Copy")}</span>
              </button>
            </div>
          </div>
          <div class="gl-dropdown-divider"></div>
          <!-- Mobile section inside dropdown for Language -->
          <div class="gl-dropdown-mobile-section">
            <div class="gl-dropdown-section-label">Preferences</div>
            <div class="gl-dropdown-mobile-row">
              <div class="gl-header-lang-toggle" role="group">
                <button type="button" class="gl-header-lang-btn ${currentLang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">EN</button>
                <button type="button" class="gl-header-lang-btn ${currentLang === 'hi' ? 'active' : ''}" data-action="set-lang" data-lang="hi">हिन्दी</button>
              </div>
            </div>
            <div class="gl-dropdown-divider"></div>
          </div>
          <div class="gl-dropdown-menu">
            <button type="button" class="gl-dropdown-item" data-page="account-security">
              <span class="gl-dropdown-icon">🔒</span>
              <span>${t("nav.security", "Security")}</span>
            </button>
            <button type="button" class="gl-dropdown-item" data-action="open-page-help">
              <span class="gl-dropdown-icon">💡</span>
              <span>${t("nav.guide", "Guide")}</span>
            </button>
          </div>
          <div class="gl-dropdown-divider"></div>
          <div class="gl-dropdown-footer">
            ${isDemo ? `
              <button type="button" class="gl-dropdown-item gl-logout-item" data-action="exit-demo">
                <span class="gl-dropdown-icon">✕</span>
                <span>Exit demo</span>
              </button>
            ` : `
              <button type="button" class="gl-dropdown-item gl-logout-item" data-action="logout">
                <span class="gl-dropdown-icon">🚪</span>
                <span>${t("nav.logout", "Log out")}</span>
              </button>
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderHeaderToggles() {
  return "";
}

function quickMemberSearchBar() {
  return `
    <div class="quick-member-search-wrap" id="quick-member-search-wrap">
      <div class="quick-member-search-bar">
        <span class="quick-member-search-icon" aria-hidden="true">🔍</span>
        <input
          type="search"
          id="quick-member-search-input"
          class="quick-member-search-input"
          placeholder="${esc(t("quick_search.placeholder", "Search member... (/)"))}"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          spellcheck="false"
          aria-label="Quick Member Search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="false"
        >
      </div>
      <div id="quick-member-search-dropdown" class="quick-member-search-dropdown" style="display:none;" role="listbox"></div>
    </div>
  `;
}

let _quickSearchTimeout = null;
let _quickSearchResults = [];
let _quickSearchHighlightIndex = -1;

function initQuickMemberSearch() {
  const input = document.getElementById("quick-member-search-input");
  const dropdown = document.getElementById("quick-member-search-dropdown");
  if (!input || !dropdown) return;

  const closeDropdown = () => {
    dropdown.style.display = "none";
    dropdown.innerHTML = "";
    _quickSearchResults = [];
    _quickSearchHighlightIndex = -1;
    input.setAttribute("aria-expanded", "false");
  };

  const renderDropdown = (items, q) => {
    if (!items || items.length === 0) {
      dropdown.innerHTML = `
        <div class="quick-search-empty-state">
          <div class="quick-search-empty-text">${esc(t("quick_search.no_results", "No member found"))} ${q ? `for "<strong>${esc(q)}</strong>"` : ""}</div>
          <button type="button" class="btn btn-primary btn-sm" data-action="add-member" style="margin-top:6px">
            ${esc(t("quick_search.add_new_member", "＋ Add new member"))}
          </button>
        </div>
      `;
      dropdown.style.display = "block";
      input.setAttribute("aria-expanded", "true");
      return;
    }

    dropdown.innerHTML = items.map((m, idx) => {
      const avatarContent = m.photo
        ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">`
        : esc((m.name || "M").slice(0, 1).toUpperCase());
      const expiryFormatted = formatDateDMY(m.endDate);
      const isHighlighted = idx === _quickSearchHighlightIndex;

      return `
        <div class="quick-member-search-item ${isHighlighted ? 'highlighted' : ''}" data-action="open-quick-member" data-member-id="${esc(m.id)}" role="option" aria-selected="${isHighlighted}">
          <div class="quick-search-avatar">${avatarContent}</div>
          <div class="quick-search-info">
            <div class="quick-search-name">${esc(m.name)}</div>
            <div class="quick-search-meta">
              <span class="mono-code" style="color:var(--accent);font-weight:700">ID: ${esc(m.memberId)}</span>
              <span>·</span>
              <span class="mono-code">${esc(m.phoneMasked || m.phone || "—")}</span>
              <span>·</span>
              <span>${esc(m.planName || "Plan")}</span>
              <span>·</span>
              <span>Exp: ${esc(expiryFormatted)}</span>
            </div>
          </div>
          <span class="quick-search-badge ${esc(m.planStatus)}">${esc(m.planStatusLabel || m.planStatus)}</span>
        </div>
      `;
    }).join("");
    dropdown.style.display = "block";
    input.setAttribute("aria-expanded", "true");
  };

  input.addEventListener("input", () => {
    clearTimeout(_quickSearchTimeout);
    const q = input.value.trim();
    if (!q) {
      closeDropdown();
      return;
    }
    _quickSearchTimeout = setTimeout(async () => {
      try {
        const res = await api(`/api/members/quick-search?q=${encodeURIComponent(q)}`);
        _quickSearchResults = res.items || [];
        _quickSearchHighlightIndex = -1;
        renderDropdown(_quickSearchResults, q);
      } catch (err) {
        console.warn("Quick search error:", err);
      }
    }, 200);
  });

  input.addEventListener("keydown", (e) => {
    if (dropdown.style.display === "none" && e.key !== "ArrowDown") return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (_quickSearchResults.length > 0) {
        _quickSearchHighlightIndex = (_quickSearchHighlightIndex + 1) % _quickSearchResults.length;
        renderDropdown(_quickSearchResults, input.value.trim());
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (_quickSearchResults.length > 0) {
        _quickSearchHighlightIndex = (_quickSearchHighlightIndex - 1 + _quickSearchResults.length) % _quickSearchResults.length;
        renderDropdown(_quickSearchResults, input.value.trim());
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (_quickSearchResults.length > 0) {
        const targetIdx = _quickSearchHighlightIndex >= 0 ? _quickSearchHighlightIndex : 0;
        const selected = _quickSearchResults[targetIdx];
        if (selected) {
          closeDropdown();
          memberProfileModal(selected.id);
        }
      }
    } else if (e.key === "Escape") {
      closeDropdown();
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#quick-member-search-wrap")) {
      closeDropdown();
    }
  });
}

let _globalSlashBound = false;
function initGlobalSlashShortcut() {
  if (_globalSlashBound) return;
  _globalSlashBound = true;
  window.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.isContentEditable || activeEl.tagName === "SELECT")) {
        return;
      }
      if (document.querySelector(".modal-backdrop")) {
        return;
      }
      const searchInput = document.getElementById("quick-member-search-input");
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });
}


function addCalendarMonths(dateStr, months = 1) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const targetMonth = m - 1 + months;
  const targetYear = y + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const maxDays = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, maxDays);
  return `${targetYear}-${String(normalizedMonth + 1).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
}

/**
 * Universal SaveToggle interactive helper for buttons:
 * Transitions smoothly through: idle -> loading (spinner) -> saved (checkmark + pop) -> restore/complete
 */
async function withSaveToggle(btn, asyncFn, opts = {}) {
  if (!btn) return await asyncFn();
  const idleHtml = opts.idleText !== undefined ? opts.idleText : btn.innerHTML;
  const savedLabel = opts.savedLabel || "Saved";

  // Immediate click feedback: show loading spinner and disable to prevent double clicks
  btn.classList.add("save-toggle-loading");
  btn.disabled = true;

  let result;
  try {
    result = await asyncFn();
  } catch (err) {
    btn.classList.remove("save-toggle-loading");
    btn.classList.remove("save-toggle-saved");
    btn.disabled = false;
    btn.innerHTML = idleHtml;
    throw err;
  }

  // Immediately display saved state without delaying the caller/modal close
  btn.classList.remove("save-toggle-loading");
  btn.classList.add("save-toggle-saved");
  btn.innerHTML = `<span class="save-toggle-check-icon">✓</span><span>${esc(savedLabel)}</span>`;

  // Asynchronously restore idle button state in the background
  setTimeout(() => {
    try {
      if (document.body && document.body.contains(btn)) {
        btn.classList.remove("save-toggle-saved");
        btn.disabled = false;
        btn.innerHTML = idleHtml;
      }
    } catch (_) {}
  }, opts.successDuration ?? 400);

  return result;
}

async function runWithButtonLoading(btn, fn, minMs = 180) {
  if (btn) btn.classList.add("btn-loading");
  try {
    const fnPromise = (async () => fn())();
    const delayPromise = new Promise(resolve => setTimeout(resolve, minMs));
    const [res] = await Promise.all([fnPromise, delayPromise]);
    return res;
  } finally {
    if (btn) btn.classList.remove("btn-loading");
  }
}

if (typeof window !== "undefined") {
  window.withSaveToggle = withSaveToggle;
  window.runWithButtonLoading = runWithButtonLoading;

  // Concept 2: Apple Executive Liquid Touch Ripple on button presses (non-blocking)
  document.addEventListener("pointerdown", e => {
    const btn = e.target.closest(".btn, button, .gl-sub-btn, .gl-c3-btn-select, .metric.clickable");
    if (!btn || btn.disabled || btn.classList.contains("no-ripple")) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    requestAnimationFrame(() => {
      if (!btn.isConnected) return;
      const rect = btn.getBoundingClientRect();
      const circle = document.createElement("span");
      circle.className = "gl-apple-ripple";
      const diameter = Math.max(rect.width, rect.height);
      const radius = diameter / 2;
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${clientX - rect.left - radius}px`;
      circle.style.top = `${clientY - rect.top - radius}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 400);
    });
  }, { passive: true });
}

// Client-side cache for rarely changing data (plans, trainers, gym settings)
const clientCache = {
  plans: { data: null, expiresAt: 0 },
  trainers: { data: null, expiresAt: 0 }
};

async function getCachedPlans(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && clientCache.plans.data && clientCache.plans.expiresAt > now) {
    return clientCache.plans.data;
  }
  try {
    const res = await api("/api/plans");
    clientCache.plans.data = res.items || [];
    clientCache.plans.expiresAt = now + 180000; // 3 minute TTL
    return clientCache.plans.data;
  } catch (err) {
    return clientCache.plans.data || [];
  }
}

async function getCachedTrainers(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && clientCache.trainers.data && clientCache.trainers.expiresAt > now) {
    return clientCache.trainers.data;
  }
  try {
    const res = await api("/api/trainers");
    clientCache.trainers.data = res.items || [];
    clientCache.trainers.expiresAt = now + 180000; // 3 minute TTL
    return clientCache.trainers.data;
  } catch (err) {
    return clientCache.trainers.data || [];
  }
}

function invalidatePlansCache() {
  clientCache.plans.data = null;
  clientCache.plans.expiresAt = 0;
}

function invalidateTrainersCache() {
  clientCache.trainers.data = null;
  clientCache.trainers.expiresAt = 0;
}

const state = {
  user: null,
  page: "dashboard",
  members: [],
  memberFilters: { q: "", status: "all", sortBy: "created_at", sortOrder: "desc", page: 1, limit: 15 },
  memberDirectory: null,
  plans: [],
  payments: [],
  attendance: [],
  attendanceCountToday: 0,
  attendanceFilters: { from: "", to: "", q: "" },
  absentMembers: [],
  absentTotal: 0,
  absentFilterDays: 7,
  absentFilterQ: "",
  trials: [],
  trialStats: null,
  trialFilters: { from: "", to: "", q: "", status: "all" },
  dashboard: null,
  adminGyms: [],
  adminSelectedGymIds: [],
  adminGymSearch: "",
  adminGymFilterStatus: "all",
  adminGymPage: 1,
  adminGymPageSize: 15,
  adminCoupons: [],
  adminCouponSearch: "",
  search: "",
  historyResults: null,
  operations: null,
  expenses: [],
  assignments: [],
  invoices: [],
  publicProfile: null,
  trainers: [],
  publicGyms: [],
  publicGymsPagination: null,
  publicGymsSearch: "",
  publicGymsLoading: false,
  shop: {
    billing: null,
    products: [],
    cart: [],
    lastPaymentMethod: "upi",
    activeTab: "billing",
    customAmount: "",
    customLabel: "",
    memberSearch: "",
    selectedMember: null,
    lastSale: null,
    undoTimer: null,
    undoSecondsLeft: 0,
    receiptModalData: null
  }
};

function validateClientInstagram(input) {
  if (input == null) return null;
  let handle = String(input).trim();
  if (handle.startsWith("@")) {
    handle = handle.slice(1);
  }
  if (!handle) return null;
  if (handle.includes("/") || handle.includes("http://") || handle.includes("https://") || handle.includes("instagram.com")) {
    throw new Error("Instagram handle cannot be a website URL. Enter only the username (e.g. 'gym_fit').");
  }
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) {
    throw new Error("Instagram handle must be 1-30 characters containing only letters, numbers, periods, and underscores.");
  }
  return handle;
}

function clearSensitiveClientData() {
  state.user = null;
  state.members = [];
  state.memberDirectory = null;
  state.plans = [];
  state.payments = [];
  state.attendance = [];
  state.attendanceCountToday = 0;
  state.trials = [];
  state.trialStats = null;
  state.dashboard = null;
  state.adminGyms = [];
  state.adminSelectedGymIds = [];
  state.adminCoupons = [];
  state.adminCouponSearch = "";
  state.historyResults = null;
  state.operations = null;
  state.expenses = [];
  state.assignments = [];
  state.invoices = [];
  state.publicProfile = null;
  state.trainers = [];
  try { sessionStorage.clear(); } catch {}
  try { localStorage.clear(); } catch {}
}

const titles = {
  dashboard: "Overview",
  subscription: "Subscription & Plan",
  trials: "Trial Customers",
  members: "All Members",
  plans: "Membership plans",
  payments: "Fees & Payments",
  shop: "Gym Shop",
  trainers: "Trainers",
  "website-settings": "Website settings",
  "monthly-collections": "Monthly Collections",
  "owner-controls": "Data & ownership",
  "account-security": "Account & Security",
  "super-admin": "Super Admin",
  "member-history": "History lookup",
  "business-suite": "Business suite"
};

const icons = {
  dashboard: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
  subscription: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>`,
  trials: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg>`,
  members: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  plans: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>`,
  payments: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
  shop: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  trainers: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>`,
  "website-settings": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
  "monthly-collections": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  "owner-controls": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
  "account-security": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  "super-admin": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
  "member-history": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  "business-suite": `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`
};

const LEGAL_PAGES = ["about", "contact", "privacy", "terms", "data-deletion", "cookies", "faq"];

const OWNER_ONLY_PAGES = [
  "subscription",
  "trials",
  "plans",
  "payments",
  "trainers",
  "website-settings",
  "monthly-collections"
];

const demoAllowedPages = ["dashboard", "members", "payments", "shop", "trainers", "gyms"];

const ROLE_MENU_CONFIG = {
  super_admin: [
    "dashboard",
    "members",
    "member-history",
    "business-suite",
    "owner-controls",
    "super-admin"
  ],
  gym_owner: [
    "dashboard",
    "subscription",
    "trials",
    "members",
    "plans",
    "payments",
    "shop",
    "trainers",
    "website-settings",
    "monthly-collections",
    "owner-controls",
    "account-security",
    "member-history",
    "business-suite"
  ],
  receptionist: [
    "dashboard",
    "members",
    "payments",
    "shop"
  ],
  demo: demoAllowedPages
};

function getMenuPagesForUser(user) {
  if (!user) return [];
  if (user.role === "super_admin") return ROLE_MENU_CONFIG.super_admin;
  if (user.role === "demo") return ROLE_MENU_CONFIG.demo.filter(p => titles[p]);
  if (user.role === "receptionist") return ROLE_MENU_CONFIG.receptionist;
  if (user.gymStatus === "suspended") return ["owner-controls", "account-security"];
  return ROLE_MENU_CONFIG.gym_owner;
}


let _authCheckPromise = null;
async function handleUnauthorizedResponse() {
  if (!state.user || _authCheckPromise) return _authCheckPromise;
  _authCheckPromise = (async () => {
    try {
      const meRes = await fetch("/api/auth/me", { credentials: "include", headers: { "content-type": "application/json" } });
      if (meRes.status === 401) {
        state.user = null;
        try { sessionStorage.removeItem("gl_active_page"); } catch {}
        state.page = "login";
        render();
        toast("Your session has expired. Please log in again.", true);
      }
    } catch {}
    finally {
      _authCheckPromise = null;
    }
  })();
  return _authCheckPromise;
}

async function api(path, options={}) {
  const res = await fetch(path,{credentials:"include",...options,headers:{"content-type":"application/json",...(options.headers||{})}});
  const data = await res.json().catch(()=>({error:"Unexpected server response."}));
  if (!res.ok) {
    if (res.status===401 && !path.startsWith("/api/auth/") && !path.startsWith("/api/admin/") && !path.startsWith("/api/super-admin/")) {
      handleUnauthorizedResponse().catch(() => {});
    }
    if (res.status === 402) {
      if (window.GLSub && typeof window.GLSub.showExpired === "function") {
        window.GLSub.showExpired({
          members: data.totalMembers || state.dashboard?.totalMembers || 0,
          isOwner: state.user?.role === "gym_owner" || state.user?.role === "owner",
          exportUrl: data.exportUrl || "/api/owner/export"
        });
      }
    }
    const err = new Error(data.error || "Request failed.");
    err.status = res.status;
    err.duplicate = !!data.duplicate;
    err.expired = !!data.expired;
    err.paused = !!data.paused;
    err.notFound = !!data.notFound;
    err.memberId = data.memberId;
    err.data = data;
    throw err;
  }
  return data;
}

function toast(message, error=false) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast" + (error ? " error" : "");
  el.style.zIndex = "99999";
  el.textContent = message;
  document.body.append(el);
  setTimeout(() => el.remove(), 3500);
}

// PWA Network Status Listeners
window.addEventListener("offline", () => {
  let banner = document.getElementById("pwa-offline-indicator");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "pwa-offline-indicator";
    banner.className = "pwa-offline-banner";
    banner.innerHTML = `<span>📡 You are offline. Cached views are accessible; server changes will sync when connected.</span>`;
    document.body.prepend(banner);
  }
  toast("You are currently offline.", true);
});

window.addEventListener("online", () => {
  document.getElementById("pwa-offline-indicator")?.remove();
  toast("✓ Reconnected to network!");
  if (state.user) {
    loadData().then(renderPage).catch(() => {});
  }
});

async function handleSubscribe(plan, buttonEl) {
  if (!state.user) {
    try { sessionStorage.setItem('gl_chosen_plan', plan); } catch {}
    window.location.href = '/login';
    return;
  }
  if (state.user.role === 'receptionist' || state.user.role === 'staff') {
    alert('Only gym owners can manage the subscription plan. Please ask the gym owner to log in.');
    return;
  }
  let originalHtml = "";
  if (buttonEl) {
    originalHtml = buttonEl.innerHTML;
    buttonEl.disabled = true;
    buttonEl.innerHTML = `<span>Connecting to Cashfree...</span>`;
  }
  try {
    const res = await api('/api/subscription/create-session', {
      method: 'POST',
      body: JSON.stringify({ plan: plan })
    });
    if (!res.ok) {
      alert(res.error || 'Failed to initialize subscription payment.');
      return;
    }
    if (res.payment_session_id) {
      const isProd = res.environment === 'production';
      const startCheckout = function() {
        try {
          if (window.Cashfree) {
            const cf = window.Cashfree({ mode: isProd ? 'production' : 'sandbox' });
            cf.checkout({ paymentSessionId: res.payment_session_id, redirectTarget: '_modal' })
              .then(function(result) {
                if (result && result.error) {
                  console.log("Cashfree checkout status/closed:", result.error);
                  if (result.error.message && result.error.message !== "User closed the popup") {
                    if (typeof toast === "function") toast("Payment issue: " + result.error.message, true);
                    else alert("Payment issue: " + result.error.message);
                  }
                }
                if (result && result.paymentDetails) {
                  if (typeof toast === "function") toast("Payment received! Updating subscription...", false);
                  setTimeout(() => window.location.reload(), 1500);
                }
              }).catch(function(err) {
                console.warn("Cashfree checkout error:", err);
              });
          } else {
            alert('Cashfree SDK is not available. Please refresh the page and try again.');
          }
        } catch (e) {
          console.error("Cashfree checkout error:", e);
          alert('Cashfree checkout error: ' + e.message);
        }
      };
      if (window.Cashfree) {
        startCheckout();
      } else {
        const s = document.createElement('script');
        s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
        s.onload = startCheckout;
        s.onerror = function() {
          alert('Could not load payment gateway SDK. Please check your internet connection.');
        };
        document.head.appendChild(s);
      }
    } else {
      alert(`Payment session created for ${plan} (₹${res.amount}). Order ID: ${res.order_id}`);
    }
  } catch (err) {
    alert('Subscription error: ' + (err.message || 'Please check your connection and try again.'));
  } finally {
    if (buttonEl) {
      buttonEl.disabled = false;
      buttonEl.innerHTML = originalHtml;
    }
  }
}
window.handleSubscribe = handleSubscribe;

function brand() {
  return `<a class="brand" href="/" data-action="home" aria-label="GymLedger logo"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="160" height="42" loading="eager" decoding="async"></picture></a>`;
}

const SOLUTIONS_POPUP_DATA = [
  {
    id: "member-crm",
    icon: "♙",
    title: "Member CRM",
    description: "Keep a complete profile for every member: join date, phone, emergency details, and assigned plan.",
    bullets: [
      "Search by name, Member ID, or phone",
      "Filter active, paused, or suspended members",
      "See visits, address, and receipts on one profile"
    ]
  },
  {
    id: "qr-attendance",
    icon: "✓",
    title: "QR Attendance",
    description: "Receptionists type or scan a Member ID and press Enter.",
    bullets: [
      "Check-in and check-out times come from the server",
      "Safeguards prevent duplicate same-day entries",
      "Alert when an expired or paused member tries to enter"
    ]
  },
  {
    id: "tv-checkin",
    icon: "📺",
    title: "TV Check-In Kiosk",
    description: "No front-desk PC? Turn any Android TV into a hands-free self check-in station.",
    bullets: [
      "Dynamic auto-refreshing QR code with 10-foot large display",
      "Members scan with phone camera & verify in under 3 seconds",
      "Instant welcome chime, status verification, and live workout feed"
    ]
  },
  {
    id: "fee-collection",
    icon: "₹",
    title: "Fee Collection",
    description: "Record every payment exactly, in rupees and paise.",
    bullets: [
      "Cash, UPI, and bank transfer",
      "Paid, pending, and overdue amounts for each member",
      "Single-use digital receipt links and a monthly collections view"
    ]
  },
  {
    id: "gym-directory",
    icon: "📍",
    title: "Gym Directory",
    description: "A verified public directory of gyms, fitness studios, and clubs powered by GymLedger across India.",
    bullets: [
      "Browse verified gyms with location, address, and facility details",
      "Search by city, neighborhood, or detect gyms within 5–25 km",
      "Connect directly with gym front desks via phone or WhatsApp"
    ]
  },
  {
    id: "live-capacity",
    icon: "⚡",
    title: "Live Capacity",
    description: "Shows how many members are actively working out inside the gym right now.",
    bullets: [
      "Live headcount updates automatically with every receptionist check-in",
      "Prevents equipment overcrowding during peak morning and evening hours",
      "Server-verified timestamps ensure reliable, tamper-free attendance"
    ]
  }
];

let lastActiveSolutionTrigger = null;

function openSolutionModal(id, triggerEl) {
  const modal = document.getElementById(id);
  if (!modal || !modal.classList.contains("solution-modal-backdrop")) return;

  closeSolutionModal(false);

  lastActiveSolutionTrigger = triggerEl || document.querySelector(`[data-solution="${id}"]`) || document.activeElement;
  modal.classList.add("open");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  if (window.location.hash !== "#" + id) {
    try {
      history.pushState(null, "", "#" + id);
    } catch {}
  }

  requestAnimationFrame(() => {
    const focusable = modal.querySelector(".solution-modal-close") || modal.querySelector("a, button, [tabindex]:not([tabindex='-1'])");
    if (focusable) focusable.focus();
  });
}

function closeSolutionModal(restoreHash = true) {
  const openModal = document.querySelector(".solution-modal-backdrop.open");
  if (!openModal) return;

  openModal.classList.remove("open");
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";

  if (restoreHash) {
    const currentHash = window.location.hash.replace(/^#/, "");
    if (SOLUTIONS_POPUP_DATA.some(s => s.id === currentHash)) {
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {}
    }
  }

  if (lastActiveSolutionTrigger && typeof lastActiveSolutionTrigger.focus === "function") {
    lastActiveSolutionTrigger.focus();
    lastActiveSolutionTrigger = null;
  }
}

function checkInitialSolutionHash() {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash || hash === "qr-attendance") return;
  const match = SOLUTIONS_POPUP_DATA.find(s => s.id === hash);
  if (match) {
    const trigger = document.querySelector(`[data-solution="${match.id}"]`);
    openSolutionModal(match.id, trigger);
  }
}

window.addEventListener("hashchange", () => {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "qr-attendance") {
    closeSolutionModal(false);
    const target = document.getElementById("qr-attendance");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
    return;
  }
  const match = SOLUTIONS_POPUP_DATA.find(s => s.id === hash);
  if (match) {
    const trigger = document.querySelector(`[data-solution="${match.id}"]`);
    openSolutionModal(match.id, trigger);
  } else {
    closeSolutionModal(false);
  }
});

function siteFooter() {
  return `
    <footer class="site-footer-v2">
      <div class="site-footer-card">
        <div class="site-footer-main">
          <div class="site-footer-left">
            <div class="site-footer-brand-wrap">
              ${brand()}
            </div>

            <div class="site-footer-newsletter">
              <h3 class="site-footer-newsletter-title">Stay in the loop.</h3>
              <form class="site-footer-form" id="footer-newsletter-form" onsubmit="event.preventDefault(); var btn=this.querySelector('.site-footer-btn'), inp=this.querySelector('.site-footer-input'), msg=document.getElementById('footer-newsletter-msg'); if(inp && inp.value && inp.checkValidity()){ btn.textContent='Subscribed ✓'; btn.style.background='var(--accent-deep)'; inp.disabled=true; if(msg){ msg.style.display='block'; } setTimeout(function(){ btn.textContent='Subscribe'; btn.style.background=''; inp.disabled=false; inp.value=''; if(msg) msg.style.display='none'; }, 4000); }">
                <input
                  type="email"
                  class="site-footer-input"
                  placeholder="Enter your email"
                  required
                  aria-label="Email address for GymLedger newsletter"
                />
                <button type="submit" class="site-footer-btn">
                  Subscribe
                </button>
              </form>
              <div id="footer-newsletter-msg" class="site-footer-msg">✓ You're on the list! We'll keep you posted.</div>
              <p class="site-footer-subtext">
                By subscribing you agree to our <a href="/terms" data-page="terms">Terms &amp; Conditions</a> and <a href="/privacy" data-page="privacy">Privacy Policy</a>. You can unsubscribe at any time.
              </p>
            </div>
          </div>

          <div class="site-footer-links-grid">
            <div class="site-footer-group">
              <h4>Company</h4>
              <ul>
                <li><a href="/about" data-page="about">About Us</a></li>
                <li><a href="/pricing">Pricing Plans</a></li>
                <li><a href="/features">Features</a></li>
                <li><a href="/contact" data-page="contact">Contact</a></li>
                <li><a href="/login" data-action="login">Owner Login</a></li>
              </ul>
            </div>

            <div class="site-footer-group">
              <h4>Legal</h4>
              <ul class="legal-footer-links">
                <li><a href="/privacy" data-page="privacy">Privacy Policy</a></li>
                <li><a href="/terms" data-page="terms">Terms of Service</a></li>
                <li><a href="/cookies" data-page="cookies">Cookie Policy</a></li>
                <li><a href="/data-deletion" data-page="data-deletion">Data Deletion</a></li>
                <li><a href="/privacy" data-page="privacy">Security &amp; D1</a></li>
              </ul>
            </div>

            <div class="site-footer-group">
              <h4>Social &amp; Help</h4>
              <ul>
                <li>
                  <a href="https://www.instagram.com/gymledgeronline/" target="_blank" rel="me noopener" class="site-footer-social-link" style="display:inline-flex;align-items:center;gap:7px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:#E1306C;flex-shrink:0;">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                    <span>Instagram</span>
                  </a>
                </li>
                <li>
                  <a href="https://wa.me/919796373449" target="_blank" rel="noopener noreferrer" class="site-footer-social-link" style="display:inline-flex;align-items:center;gap:7px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:#25D366;flex-shrink:0;">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    </svg>
                    <span>WhatsApp Support</span>
                  </a>
                </li>
                <li>
                  <a href="/contact" data-page="contact" class="link-email" style="display:inline-flex;align-items:center;gap:7px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">
                      <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                    </svg>
                    <span>Contact Support</span>
                  </a>
                </li>
                <li><a href="/gyms">Community Gyms</a></li>
                <li><a href="/contact" data-page="contact">Emergency Backup</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="site-footer-bottom-bar">
          <div class="site-footer-bottom-links">
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms</a>
            <a href="/cookies">Cookies</a>
            <a href="/data-deletion">Data Deletion</a>
          </div>


          <p class="site-footer-bottom-operator">Owned and operated by <a href="https://instagram.com/abhimxnyus" target="_blank" style="text-decoration: underline; font-weight: bold;">@abhimxnyus</a> and <a href="https://instagram.com/repsbeforememes" target="_blank" style="text-decoration: underline; font-weight: bold;">@repsbeforememes</a></p>
          <p class="site-footer-bottom-copyright">© ${new Date().getFullYear()} GymLedger. All rights reserved.</p>


        </div>
      </div>

      <!-- Solutions Popups (Modals) -->
      ${SOLUTIONS_POPUP_DATA.map(item => `
        <div class="solution-modal-backdrop" id="${esc(item.id)}" role="dialog" aria-modal="true" aria-labelledby="sol-title-${esc(item.id)}" aria-describedby="sol-desc-${esc(item.id)}">
          <div class="solution-modal-dialog">
            <div class="solution-modal-handle" aria-hidden="true"></div>
            <div class="solution-modal-header">
              <div class="solution-modal-header-left">
                <div class="solution-modal-icon" aria-hidden="true">${item.icon}</div>
                <h3 class="solution-modal-title" id="sol-title-${esc(item.id)}">${esc(item.title)}</h3>
              </div>
              <a href="#" class="solution-modal-close" data-close-solution aria-label="Close ${esc(item.title)} popup">✕</a>
            </div>
            <p class="solution-modal-desc" id="sol-desc-${esc(item.id)}">${esc(item.description)}</p>
            <ul class="solution-modal-bullets">
              ${item.bullets.map(b => `
                <li class="solution-modal-bullet-item">
                  <span class="solution-modal-bullet-icon" aria-hidden="true">✓</span>
                  <span>${esc(b)}</span>
                </li>
              `).join("")}
            </ul>
            <a href="${state.user ? '#dashboard' : '/login'}" class="btn btn-primary solution-modal-cta" data-action="${state.user ? 'dashboard' : 'login'}">
              ${state.user ? 'Log in to Workspace ↗' : 'Owner Login ↗'}
            </a>
          </div>
        </div>
      `).join("")}
    </footer>
  `;
}

function legalFooter() {
  return `
    <footer class="legal-footer">
      <div class="legal-footer-links">
        <a href="/" data-action="home">Home</a>
        <a href="/about" data-page="about">About</a>
        <a href="/contact" data-page="contact">Contact</a>
        <a href="/privacy" data-page="privacy">Privacy Policy</a>
        <a href="/terms" data-page="terms">Terms</a>
        <a href="/cookies" data-page="cookies">Cookies</a>
        <a href="/data-deletion" data-page="data-deletion">Data Deletion</a>
        <a href="/blog">Blog</a>
        <a href="/gyms">Registered Gyms</a>
        <a href="/login" data-action="login">Owner Login</a>
      </div>
      <p style="margin-top:8px;font-size:12px;color:var(--text)">
        Owned and operated by <a href="https://instagram.com/abhimxnyus" target="_blank" style="color:inherit; text-decoration: underline; font-weight: bold;">@abhimxnyus</a> and <a href="https://instagram.com/repsbeforememes" target="_blank" style="color:inherit; text-decoration: underline; font-weight: bold;">@repsbeforememes</a>
      </p>
      <p style="margin-top:4px">
        © ${new Date().getFullYear()} GymLedger · Developer & Technical Support: <a href="/contact" data-page="contact" class="link-email">Contact Support</a>
      </p>
    </footer>
  `;
}

// ============================================================================
// WHATSAPP INTEGRATION CONFIG
// PLACEHOLDER: Set your official WhatsApp support number (with country code)
// and default pre-filled message below.
// ============================================================================
const WHATSAPP_CONFIG = {
  phone: "919796373449", // <-- [PLACEHOLDER_WHATSAPP_PHONE]: Replace with your official WhatsApp number
  defaultMessage: "Hi GymLedger, I am a gym owner interested in the 30-day free trial."
};

function landing() {
  const isHome = (state.page === 'home' || state.page === 'landing');
  const currentPath = window.location.pathname.replace(/^\/+|\/+$/g,'');
  const isAbout = currentPath === 'about' || state.page === 'about';
  const isContact = currentPath === 'contact' || state.page === 'contact';
  const moreActive = isAbout || isContact;

  // Dynamic daily stats: increment counters from anchor date (Nov 18, 2026)
  const _statAnchor = new Date("2026-11-18T00:00:00+05:30").getTime();
  const _daysPassed = Math.max(0, Math.floor((Date.now() - _statAnchor) / (1000 * 60 * 60 * 24)));
  const statMembers = 564 + _daysPassed;
  const statCheckins = 455 + Math.floor(_daysPassed * 0.5);
  const statReceipts = 773 + _daysPassed;

  function navHref(anchor) {
    return (isHome || !state.user) ? anchor : ('/' + anchor);
  }

  return `
    <a href="#main-content" class="skip-to-content">Skip to content</a>
    <header class="site-header" id="site-header" role="banner">
      <div class="site-header-inner">

        <!-- LEFT: Logo -->
        <a href="/" id="gl-slot" data-action="home" aria-label="GymLedger home" style="display:block;width:136px">
          <span class="gl-logo gl-live" role="img" aria-label="GymLedger logo">
            <i class="gl-layer gl-l"></i><i class="gl-layer gl-r"></i><i class="gl-layer gl-c"></i><i class="gl-layer gl-w"></i>
          </span>
        </a>

        <!-- RIGHT: Navigation & Actions grouped on the right -->
        <div class="site-header-right">
          <nav class="site-nav" aria-label="Main">
            <!-- Product dropdown -->
            <div class="site-nav-more-wrap">
              <button class="site-nav-more-btn" id="site-nav-product-btn"
                aria-haspopup="menu" aria-expanded="false" aria-controls="site-nav-product-panel"
                type="button">
                Product <span class="more-chevron" aria-hidden="true">▾</span>
              </button>
              <div class="site-nav-more-panel" id="site-nav-product-panel" role="menu" aria-label="Product navigation">
                <a class="site-nav-more-item" href="${navHref('#how-it-works')}" role="menuitem" tabindex="-1">
                  <span class="more-item-title">How It Works</span>
                  <span class="more-item-desc">3-minute setup for your gym</span>
                </a>
                <a class="site-nav-more-item" href="${navHref('#qr-attendance')}" role="menuitem" tabindex="-1">
                  <span class="more-item-title">QR Attendance</span>
                  <span class="more-item-desc">Fast pass check-ins without queues</span>
                </a>
                <a class="site-nav-more-item" href="${navHref('#tv-checkin')}" role="menuitem" tabindex="-1">
                  <span class="more-item-title">TV Check-In Kiosk</span>
                  <span class="more-item-desc">Hands-free Android TV reception</span>
                </a>
                <a class="site-nav-more-item" href="${navHref('#check-membership')}" role="menuitem" tabindex="-1">
                  <span class="more-item-title">Check Membership</span>
                  <span class="more-item-desc">Look up your plan and expiry date</span>
                </a>
              </div>
            </div>

            <a href="/pricing" class="site-nav-link" data-nav-pricing>Pricing</a>
            <a href="/gyms" class="site-nav-link" data-action="gyms">Directory</a>

            <!-- Resources dropdown -->
            <div class="site-nav-more-wrap">
              <button class="site-nav-more-btn${moreActive ? ' active' : ''}" id="site-nav-more-btn"
                aria-haspopup="menu" aria-expanded="false" aria-controls="site-nav-more-panel"
                type="button">
                Resources <span class="more-chevron" aria-hidden="true">▾</span>
              </button>
              <div class="site-nav-more-panel" id="site-nav-more-panel" role="menu" aria-label="Resources navigation">
                <a class="site-nav-more-item" href="${navHref('#faq')}" role="menuitem" tabindex="-1">
                  <span class="more-item-title">FAQ</span>
                  <span class="more-item-desc">Common questions answered</span>
                </a>
                <a class="site-nav-more-item" href="/blog" role="menuitem" tabindex="-1">
                  <span class="more-item-title">Blog &amp; Guides</span>
                  <span class="more-item-desc">Gym SOPs, GST &amp; retention tips</span>
                </a>
                <a class="site-nav-more-item${isAbout ? ' current' : ''}" href="/about" data-page="about" role="menuitem" tabindex="-1">
                  <span class="more-item-title">About</span>
                  <span class="more-item-desc">Who builds GymLedger and why</span>
                </a>
                <a class="site-nav-more-item${isContact ? ' current' : ''}" href="/contact" data-page="contact" role="menuitem" tabindex="-1">
                  <span class="more-item-title">Support</span>
                  <span class="more-item-desc">Get help or contact the team</span>
                </a>
              </div>
            </div>
          </nav>

          <!-- Nav Actions (Primary: Start Free Trial, Secondary: Owner Login) & Mobile Hamburger -->
          <div class="site-header-actions" style="display:flex;align-items:center;gap:10px;">
            ${renderHeaderToggles()}
            ${state.user ? `
              <button class="btn btn-primary site-login-btn" data-action="dashboard">Workspace ↗</button>
            ` : `
              <a href="/login" class="site-login-ghost" data-action="login">Owner Login</a>
              <button class="btn btn-primary site-nav-trial-btn site-trial-shine" data-action="request-account" data-gl-trial>Start Free Trial ↗</button>
            `}
            <!-- Mobile hamburger -->
            <button class="site-hamburger" id="site-hamburger"
              aria-label="Open menu" aria-expanded="false" aria-controls="site-mobile-panel"
              type="button">
              <span class="hamburger-bar"></span>
              <span class="hamburger-bar"></span>
              <span class="hamburger-bar"></span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile full-screen panel -->
    <div class="site-mobile-panel" id="site-mobile-panel" role="dialog" aria-modal="true" aria-label="Navigation menu" aria-hidden="true">
      <div class="mobile-panel-inner">
        <div class="mobile-panel-section">
          <span class="mobile-section-label">EXPLORE</span>
          <a class="mobile-nav-row" href="${navHref('#how-it-works')}"><span>How It Works</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="${navHref('#qr-attendance')}"><span>QR Attendance</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="${navHref('#tv-checkin')}"><span>TV Check-In Kiosk</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="/pricing" data-nav-pricing><span>Pricing</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="${navHref('#faq')}"><span>FAQ</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="/gyms" data-action="gyms"><span>Gym Directory</span><span class="mobile-row-arrow">→</span></a>
        </div>
        <div class="mobile-panel-divider"></div>
        <div class="mobile-panel-section">
          <span class="mobile-section-label">MORE</span>
          <a class="mobile-nav-row${isAbout ? ' current' : ''}" href="/about" data-page="about"><span>About</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row${isContact ? ' current' : ''}" href="/contact" data-page="contact"><span>Support</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="${navHref('#check-membership')}"><span>Check Membership</span><span class="mobile-row-arrow">→</span></a>
        </div>
        <div class="mobile-panel-footer">
          ${state.user ? `
            <button class="btn btn-primary mobile-login-btn" data-action="dashboard" style="width:100%;">Workspace ↗</button>
          ` : `
            <button class="btn btn-primary mobile-trial-btn" data-action="request-account" data-gl-trial style="width:100%;margin-bottom:8px;padding:12px;font-size:14px;font-weight:700;">Start Free Trial ↗</button>
            <a href="/login" class="btn btn-outline mobile-login-btn" data-action="login" style="width:100%;margin-bottom:8px;text-align:center;border:1px solid rgba(125,255,0,0.35);color:#e2ebe3;padding:10px;font-size:13px;display:block;box-sizing:border-box;border-radius:10px;">Owner Login ↗</a>
          `}
        </div>
      </div>
    </div>

    <main id="main-content">
      <section class="gl-hero" id="home">
        <div class="gl-hero-inner">
          <div class="gl-hero-badge">
            <span class="gl-hero-badge-dot" aria-hidden="true"></span>
            <span>Built for Indian Gyms · No App Needed</span>
          </div>

          <h1>Run Your Gym.<em>Not Your Paperwork.</em></h1>
          <p class="gl-hero-sub">
            Stop chasing overdue fees and messy registers. Automate member renewals, rapid QR check-ins, and instant WhatsApp receipts from day one.
          </p>

          <div class="gl-hero-ctas">
            <button type="button" class="gl-hero-pri" data-action="request-account" data-gl-trial>Start Free Trial ↗</button>
            <a href="/features#demo" class="gl-hero-sec">Watch Demo ▶</a>
          </div>

          <div class="gl-hero-trust">
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8dfa04" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> No app download needed</span>
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8dfa04" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> Android TV check-in kiosk</span>
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8dfa04" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> Hindi + English support</span>
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8dfa04" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> Automated WhatsApp reminders</span>
          </div>

          <div class="gl-hero-stage" aria-hidden="true">
            <div class="gl-hero-frame">
              <div class="gl-hero-frame-top">
                <div class="gl-hero-frame-dots"><i></i><i></i><i></i><span style="margin-left:8px;font-weight:600;color:#c3cdc6">GymLedger · Live Front Desk</span></div>
                <span class="gl-hero-live-pill"><span class="gl-hero-badge-dot"></span>QR Attendance Active</span>
              </div>
              <div class="gl-hero-kpis">
                <div class="gl-hero-kpi">
                  <small>Today's Check-Ins</small>
                  <b>43</b>
                  <span>Sub-second QR scan</span>
                </div>
                <div class="gl-hero-kpi">
                  <small>Collected Today</small>
                  <b>₹18,400</b>
                  <span>WhatsApp receipts sent</span>
                </div>
                <div class="gl-hero-kpi">
                  <small>Expiring in 3 Days</small>
                  <b>3</b>
                  <span>Auto-reminders queued</span>
                </div>
              </div>
              <div class="gl-hero-feed">
                <div class="gl-hero-feed-user">
                  <div class="gl-hero-av">AS</div>
                  <div class="gl-hero-feed-meta">
                    <b>Aarav Sharma · GL-0148</b>
                    <small>Quarterly Plan · Valid till 14 Jan 2027</small>
                  </div>
                </div>
                <div class="gl-hero-feed-tags">
                  <span class="gl-hero-tag-ok">Checked in ✓ (0.4s)</span>
                  <span class="gl-hero-tag-muted">WhatsApp Pass Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 1. "Trusted by" logo strip directly below hero -->
      ${renderTrustedBySection()}

      <!-- GL3D START: Stats / Numbers Section -->
      <section class="gl3d-stats-wrap" aria-label="GymLedger in numbers">
        <style>
          .gl3d-stats-wrap{max-width:1200px;margin:16px auto 32px;padding:36px 20px;border-top:1px solid #142412;border-bottom:1px solid #142412;box-sizing:border-box}
          .gl3d-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;text-align:center}
          .gl3d-stats b{display:block;font-size:clamp(34px,5vw,52px);color:#7dff00;font-weight:800;letter-spacing:-1px;line-height:1.1}
          .gl3d-stats span{color:#9aa59a;font-size:14px;margin-top:8px;display:block}
          @media(max-width:680px){.gl3d-stats{grid-template-columns:1fr;gap:26px}.gl3d-stats-wrap{padding:28px 16px}}
        </style>
        <div class="gl3d-stats">
          <div><b class="gl3d-counter" data-base="564" data-rate="1" data-to="${statMembers}" data-suf="">${statMembers}</b><span>Active members</span></div>
          <div><b class="gl3d-counter" data-base="455" data-rate="0.5" data-to="${statCheckins}" data-suf="+">${statCheckins}+</b><span>Check-ins done</span></div>
          <div><b class="gl3d-counter" data-base="773" data-rate="1" data-to="${statReceipts}" data-suf="+">${statReceipts}+</b><span>Receipts sent</span></div>
        </div>
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3C/svg%3E" style="display:none" alt="" onload="(function(){var nums=document.querySelectorAll('.gl3d-counter');if(!nums.length)return;var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var anc=new Date('2026-11-18T00:00:00+05:30').getTime();var d=Math.max(0,Math.floor((Date.now()-anc)/86400000));function run(el){if(el.__gl_ran)return;el.__gl_ran=true;var b=el.dataset.base?+el.dataset.base:null,r=el.dataset.rate?+el.dataset.rate:1;var to=b!==null?(b+Math.floor(d*r)):(+el.dataset.to||0),suf=el.dataset.suf||'',t0=null;if(still){el.textContent=to.toLocaleString('en-IN')+suf;return;}function st(t){if(!t0)t0=t;var p=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString('en-IN')+(p===1?suf:'');if(p<1)requestAnimationFrame(st);}requestAnimationFrame(st);}if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target);}});},{threshold:.3});nums.forEach(function(n){io.observe(n);});}else{nums.forEach(run);}})()">
      </section>
      <!-- GL3D END: Stats / Numbers Section -->













      <!-- Public Membership Status Lookup -->
      <section class="mc-sec" id="check-membership" aria-labelledby="mc-heading">
        <div class="mc-grid">
          <div>
            <h2 id="mc-heading">Check your membership</h2>
            <p class="mc-desc">Enter your 4-digit Gym ID (like 0007) or your Member ID to see your plan status and expiry date.</p>
            <form id="public-membership-form" class="mc-row" novalidate>
              <input
                type="text"
                id="public-member-id-input"
                name="memberCode"
                class="mc-input"
                placeholder="Gym ID or Member ID, e.g. 0007"
                aria-label="Gym ID or Member ID"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                maxlength="20"
              />
              <button type="submit" class="mc-pri" id="public-check-membership-btn">Check status</button>
            </form>
            <div class="mc-err" id="mc-err" role="alert"></div>
            <div id="mc-otp-wrap" aria-live="polite"></div>
            <div class="mc-stats" aria-live="polite">
              <div class="mc-tile">
                <small>Days left</small>
                <div class="mc-ringw">
                  <svg viewBox="0 0 60 60" aria-hidden="true">
                    <circle cx="30" cy="30" r="26" stroke="#162216"/>
                    <circle id="mc-rg" cx="30" cy="30" r="26" stroke="#8dfa04" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="163.4" style="transition:stroke-dashoffset .9s,stroke .4s"/>
                  </svg>
                  <b id="mc-sd">—</b>
                </div>
              </div>
              <div class="mc-tile">
                <small>Plan status</small>
                <b id="mc-st" style="font-size:17px">—</b>
                <span id="mc-st-sub">verified online</span>
              </div>
              <div class="mc-tile">
                <small>Validity</small>
                <b id="mc-sl" style="font-size:16px">—</b>
                <span id="mc-sg">&nbsp;</span>
              </div>
            </div>
          </div>
          <div class="mc-stage">
            <div class="mc-cd" id="mc-cd" data-s="ok">
              <div class="mc-gl"></div>
              <div class="mc-ct">
                <span class="mc-brand">Gym<i>Ledger</i></span>
                <span class="mc-pill" id="mc-cp">Waiting for ID</span>
              </div>
              <div class="mc-cm">
                <div class="mc-qw is-blur" id="mc-cq"></div>
                <div>
                  <small>Gym</small>
                  <b id="mc-cn">Your gym here</b>
                  <small>Status</small>
                  <b id="mc-cpn" style="font-size:14px">Not checked yet</b>
                </div>
              </div>
              <div class="mc-cb">
                <div>
                  <small>Member ID</small>
                  <b id="mc-ci">GL-····</b>
                </div>
                <div style="text-align:right">
                  <small id="mc-cvl">Valid till</small>
                  <b id="mc-cv">--- --, ----</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Find Gyms Near Me -->
      <section class="gf-sec" id="find-gyms" aria-labelledby="gf-heading">
        <h2 id="gf-heading">Find gyms near me</h2>
        <p class="gf-desc">Find gyms within 5, 10 or 25 km of you, or search any neighborhood or city.</p>
        <div class="gf-ctl">
          <div class="gf-rl">Search radius
            <div class="gf-seg" role="group" aria-label="Search radius">
              <button type="button" aria-pressed="true" data-radius="5">5 km</button>
              <button type="button" aria-pressed="false" data-radius="10">10 km</button>
              <button type="button" aria-pressed="false" data-radius="25">25 km</button>
            </div>
          </div>
          <div class="gf-row" style="align-items:center">
            <button type="button" class="gf-pri" id="btn-gps-find-gyms">📍 Detect my location and search</button>
            <div class="gf-priv">🔒 Location is requested only when you tap this button. Your exact coordinates are never saved.</div>
          </div>
          <div class="gf-or">or search by neighborhood or city</div>
          <form id="manual-places-form" class="gf-row" novalidate>
            <input
              type="text"
              id="manual-places-input"
              class="gf-input"
              placeholder="e.g. Indiranagar, Bengaluru"
              aria-label="Neighborhood or city"
              maxlength="100"
              autocomplete="off"
            />
            <button type="submit" class="gf-sec-btn" id="btn-manual-search">Search gyms</button>
          </form>
          <div class="gf-err" id="gf-err" role="alert" style="margin:0"></div>
        </div>
        <div id="places-results-container" aria-live="polite"></div>
      </section>

      <!-- QR Attendance Section -->
      <section class="qrs-section" id="qr-attendance" aria-label="QR Attendance System">
        <h2 class="qrs-h2">QR attendance in 3 simple steps</h2>
        <p class="qrs-sub">No fingerprint scanner jams or paper registers. Members check in and out with one scan.</p>
        <div class="qrs-bar" aria-hidden="true"><span class="qrs-bar-fill" id="qrs-bar"></span></div>
        <div class="qrs-steps">

          <!-- Card 1: Register -->
          <div class="qrs-st" id="qrs-s1">
            <div class="qrs-num" aria-hidden="true">1</div>
            <h3>Register the member</h3>
            <p>Add a new member with their plan and phone number. GymLedger creates their permanent ID and an encrypted QR pass.</p>
            <div class="qrs-vis">
              <div class="qrs-field"><small>Name</small><b id="qrs-t1"></b></div>
              <div class="qrs-field"><small>Phone</small><b id="qrs-t2"></b></div>
              <div class="qrs-field"><small>Plan</small><b id="qrs-t3"></b></div>
              <div class="qrs-enroll" id="qrs-b1" aria-hidden="true">Enroll member</div>
              <div class="qrs-made" id="qrs-m1" aria-live="polite">✓ Member created · GL-0148<span>Encrypted QR pass generated</span></div>
            </div>
            <div class="qrs-chip">30-second enrollment</div>
          </div>

          <!-- Card 2: Pass sent -->
          <div class="qrs-st" id="qrs-s2">
            <div class="qrs-num" aria-hidden="true">2</div>
            <h3>The pass is sent automatically</h3>
            <p>Their personal QR entry pass arrives on email or WhatsApp. They save it to the phone home screen, with no app to download.</p>
            <div class="qrs-vis">
              <div class="qrs-wa" id="qrs-wa">
                <div class="qrs-wa-hd">Iron Pulse Gym</div>
                <div class="qrs-pass">
                  <div class="qrs-pass-qr" id="qrs-q2" aria-label="QR pass for Aman Khanna GL-0148"></div>
                  <div><b>Aman Khanna</b><small>GL-0148 · Quarterly</small></div>
                </div>
                <div class="qrs-wa-msg">Welcome, Aman! Save this pass to your home screen. Show it at the entrance.</div>
                <div class="qrs-tick" id="qrs-tk">✓ Sent</div>
              </div>
              <div class="qrs-wa-pills"><span>WhatsApp</span><span>Email</span></div>
            </div>
            <div class="qrs-chip">Instant WhatsApp and email delivery</div>
          </div>

          <!-- Card 3: Scan -->
          <div class="qrs-st" id="qrs-s3">
            <div class="qrs-num" aria-hidden="true">3</div>
            <h3>Scan at the entrance</h3>
            <p>A front-desk phone, tablet or USB scanner reads the pass. GymLedger records check-in and check-out, workout time, and blocks expired passes.</p>
            <div class="qrs-vis">
              <div class="qrs-scan">
                <div class="qrs-frame" id="qrs-q3" aria-label="QR code being scanned"></div>
                <div class="qrs-lbl" id="qrs-lb">Hold the pass<br>near the scanner</div>
              </div>
              <div class="qrs-out" id="qrs-out" aria-live="polite"></div>
            </div>
            <div class="qrs-chip">Verified in under a second</div>
          </div>

        </div>
      </section>

      <!-- TV Display Self Check-in Showcase -->
      <section id="tv-checkin" class="kiosk-section" aria-label="Android TV Self Check-In Kiosk">
        <style>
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
          #tv-checkin .kiosk-wrap {
            max-width: 1180px;
            margin: 0 auto;
            padding: 56px 20px;
          }
          #tv-checkin .kiosk-h2 {
            font-size: clamp(26px, 4vw, 38px);
            margin: 0 0 10px;
            text-align: center;
            color: var(--tx);
            font-weight: 800;
            letter-spacing: -0.02em;
            line-height: 1.15;
          }
          #tv-checkin .kiosk-sub {
            color: var(--mu);
            text-align: center;
            max-width: 620px;
            margin: 0 auto 40px;
            line-height: 1.5;
            font-size: 16px;
          }
          #tv-checkin .kiosk-grid {
            display: grid;
            grid-template-columns: 1.25fr 1fr;
            gap: 28px;
            align-items: center;
          }
          @media (max-width: 900px) {
            #tv-checkin .kiosk-grid {
              grid-template-columns: 1fr;
            }
          }
          #tv-checkin .kiosk-stage {
            position: relative;
            padding-bottom: 70px;
          }
          #tv-checkin .kiosk-tv {
            background: #030503;
            border: 10px solid #1a1f1a;
            border-radius: 14px;
            aspect-ratio: 16 / 9;
            position: relative;
            overflow: hidden;
            box-shadow: 0 30px 80px -30px rgba(125, 255, 26, .25);
          }
          #tv-checkin .kiosk-tv::after {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(115deg, rgba(255, 255, 255, .06), transparent 35%);
            pointer-events: none;
          }
          #tv-checkin .kiosk-stand {
            width: 22%;
            height: 14px;
            background: #1a1f1a;
            margin: 0 auto;
            border-radius: 0 0 8px 8px;
          }
          #tv-checkin .kiosk-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 18px;
            border-bottom: 1px solid var(--line);
            font-weight: 800;
            font-size: clamp(11px, 1.6vw, 15px);
          }
          #tv-checkin .kiosk-top b {
            color: var(--g);
          }
          #tv-checkin .kiosk-top span {
            font-variant-numeric: tabular-nums;
            color: var(--mu);
            font-weight: 600;
          }
          #tv-checkin .kiosk-live {
            color: var(--g) !important;
          }
          #tv-checkin .kiosk-body {
            position: absolute;
            inset: 44px 0 38px;
            display: grid;
            place-items: center;
          }
          #tv-checkin .kiosk-pane {
            position: absolute;
            inset: 0;
            display: grid;
            place-items: center;
            transition: opacity .4s;
          }
          #tv-checkin .kiosk-hide {
            opacity: 0;
            pointer-events: none;
          }
          #tv-checkin .kiosk-qrbox {
            display: flex;
            align-items: center;
            gap: clamp(12px, 3vw, 32px);
          }
          #tv-checkin .kiosk-qr {
            position: relative;
            width: clamp(96px, 17vw, 176px);
            aspect-ratio: 1;
            background: #fff;
            border-radius: 10px;
            padding: 8px;
          }
          #tv-checkin .kiosk-qr > div {
            width: 100%;
            height: 100%;
          }
          #tv-checkin .kiosk-qr svg {
            width: 100%;
            height: 100%;
            display: block;
          }
          #tv-checkin .kiosk-ring {
            position: absolute;
            inset: -9px;
            width: calc(100% + 18px) !important;
            height: calc(100% + 18px) !important;
            transform: rotate(-90deg);
            pointer-events: none;
          }
          #tv-checkin .kiosk-ring circle {
            fill: none;
            stroke-width: 3;
          }
          #tv-checkin .kiosk-qtxt {
            font-size: clamp(11px, 1.7vw, 16px);
            line-height: 1.5;
            color: var(--tx);
          }
          #tv-checkin .kiosk-qtxt strong {
            display: block;
            font-size: clamp(14px, 2.4vw, 24px);
            margin-bottom: 4px;
            color: var(--tx);
          }
          #tv-checkin .kiosk-qtxt em {
            font-style: normal;
            color: var(--g);
            font-variant-numeric: tabular-nums;
          }
          #tv-checkin .kiosk-res {
            text-align: center;
            padding: 0 16px;
          }
          #tv-checkin .kiosk-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 99px;
            font-size: clamp(10px, 1.4vw, 13px);
            font-weight: 700;
            border: 1px solid currentColor;
            margin-bottom: 10px;
          }
          #tv-checkin .kiosk-av {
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
          #tv-checkin .kiosk-av i {
            font-style: normal;
            color: #030503;
          }
          #tv-checkin .kiosk-res h3 {
            margin: 0;
            font-size: clamp(16px, 3vw, 30px);
            color: var(--tx);
          }
          #tv-checkin .kiosk-res p {
            margin: 6px 0 0;
            color: var(--mu);
            font-size: clamp(11px, 1.6vw, 15px);
          }
          #tv-checkin .kiosk-ok { color: var(--g) !important; }
          #tv-checkin .kiosk-warn { color: var(--am) !important; }
          #tv-checkin .kiosk-bad { color: var(--rd) !important; }
          #tv-checkin .kiosk-foot {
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
          #tv-checkin .kiosk-foot b {
            color: var(--tx);
            font-variant-numeric: tabular-nums;
          }
          #tv-checkin .kiosk-dot {
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--g);
            margin-right: 6px;
            animation: kiosk-pulse 1.6s infinite;
          }
          @keyframes kiosk-pulse {
            50% { opacity: .3; }
          }
          #tv-checkin .kiosk-phone {
            position: absolute;
            right: -6px;
            bottom: 0;
            width: clamp(118px, 20%, 150px);
            aspect-ratio: 9 / 17;
            background: #0b0f0b;
            border: 5px solid #262d26;
            border-radius: 22px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, .6);
            overflow: hidden;
            transition: transform .5s;
          }
          #tv-checkin .kiosk-phone.kiosk-scan {
            transform: translateY(-14px) rotate(-3deg);
          }
          #tv-checkin .kiosk-cam {
            position: absolute;
            inset: 0;
            display: grid;
            place-items: center;
            font-size: 11px;
            text-align: center;
            padding: 10px;
            color: var(--mu);
            transition: opacity .3s;
          }
          #tv-checkin .kiosk-cam .kiosk-vf {
            width: 64px;
            height: 64px;
            border: 2px solid var(--g);
            border-radius: 10px;
            margin: 0 auto 8px;
            position: relative;
            overflow: hidden;
          }
          #tv-checkin .kiosk-cam .kiosk-vf::after {
            content: "";
            position: absolute;
            left: 0;
            right: 0;
            height: 2px;
            background: var(--g);
            box-shadow: 0 0 8px var(--g);
            animation: kiosk-scanline 1.2s linear infinite;
          }
          @keyframes kiosk-scanline {
            from { top: 0; }
            to { top: 100%; }
          }
          #tv-checkin .kiosk-pin {
            position: absolute;
            inset: 0;
            padding: 12px;
            font-size: 11px;
            text-align: center;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 8px;
            transition: opacity .3s;
            color: var(--tx);
          }
          #tv-checkin .kiosk-pin .kiosk-cells {
            display: flex;
            gap: 4px;
            justify-content: center;
          }
          #tv-checkin .kiosk-pin .kiosk-cells span {
            width: 20px;
            height: 26px;
            border: 1px solid var(--line);
            border-radius: 5px;
            display: grid;
            place-items: center;
            font-weight: 700;
            color: var(--g);
          }
          #tv-checkin .kiosk-pin-btn {
            background: var(--g);
            color: #031003;
            border-radius: 8px;
            padding: 6px;
            font-weight: 800;
          }
          #tv-checkin .kiosk-done {
            position: absolute;
            inset: 0;
            display: grid;
            place-items: center;
            text-align: center;
            font-size: 12px;
            font-weight: 800;
            color: var(--g);
            transition: opacity .3s;
          }
          #tv-checkin .kiosk-cards {
            display: grid;
            gap: 12px;
          }
          #tv-checkin .kiosk-c {
            background: var(--card);
            border: 1px solid var(--line);
            border-radius: 14px;
            padding: 16px 18px;
          }
          #tv-checkin .kiosk-c h4 {
            margin: 0 0 4px;
            font-size: 16px;
            color: var(--tx);
          }
          #tv-checkin .kiosk-c p {
            margin: 0;
            color: var(--mu);
            font-size: 14px;
            line-height: 1.5;
          }
          @media (prefers-reduced-motion: reduce) {
            #tv-checkin * {
              animation: none !important;
              transition: none !important;
            }
          }
        </style>

        <div class="kiosk-wrap">
          <h2 class="kiosk-h2">No front-desk PC? Use any smart TV.</h2>
          <p class="kiosk-sub">Open your gym's private TV link on any Android TV or smart display. Members scan the screen with their phone and check themselves in.</p>
          <div class="kiosk-grid">
            <div class="kiosk-stage">
              <div class="kiosk-tv">
                <div class="kiosk-top">
                  <b>IRON PULSE GYM · JAMMU</b>
                  <span><span class="kiosk-live">● LIVE</span> &nbsp;<span id="kiosk-clk">--:--</span></span>
                </div>
                <div class="kiosk-body">
                  <div class="kiosk-pane" id="kiosk-idle">
                    <div class="kiosk-qrbox">
                      <div class="kiosk-qr">
                        <div id="kiosk-qr"></div>
                        <svg class="kiosk-ring" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <circle cx="50" cy="50" r="49" stroke="#1d2b1d" vector-effect="non-scaling-stroke"/>
                          <circle id="kiosk-arc" cx="50" cy="50" r="49" stroke="#7dff1a" stroke-dasharray="308" stroke-dashoffset="0" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
                        </svg>
                      </div>
                      <div class="kiosk-qtxt">
                        <strong>Scan to check in</strong>
                        Open your phone camera<br>
                        New code in <em id="kiosk-cd">30s</em>
                      </div>
                    </div>
                  </div>
                  <div class="kiosk-pane kiosk-hide" id="kiosk-res">
                    <div class="kiosk-res" id="kiosk-resin"></div>
                  </div>
                </div>
                <div class="kiosk-foot">
                  <span><i class="kiosk-dot"></i><b id="kiosk-cnt">48</b> members in gym today</span>
                  <span id="kiosk-rec"></span>
                </div>
              </div>
              <div class="kiosk-stand"></div>
              <div class="kiosk-phone" id="kiosk-ph">
                <div class="kiosk-cam" id="kiosk-s1"><div><div class="kiosk-vf"></div>Scanning TV…</div></div>
                <div class="kiosk-pin" id="kiosk-s2" style="opacity:0">
                  <b>Verify yourself</b>
                  <div class="kiosk-cells"><span>4</span><span>8</span><span>2</span><span>1</span></div>
                  <div class="kiosk-pin-btn">Check in</div>
                </div>
                <div class="kiosk-done" id="kiosk-s3" style="opacity:0"><div>✓<br>Checked in</div></div>
              </div>
            </div>

            <div class="kiosk-cards">
              <div class="kiosk-c">
                <h4>Zero typing on TV</h4>
                <p>Built for the 10-foot view. No keyboard or mouse needed — the TV only displays.</p>
              </div>
              <div class="kiosk-c">
                <h4>Members check in on their phone</h4>
                <p>They scan with the iPhone camera or Google Lens, confirm their Member ID or last 4 digits, and they're in.</p>
              </div>
              <div class="kiosk-c">
                <h4>QR codes that expire</h4>
                <p>The code refreshes every 30, 60 or 120 seconds. Old screenshots are rejected by the server.</p>
              </div>
              <div class="kiosk-c">
                <h4>One-tap repeat visits</h4>
                <p>Members who opt in can check in with a single tap next time, using a secure token.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- GL3D START: How It Works 3D Cards -->
      <section class="how-it-works-section" id="how-it-works">
        <style>
          .gl3d-cards-wrap{perspective:1000px}
          .gl3d-cards-wrap .step-card{transform-style:preserve-3d;transition:transform .15s ease-out,box-shadow .2s ease;box-shadow:0 16px 36px rgba(0,0,0,.5);will-change:transform}
          .gl3d-cards-wrap .step-card:hover{box-shadow:0 24px 50px rgba(0,0,0,.7),0 0 30px rgba(125,255,0,.15)}
          .gl3d-cards-wrap .step-number{transform:translateZ(50px);box-shadow:0 8px 0 #3f8a00;border-radius:14px;background:#7dff00;color:#0a1204;font-weight:800}
          .gl3d-cards-wrap .step-card h3{transform:translateZ(34px)}
          .gl3d-cards-wrap .step-card p{transform:translateZ(18px)}
          .gl3d-cards-wrap .step-pill{transform:translateZ(26px)}
          @media(prefers-reduced-motion:reduce){.gl3d-cards-wrap .step-card{transition:none!important}}
        </style>
        <div class="section-head">
          <h2>How It Works</h2>
          <p>Get your gym running with digital clarity in three straightforward steps.</p>
        </div>
        <div class="steps-grid-3 gl3d-cards-wrap" id="gl3d-how-wrap">
          <div class="step-card gl3d-card">
            <div class="step-number">01</div>
            <h3>1. Register Your Gym Workspace</h3>
            <p>Sign up with your gym's official name. GymLedger automatically provisions an isolated database partition and derives your unique 3-letter prefix (for example, <em>Iron Fitness</em> becomes <code>IRO</code>).</p>
            <div class="step-pill">Private Tenant Partition</div>
          </div>

          <div class="step-card gl3d-card">
            <div class="step-number">02</div>
            <h3>2. Set Up Plans & Add Members</h3>
            <p>Define your membership tiers (monthly, quarterly, annual). When you enroll members, GymLedger assigns their permanent <code>ABC-1234</code> ID and records opening payment dues.</p>
            <div class="step-pill">Permanent ABC-1234 IDs</div>
          </div>

          <div class="step-card gl3d-card">
            <div class="step-number">03</div>
            <h3>3. Rapid Front-Desk Check-Ins</h3>
            <p>Your receptionist opens the Attendance tab on any tablet or PC. Simply type or scan the Member ID and hit Enter for sub-second verification, zero duplicates, and real-time headcounts.</p>
            <div class="step-pill">Sub-Second Daily Flow</div>
          </div>
        </div>
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3C/svg%3E" style="display:none" alt="" onload="(function(){var wrap=document.getElementById('gl3d-how-wrap');if(!wrap||wrap.__gl_init)return;wrap.__gl_init=true;var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(still)return;var cards=wrap.querySelectorAll('.gl3d-card');cards.forEach(function(c){c.addEventListener('pointermove',function(e){var b=c.getBoundingClientRect();c.style.transform='rotateY('+(((e.clientX-b.left)/b.width-.5)*16)+'deg) rotateX('+(-((e.clientY-b.top)/b.height-.5)*16)+'deg)';});c.addEventListener('pointerleave',function(){c.style.transform='';});});})()">
      </section>
      <!-- GL3D END: How It Works 3D Cards -->




      <!-- Everything You Need to Know (Watermelon FAQ Accordion) -->
      ${renderFaqSection({ id: "faq", isStandalone: false })}

      <!-- Final Conversion CTA (Hidden) -->
      <section class="cta-banner-section" style="display:none !important;">
        <div class="cta-banner-box">
          <h2>Run Your Gym. Not Your Paperwork.</h2>
          <p>Join gym owners who have traded messy registers and confusing spreadsheets for a calm, private, and ultra-fast workspace.</p>
          <div class="cta-banner-actions">
            <button class="btn btn-primary" data-action="login">Owner Login ↗</button>
            <button class="btn btn-ghost" data-action="login">Log In to Workspace</button>
          </div>
        </div>
      </section>
    </main>

    <!-- Floating WhatsApp Quick Connect Button (Configurable via WHATSAPP_CONFIG) -->
    <aside aria-label="WhatsApp Support">
      <style>
        .gl-float-wa {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 999;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #25D366;
          color: #0b1a0e;
          font-family: inherit;
          font-weight: 700;
          font-size: 14px;
          padding: 11px 18px 11px 14px;
          border-radius: 999px;
          text-decoration: none;
          box-shadow: 0 10px 25px rgba(37, 211, 102, 0.4), 0 4px 10px rgba(0,0,0,0.5);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .gl-float-wa:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 14px 30px rgba(37, 211, 102, 0.55), 0 6px 14px rgba(0,0,0,0.6);
          color: #051408;
        }
        .gl-wa-svg {
          width: 24px;
          height: 24px;
          flex-shrink: 0;
          fill: currentColor;
        }
        @media (max-width: 640px) {
          .gl-float-wa {
            bottom: 20px;
            right: 16px;
            padding: 12px;
            border-radius: 50%;
          }
          .gl-float-wa span {
            display: none;
          }
        }
      </style>
      <a href="https://wa.me/${WHATSAPP_CONFIG.phone}?text=${encodeURIComponent(WHATSAPP_CONFIG.defaultMessage)}" 
         target="_blank" 
         rel="noopener noreferrer" 
         class="gl-float-wa" 
         aria-label="Chat with GymLedger support on WhatsApp"
         title="Chat on WhatsApp">
        <svg class="gl-wa-svg" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24h.02zm-3.62 4.19c-.19 0-.42.07-.64.31-.22.25-.85.83-.85 2.02 0 1.19.87 2.34.99 2.51.12.16 1.7 2.6 4.12 3.65.58.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.47-.29s-1.42-.7-1.64-.78c-.22-.08-.38-.12-.55.12-.16.25-.64.78-.78.94-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.24-.74-.66-1.24-1.48-1.39-1.73-.14-.25-.02-.38.11-.5.11-.11.25-.29.38-.44.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.44-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42-.14-.01-.31-.01-.5-.01z"/>
        </svg>
        <span>Chat with Us</span>
      </a>
    </aside>

    ${siteFooter()}
  `;
}

function authPage() {
  let rememberedLogin = "";
  let rememberMeChecked = true;
  try {
    const storedPref = localStorage.getItem("gymledger_remember_me");
    if (storedPref !== null) {
      rememberMeChecked = storedPref === "true";
    }
    if (rememberMeChecked) {
      rememberedLogin = localStorage.getItem("gymledger_remember_login") || "";
    }
  } catch (_) {}

  return `
    <main class="auth-wrap wm-auth-wrap">
      <div class="wm-auth-container">
        <!-- Top Back Navigation -->
        <div class="wm-top-bar">
          <button type="button" class="wm-btn-back" data-action="home" aria-label="Back to home">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m15 18-6-6 6-6"/>
            </svg>
            <span>Back to home</span>
          </button>
        </div>

        <!-- Main Watermelon Auth 01 Card (Double Card Nesting: Outer rounded-4xl p-2, Inner rounded-3xl) -->
        <section class="auth-card wm-auth-card">
          <div class="wm-auth-inner-card">
            <!-- Website Logo Centered -->
            <div class="wm-brand-wrap">
              ${brand()}
            </div>

            <div class="wm-auth-header">
              <h1 class="wm-auth-title">Welcome back, Gym Owner</h1>
              <p class="wm-auth-subtitle">Sign in to manage members, attendance, and fee collections.</p>
            </div>

            <div id="auth-error"></div>

            <form class="form wm-auth-form" id="auth-form" data-mode="login">
              <!-- Email / Owner ID Input with Envelope Icon -->
              <div class="wm-field">
                <label for="loginIdentifier" class="wm-sr-only">Email or Owner ID</label>
                <div class="wm-input-wrap">
                  <svg class="wm-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  <input id="loginIdentifier" name="loginIdentifier" type="text" autocomplete="username" autocapitalize="characters" spellcheck="false" required maxlength="254" placeholder="Email" class="wm-input" value="${esc(rememberedLogin)}">
                </div>
              </div>

              <!-- Password Input with Lock Icon and Eye Toggle -->
              <div class="wm-field">
                <label for="password" class="wm-sr-only">Password</label>
                <div class="wm-input-wrap">
                  <svg class="wm-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <input id="password" name="password" type="password" autocomplete="current-password" required maxlength="128" placeholder="Password" class="wm-input">
                  <button type="button" id="toggle-owner-login-pass" class="wm-toggle-pass" aria-label="Toggle password visibility">
                    <svg class="wm-eye-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    <svg class="wm-eye-off-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="display:none">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
                      <line x1="2" x2="22" y1="2" y2="22"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Options Row: Remember Me & Forgot Password -->
              <div class="wm-auth-options">
                <label class="wm-remember-label" for="rememberMe" title="Remember me on this device">
                  <input type="checkbox" id="rememberMe" name="rememberMe" class="wm-checkbox-input" ${rememberMeChecked ? "checked" : ""}>
                  <span class="wm-checkbox-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 6 9 17l-5-5"/>
                    </svg>
                  </span>
                  <span class="wm-remember-text">Remember me</span>
                </label>

                <div class="wm-forgot-wrap">
                  <button type="button" class="wm-link-subtle" data-action="forgot-password" id="link-forgot-password">Forgot password?</button>
                  <button type="button" class="wm-sr-only" data-action="forgot-password" id="btn-forgot-password-link">Forgot password?</button>
                </div>
              </div>

              <!-- Primary Lime Green Submit Button -->
              <button class="btn btn-primary wm-btn-primary" type="submit" id="btn-owner-login">
                Sign in to dashboard
              </button>
            </form>
          </div>

          <!-- CardFooter: Need access? Request an account (Footer of Outer Card) -->
          <div class="wm-card-bottom">
            <span>Need access?</span>
            <a href="/request-account" data-page="request-account" class="wm-link-request">Request an account</a>
          </div>
        </section>

        <!-- Auxiliary Information & Legal -->
        <div class="wm-aux-info">
          <p class="wm-operator-tag">Owned and operated by <a href="https://instagram.com/abhimxnyus" target="_blank" style="text-decoration: underline; font-weight: bold;">@abhimxnyus</a> and <a href="https://instagram.com/repsbeforememes" target="_blank" style="text-decoration: underline; font-weight: bold;">@repsbeforememes</a></p>
        </div>
      </div>
    </main>
  `;
}

function initLoginPage() {
  const rememberCheckbox = document.getElementById("rememberMe");
  const loginInput = document.getElementById("loginIdentifier");
  const passInput = document.getElementById("password");

  if (rememberCheckbox) {
    rememberCheckbox.addEventListener("change", () => {
      try {
        if (!rememberCheckbox.checked) {
          localStorage.removeItem("gymledger_remember_login");
          localStorage.setItem("gymledger_remember_me", "false");
        } else {
          localStorage.setItem("gymledger_remember_me", "true");
          if (loginInput && loginInput.value.trim()) {
            localStorage.setItem("gymledger_remember_login", loginInput.value.trim());
          }
        }
      } catch (_) {}
    });
  }

  if (loginInput && loginInput.value.trim() && passInput) {
    setTimeout(() => { passInput.focus(); }, 60);
  } else if (loginInput) {
    setTimeout(() => { loginInput.focus(); }, 60);
  }
}

function requestAccountPage() {
  return `
    <main class="auth-wrap wm-auth-wrap">
      <div class="wm-auth-container" style="max-width:480px">
        <div class="wm-top-bar" style="display:flex;justify-content:space-between">
          <button type="button" class="wm-btn-back" data-action="login" aria-label="Back to login">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m15 18-6-6 6-6"/>
            </svg>
            <span>Back to login</span>
          </button>
          <button type="button" class="wm-btn-back" data-action="home" aria-label="Back to home">
            <span>Home</span>
          </button>
        </div>

        <section class="auth-card wm-auth-card">
          <div class="wm-brand-wrap">
            ${brand()}
          </div>

          <div id="req-form-view">
            <div class="wm-auth-header" style="text-align:center">
              <span class="req-badge" style="display:inline-flex;padding:3px 10px;background:rgba(78,242,122,0.12);border:1px solid rgba(78,242,122,0.3);border-radius:999px;color:#4ef27a;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px">● NEW WORKSPACE</span>
              <h1 class="wm-auth-title" style="font-size:24px">Request an Account</h1>
              <p class="wm-auth-subtitle" style="font-size:13.5px;color:var(--text-muted)">Enter your gym details below. We'll set up your private workspace and contact you directly.</p>
            </div>

            <div id="req-error-box" class="alert alert-error" style="display:none;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#fca5a5;padding:12px;border-radius:10px;margin-bottom:16px;font-size:13px"></div>

            <form class="form wm-auth-form" id="request-account-form">
              <div class="wm-field">
                <label for="req-gym-name" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--text)">Gym Name</label>
                <div class="wm-input-wrap">
                  <svg class="wm-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12"/>
                  </svg>
                  <input id="req-gym-name" name="gymName" type="text" required maxlength="120" placeholder="e.g. Iron Forge Fitness" class="wm-input">
                </div>
              </div>

              <div class="wm-field">
                <label for="req-real-name" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--text)">Real Name (Your Name)</label>
                <div class="wm-input-wrap">
                  <svg class="wm-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <input id="req-real-name" name="realName" type="text" required maxlength="120" placeholder="e.g. Abhimanyu Sharma" class="wm-input">
                </div>
              </div>

              <div class="wm-field">
                <label for="req-contact-number" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--text)">Contact Number</label>
                <div class="wm-input-wrap">
                  <svg class="wm-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  <input id="req-contact-number" name="contactNumber" type="tel" required maxlength="30" placeholder="e.g. +91 98765 43210" class="wm-input">
                </div>
              </div>

              <div class="wm-field">
                <label for="req-email" style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--text)">Email ID</label>
                <div class="wm-input-wrap">
                  <svg class="wm-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  <input id="req-email" name="email" type="email" required maxlength="254" placeholder="e.g. owner@ironforge.com" class="wm-input">
                </div>
              </div>

              <button class="btn btn-primary wm-btn-primary" type="submit" id="btn-request-account-submit" style="margin-top:10px">
                Submit Account Request ↗
              </button>

              <p style="font-size:12px;color:var(--text-dim,#6d7d74);line-height:1.5;margin-top:16px;text-align:center">
                After pressing submit, the website owner will receive your details via email and the administrator will contact you.
              </p>
            </form>
          </div>

          <div id="req-success-view" style="display:none;text-align:center;padding:12px 0">
            <div style="width:54px;height:54px;border-radius:50%;background:rgba(78,242,122,0.12);border:1px solid rgba(78,242,122,0.35);color:#4ef27a;font-size:24px;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">✓</div>
            <h2 style="font-size:20px;font-weight:700;color:#fff;margin:0 0 8px">Request Received!</h2>
            <p style="font-size:13.5px;color:var(--text-muted);line-height:1.6;margin:0 0 20px">
              Thank you! Your account request has been sent to the website owner. Our administrator will review your gym details and contact you shortly.
            </p>
            <div style="background:var(--surface-2,#050806);border:1px solid var(--border);border-radius:12px;padding:14px;text-align:left;font-size:13px;margin-bottom:20px">
              <div style="display:flex;justify-content:space-between;padding:4px 0">
                <span style="color:var(--text-muted)">Gym Name:</span>
                <span id="succ-gym-name" style="font-weight:600;color:#fff"></span>
              </div>
              <div style="display:flex;justify-content:space-between;padding:4px 0">
                <span style="color:var(--text-muted)">Real Name:</span>
                <span id="succ-real-name" style="font-weight:600;color:#4ef27a"></span>
              </div>
              <div style="display:flex;justify-content:space-between;padding:4px 0">
                <span style="color:var(--text-muted)">Contact:</span>
                <span id="succ-contact-number" style="font-weight:600;color:#4ef27a"></span>
              </div>
              <div style="display:flex;justify-content:space-between;padding:4px 0">
                <span style="color:var(--text-muted)">Email:</span>
                <span id="succ-email" style="font-weight:600;color:#fff"></span>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
              <button type="button" class="btn btn-outline" data-action="login" style="border:1px solid rgba(78,242,122,0.3);color:#4ef27a">
                Go to Login ↗
              </button>
              <button type="button" class="btn btn-ghost" data-action="home" style="color:var(--text-dim)">
                ← Back to Homepage
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  `;
}

function signupNoticePage() {
  return `
    <main class="auth-wrap">
      <section class="auth-card" style="max-width:460px">
        ${brand()}
        <h1 style="margin-top:24px">Admin-Only Provisioning</h1>
        <div class="alert" style="background:var(--surface-2);border-color:var(--border);color:var(--text);font-size:12px;margin:16px 0;line-height:1.5">
          <strong>Self-registration is disabled.</strong><br>
          Gym workspaces are provisioned exclusively by the platform Super Admin. The Super Admin configures your gym details and provisions your credentials or secure onboarding setup link.
        </div>
        <p class="muted" style="font-size:12px;line-height:1.5;margin-bottom:18px">
          If your workspace has already been created, please log in with your provisioned Owner ID or registered email. If you received a single-use setup link, open it directly to establish your password.
        </p>
        <div style="display:flex;flex-direction:column;gap:8px">
          <button type="button" class="btn btn-outline" data-action="demo-login" style="border:1px solid var(--brand,#05c803);color:var(--brand,#05c803);font-weight:600;text-align:center">
            ⚡ Explore Live Demo Mode
          </button>
          <a href="/request-account" class="btn btn-primary" data-action="request-account" style="text-align:center">Request an Account ✍️</a>
          <a href="/login" class="btn btn-ghost" data-action="login" style="text-align:center">Log In to Workspace ↗</a>
          <button class="btn btn-ghost" data-action="home">← Back to Home</button>
        </div>
      </section>
    </main>
  `;
}

function renderQrCodeToCanvas(canvas, url) {
  if (!canvas || !window.GymLedgerQRCode) return;
  try {
    const qr = new window.GymLedgerQRCode(-1, 1);
    qr.addData(url);
    qr.make();
    const n = qr.getModuleCount(), scale = 5, pad = 4;
    canvas.width = canvas.height = (n + pad * 2) * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000000";
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (qr.isDark(y, x)) ctx.fillRect((x + pad) * scale, (y + pad) * scale, scale, scale);
      }
    }
    canvas.setAttribute("aria-label", "QR Code");
  } catch (err) {
    console.error("Failed to render QR Code:", err);
  }
}

function renderSubscriptionPill(user) {
  if (!user || user.role === "receptionist" || user.role === "staff" || user.role === "super_admin" || user.isDemo || user.role === "demo") {
    return "";
  }
  const status = user.subscriptionStatus || "trial";
  const daysLeft = Math.min(30, user.subscriptionDaysLeft ?? 30);

  if (status === "active") {
    return `<button type="button" class="gl-sub-pill active" data-page="subscription" title="Active Premium Plan — Click to view details" style="display:inline-flex;align-items:center;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;background:rgba(125,255,0,0.12);color:#7dff00;border:1px solid rgba(125,255,0,0.3);cursor:pointer">Premium ✓</button>`;
  }
  if (status === "past_due") {
    return `<button type="button" class="gl-sub-pill past-due" data-page="subscription" title="Payment failed — Click to renew" style="display:inline-flex;align-items:center;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;background:#ff3b3b;color:#fff;border:none;cursor:pointer">Payment failed, fix now</button>`;
  }
  if (status === "expired") {
    return `<button type="button" class="gl-sub-pill expired" data-page="subscription" title="Plan expired — Click to renew" style="display:inline-flex;align-items:center;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;background:#7dff00;color:#0a1204;border:none;cursor:pointer">Renew plan</button>`;
  }
  // trial:
  return `<button type="button" class="gl-sub-pill trial" data-page="subscription" title="Free Trial — Click to view validity & plans" style="display:inline-flex;align-items:center;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;background:rgba(125,255,0,0.15);color:#7dff00;border:1px solid #7dff00;cursor:pointer">Trial: ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left</button>`;
}

function renderGooeyQuickMenu() {
  if (!state.user || state.user.role === "super_admin") return "";
  const d = state.dashboard || {};
  const activeMembers = d.activeMembers ?? "—";
  const checkInsToday = state.attendanceCountToday ?? (d.checkInsToday ?? "—");
  const subStatus = state.user.subscriptionStatus || "trial";
  const daysLeft = state.user.subscriptionDaysLeft ?? 30;
  let planLabel = `Trial · ${daysLeft}d`;
  let planClass = "gl-gooey-pill gl-gooey-pill-lime";
  if (subStatus === "active") {
    planLabel = state.user.planName || "Active";
    planClass = "gl-gooey-pill gl-gooey-pill-lime";
  } else if (subStatus === "expired") {
    planLabel = "Expired";
    planClass = "gl-gooey-pill gl-gooey-pill-danger";
  } else if (subStatus === "past_due") {
    planLabel = "Past due";
    planClass = "gl-gooey-pill gl-gooey-pill-danger";
  }

  return `
    <div class="gl-gooey-wrap" id="gl-gooey-menu-wrap">
      <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;pointer-events:none">
        <defs>
          <filter id="gl-goo-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.4" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -7" result="gooFilter" />
            <feBlend in="SourceGraphic" in2="gooFilter" />
          </filter>
        </defs>
      </svg>
      <div class="gl-gooey-stage">
        <div class="gl-gooey-menu" role="region" aria-label="Gym quick stats">
          <div class="gl-gooey-inner">
            <div class="gl-gooey-row">
              <span class="gl-gooey-label">Active</span>
              <span class="gl-gooey-val">${esc(String(activeMembers))}</span>
            </div>
            <div class="gl-gooey-row">
              <span class="gl-gooey-label">Check-ins</span>
              <span class="gl-gooey-val">${esc(String(checkInsToday))}</span>
            </div>
            <div class="gl-gooey-row">
              <span class="gl-gooey-label">Plan</span>
              <span class="${planClass}">${esc(planLabel)}</span>
            </div>
          </div>
        </div>
        <button type="button" class="gl-gooey-btn" id="gl-gooey-toggle-btn" aria-expanded="false" aria-label="Toggle quick stats">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 3v18h18"/>
            <path d="M7 14l4-4 3 3 5-6"/>
          </svg>
        </button>
      </div>
    </div>
  `;
}

function shell() {
  const isDemo = state.user.role === "demo";
  const isSuperAdmin = state.user.role === "super_admin";
  const workspaceLabel = isDemo ? "Demo Sandbox (Read-Only)" : (isSuperAdmin ? "Super Admin access" : "Private workspace");
  const userInitials = esc((state.user.ownerName || "A").trim().slice(0, 1).toUpperCase());
  const demoAllowedPages = ["dashboard", "members", "payments", "attendance", "trainers", "gyms"];
  const navPages = getMenuPagesForUser(state.user);

  return `
    <div class="app-shell">
      <aside class="sidebar gym-sidebar">
        <div class="sidebar-header">
          ${brand()}
        </div>
        <div class="gym-sidebar-scroll">
          ${(() => {
            const groupOrder = [
              "dashboard", "subscription",
              "trials", "members", "plans", "trainers",
              "payments", "monthly-collections", "shop",
              "website-settings", "owner-controls", "account-security",
              "member-history", "business-suite",
              "super-admin"
            ];
            navPages.sort((a, b) => {
              const ia = groupOrder.indexOf(a);
              const ib = groupOrder.indexOf(b);
              return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            });
            return "";
          })()}
          <nav class="nav">
            ${navPages.map(k => {
              const ITEM_GROUP = {
                dashboard: null,
                subscription: null,
                trials: "MANAGE",
                members: "MANAGE",
                plans: "MANAGE",
                trainers: "MANAGE",
                payments: "MONEY",
                "monthly-collections": "MONEY",
                shop: "MONEY",
                "website-settings": "SETTINGS",
                "owner-controls": "SETTINGS",
                "account-security": "SETTINGS",
                "member-history": "INSIGHTS",
                "business-suite": "INSIGHTS",
                "super-admin": "SUPER ADMIN"
              };
              const group = ITEM_GROUP[k] || null;
              let groupHeader = "";
              if (group && (navPages.indexOf(k) === 0 || ITEM_GROUP[navPages[navPages.indexOf(k) - 1]] !== group)) {
                groupHeader = `<div class="gym-sidebar-section-label">${group}</div>`;
              }
              const isActive = state.page === k;
              return `
                ${groupHeader}
                <div class="gym-sidebar-item">
                  <button type="button" data-page="${k}" class="gym-sidebar-link ${isActive ? 'active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
                    <span class="gym-sidebar-icon">${icons[k]}</span>
                    <span class="gym-sidebar-label">${titles[k]}</span>
                  </button>
                </div>
              `;
            }).join("")}
          </nav>
        </div>
        <div class="sidebar-bottom">
          <strong>◈ ${workspaceLabel}</strong>
          <p>${isDemo ? "You are exploring a demo gym with sample data. All modifications are disabled." : (state.user.gymStatus==="suspended"?"This workspace is suspended. Export or delete your own data from Data & ownership.":"Your gym records are scoped to your account on the server.")}</p>
          ${isDemo ? `
            <div style="margin-top:12px">
              <button type="button" class="btn btn-outline btn-sm demo-tour-btn" data-action="open-demo-tour" style="width:100%;font-size:11px;padding:6px 10px">✨ What You Get (Tour)</button>
            </div>
          ` : ""}
          <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;font-size:10px">
            <a href="/privacy" data-page="privacy" style="color:var(--muted)">Privacy</a>
            <a href="/terms" data-page="terms" style="color:var(--muted)">Terms</a>
            <a href="/data-deletion" data-page="data-deletion" style="color:var(--muted)">Deletion</a>
            <a href="/contact" data-page="contact" style="color:var(--muted)">Support</a>
          </div>
        </div>
      </aside>
      <section class="main">
        <header class="app-header">
          <!-- Left side: Page Title (18px, medium weight) -->
          <div class="header-left">
            <button type="button" class="mobile-nav-toggle-btn" data-action="toggle-mobile-nav" aria-label="Open Navigation" aria-expanded="false">
              ☰
            </button>
            <h1 class="header-page-title">${esc(getPageTitle(state.page))}</h1>
          </div>

          <!-- Right side: Lang, Trial Badge, Profile Avatar -->
          ${renderHeaderRight(state.user, getLanguagePreference(), isDemo)}
        </header>
        <!-- ===== GL3D SUB START ===== -->
        <div class="gl-sub">
          <div class="gl-sub-banner" id="gl-sub-banner" style="display:none;" hidden role="status"><span id="gl-sub-banner-t"></span><button data-gl-plan="monthly" type="button">Choose a plan</button></div>
          <div class="gl-sub-lock" id="gl-sub-lock" role="dialog" aria-modal="true" aria-labelledby="gl-sub-lt" style="display:none;position:fixed;inset:0;z-index:99999;background:rgba(5,8,5,0.97);place-items:center;padding:20px;overflow:auto">
            <div class="gl-sub-box" style="max-width:520px;width:100%;text-align:center;margin:auto">
              <div class="gl-sub-count" id="gl-sub-n" style="font-size:clamp(64px,16vw,100px);font-weight:800;color:#7dff00;line-height:1">0</div>
              <div style="color:#b8c4bd;font-size:15px;margin:8px 0">members in your gym</div>
              <h3 id="gl-sub-lt" style="font-size:26px;color:#fff;margin:16px 0 8px">Your plan has ended</h3>
              <p id="gl-sub-lp" style="color:#9aa59a;margin-bottom:24px;font-size:15px">Your data is safe. Choose a plan to unlock everything again.</p>
              <div class="gl-sub-row" id="gl-sub-owner" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
                <button class="gl-sub-btn alt" data-gl-plan="basic" type="button" style="padding:14px 18px;border-radius:12px;background:none;color:#7dff00;border:1px solid #7dff00;font-weight:700;cursor:pointer">Basic: ₹149 / mo</button>
                <button class="gl-sub-btn" data-gl-plan="pro" type="button" style="padding:14px 18px;border-radius:12px;background:#7dff00;color:#0a1204;border:none;font-weight:800;cursor:pointer">Pro: ₹1,299 / yr ⚡</button>
                <button class="gl-sub-btn alt" data-gl-plan="premium_plus" type="button" style="padding:14px 18px;border-radius:12px;background:none;color:#00d2ff;border:1px solid #00d2ff;font-weight:700;cursor:pointer">Premium Plus: ₹2,999 / mo</button>
              </div>
              <a class="gl-sub-export" id="gl-sub-exp" href="#" hidden style="display:inline-block;margin-top:20px;color:#7dff00;font-size:14px;text-decoration:underline">Download my member data (CSV)</a>
            </div>
          </div>
        </div>
        <!-- ===== GL3D SUB END ===== -->
        ${isDemo ? `
          <div class="demo-sticky-banner" role="region" aria-label="Demo Mode Notice">
            <div class="demo-sticky-content">
              <span class="demo-sticky-text">
                <span class="demo-sticky-badge">DEMO MODE</span>
                <span class="demo-text-desktop">You're viewing a demo with sample data. Changes are disabled.</span>
                <span class="demo-text-mobile">Demo preview (read-only)</span>
              </span>
              <div class="demo-sticky-actions">
                <button type="button" class="btn btn-sm btn-outline demo-tour-btn demo-tour-btn-banner" data-action="open-demo-tour">✨ What You Get (Tour)</button>
                <button type="button" class="btn btn-sm btn-primary demo-exit-pill-btn" data-action="exit-demo" title="Exit demo">
                  Exit demo ↗
                </button>
                <button type="button" class="btn btn-sm btn-ghost demo-dismiss-btn" data-action="dismiss-demo-banner" title="Dismiss banner" aria-label="Dismiss banner">
                  ✕
                </button>
              </div>
            </div>
          </div>
        ` : ""}
        

        <!-- Mobile Navigation Drawer Overlay & Backdrop -->
        <div class="mobile-nav-backdrop" id="mobile-nav-backdrop" data-action="close-mobile-nav"></div>
        <aside class="mobile-nav-drawer" id="mobile-nav-drawer" aria-hidden="true">
          <div class="mobile-drawer-header">
            <div class="mobile-drawer-brand">
              <picture>
                <source srcset="/logo.webp" type="image/webp">
                <img src="/logo.webp" alt="GymLedger" class="mobile-drawer-logo" width="160" height="auto" loading="lazy">
              </picture>
              <span class="mobile-drawer-badge">${isDemo ? "DEMO MODE" : (isSuperAdmin ? "SUPER ADMIN" : "WORKSPACE")}</span>
            </div>
            <button type="button" class="mobile-drawer-close-btn" data-action="close-mobile-nav" aria-label="Close menu">✕</button>
          </div>

          <!-- Profile & Log Out section in Drawer -->
          <div class="mobile-drawer-account-card">
            <div class="drawer-account-header">
              <div class="drawer-account-avatar">${userInitials}</div>
              <div class="drawer-account-info">
                <strong>${esc(state.user.ownerName)}</strong>
                <span>${esc(isDemo ? "Demo Preview" : (isSuperAdmin ? "Super Admin" : (state.user.gymName || "Website Admin")))}</span>
                ${state.user.ownerLoginId ? `<small>${esc(state.user.ownerLoginId)}</small>` : ""}
              </div>
            </div>
            ${isDemo ? `
              <div style="display:flex;flex-direction:column;gap:6px;width:100%;margin-top:8px">
                <button class="btn btn-outline btn-sm demo-tour-btn" data-action="open-demo-tour" style="width:100%">✨ What You Get (Tour)</button>
                <button class="btn btn-ghost btn-sm drawer-logout-btn" data-action="exit-demo" title="Exit demo session">
                  <span>Exit demo</span> ✕
                </button>
              </div>
            ` : `
              <div style="display:flex;gap:8px;width:100%;margin-top:8px">
                ${state.user.role !== "receptionist" ? `<button class="btn btn-ghost btn-sm" data-page="account-security" style="flex:1;font-size:11px;padding:6px 8px">🔒 Security</button>` : ""}
                <button class="btn btn-ghost btn-sm drawer-logout-btn" data-action="logout" title="Sign out of workspace" style="${state.user.role !== 'receptionist' ? 'flex:1;margin-top:0' : ''}">
                  <span>Log out</span> ➔
                </button>
              </div>
            `}
          </div>

          <!-- Navigation items -->
          <div class="mobile-drawer-nav-section">
            <div class="nav-label">${isDemo ? "AVAILABLE PAGES" : "WORKSPACE PAGES"}</div>
            <nav class="mobile-drawer-nav">
              ${navPages.map(k => `
                <button data-page="${k}" class="mobile-drawer-link ${state.page===k?"active":""}">
                  <span class="nav-icon">${icons[k]}</span>
                  <span class="nav-text">${titles[k]}</span>
                  ${state.page===k ? `<span class="active-dot">●</span>` : `<span class="nav-arrow">›</span>`}
                </button>
              `).join("")}
            </nav>
          </div>

          <!-- Legal / Support links in Drawer -->
          <div class="mobile-drawer-footer">
            <div class="mobile-drawer-footer-links">
              <a href="/about" data-page="about">About</a>
              <a href="/contact" data-page="contact">Support</a>
              <a href="/privacy" data-page="privacy">Privacy</a>
              <a href="/terms" data-page="terms">Terms</a>
              <a href="/data-deletion" data-page="data-deletion">Deletion</a>
            </div>
            <p class="mobile-drawer-copy">GymLedger · ${state.user.gymStatus==="suspended"?"Workspace Suspended":"Private Workspace"}</p>
          </div>
        </aside>

        <main class="content" id="page-content"><div class="loading">LOADING DATA…</div></main>
      </section>
      <div id="gl-gooey-root">${!isSuperAdmin ? renderGooeyQuickMenu() : ""}</div>
    </div>
  `;
}

async function loadData() {
  if (state.user?.role === "super_admin" && OWNER_ONLY_PAGES.includes(state.page)) {
    state.page = "dashboard";
  }

  // Query subscription status for active gym accounts (Requirement 4 & 5)
  if (state.user && state.user.role !== "super_admin" && !state.user.isDemo && state.user.role !== "demo") {
    try {
      const sub = await api("/api/subscription/status").catch(() => null);
      if (sub && sub.ok) {
        state.subscription = sub;
        state.user.subscriptionStatus = sub.status;
        state.user.subscriptionDaysLeft = sub.daysLeft;
        state.user.subscriptionGraceDaysLeft = sub.graceDaysLeft;

        setTimeout(() => {
          if (window.GLSub) {
            if (sub.status === "trial") {
              window.GLSub.showTrial(sub.daysLeft);
            } else if (sub.status === "past_due") {
              window.GLSub.showPastDue(sub.graceDaysLeft);
            } else if (sub.status === "expired") {
              window.GLSub.showExpired({
                members: sub.totalMembers,
                isOwner: sub.isOwner,
                exportUrl: sub.exportUrl
              });
            }
          }
        }, 50);
      }
    } catch {}

    // Resume chosen plan if visitor selected one before login/signup
    try {
      const pendingPlan = sessionStorage.getItem("gl_chosen_plan");
      if (pendingPlan && (state.user.role === "gym_owner" || state.user.role === "owner")) {
        sessionStorage.removeItem("gl_chosen_plan");
        setTimeout(() => {
          document.dispatchEvent(new CustomEvent("gl-subscribe", { detail: { plan: pendingPlan } }));
        }, 200);
      }
    } catch {}
  }

  if (state.page==="dashboard") {
    const qParams = new URLSearchParams();
    if (state.attendanceFilters.from) qParams.set("from", state.attendanceFilters.from);
    if (state.attendanceFilters.to) qParams.set("to", state.attendanceFilters.to);
    if (state.attendanceFilters.q) qParams.set("q", state.attendanceFilters.q);
    const [dash, plans, trainers, attData, absentData] = await Promise.all([
      api("/api/dashboard").catch(err => {
        if (err.status === 402) {
          return { totalMembers: err.data?.totalMembers || 0, subscriptionExpired: true };
        }
        throw err;
      }),
      getCachedPlans(),
      getCachedTrainers(),
      state.user?.role !== "super_admin"
        ? api(`/api/attendance?${qParams.toString()}`).catch(() => ({ items: [], checkInsToday: 0 }))
        : Promise.resolve({ items: [], checkInsToday: 0 }),
      state.user?.role !== "super_admin"
        ? api(`/api/attendance/absent?days=${state.absentFilterDays || 7}`).catch(() => ({ items: [], total: 0 }))
        : Promise.resolve({ items: [], total: 0 })
    ]);
    state.dashboard = dash;
    if (dash?.subscriptionExpired && window.GLSub) {
      window.GLSub.showExpired({
        members: dash.totalMembers || 0,
        isOwner: state.user?.role === "gym_owner" || state.user?.role === "owner",
        exportUrl: "/api/owner/export"
      });
    }
    state.liveCount = dash?.liveCount ?? 0;
    state.plans = plans;
    state.trainers = trainers;
    state.attendance = attData.items || [];
    state.attendanceCountToday = attData.checkInsToday ?? (dash?.checkInsToday ?? 0);
    state.absentMembers = absentData?.items || [];
    state.absentTotal = absentData?.total ?? (dash?.absentMembers ?? 0);
  }
  if (state.page==="members" || state.page==="all-members") {
    const qParams = new URLSearchParams();
    if (state.memberFilters.q) qParams.set("q", state.memberFilters.q);
    if (state.memberFilters.status && state.memberFilters.status !== "all") qParams.set("status", state.memberFilters.status);
    if (state.memberFilters.sortBy) qParams.set("sortBy", state.memberFilters.sortBy);
    if (state.memberFilters.sortOrder) qParams.set("sortOrder", state.memberFilters.sortOrder);
    if (state.memberFilters.page) qParams.set("page", state.memberFilters.page);
    if (state.memberFilters.limit) qParams.set("limit", state.memberFilters.limit);
    const res = await api(`/api/members?${qParams.toString()}`);
    state.memberDirectory = res;
    state.members = res.items || [];
  }
  if (state.page==="plans") state.plans = await getCachedPlans(true);
  if (state.page==="payments") {
    state.payments = (await api("/api/payments")).items || [];
  }
  if (state.page==="monthly-collections") {
    const currentMonth = today().slice(0, 7);
    const paymentsRes = await api(`/api/payments?month=${currentMonth}&limit=200`);
    state.monthlyPayments = paymentsRes.items || [];
    state.monthlyTotalPaise = paymentsRes.totalPaise ?? paymentsRes.total_paise ?? 0;
    state.monthlyCurrentMonth = currentMonth;
  }
  if (state.page==="trials") {
    const qParams = new URLSearchParams();
    if (state.trialFilters.q) qParams.set("q", state.trialFilters.q);
    if (state.trialFilters.status && state.trialFilters.status !== "all") qParams.set("status", state.trialFilters.status);
    if (state.trialFilters.from) qParams.set("from", state.trialFilters.from);
    if (state.trialFilters.to) qParams.set("to", state.trialFilters.to);
    const [res, plans] = await Promise.all([
      api(`/api/trials?${qParams.toString()}`),
      getCachedPlans()
    ]);
    state.trials = res.items || [];
    state.trialStats = res.stats || {};
    state.plans = plans;
  }
  if (state.page==="trainers") state.trainers = await getCachedTrainers(true);
  if (state.page==="super-admin") {
    state.adminGyms = (await api("/api/super-admin/gyms")).items;
    try {
      const ar = await api("/api/super-admin/account-requests");
      state.adminAccountRequests = ar.items || [];
    } catch {
      state.adminAccountRequests = [];
    }
    try {
      const cpn = await api("/api/coupons");
      state.adminCoupons = cpn.coupons || [];
    } catch {
      state.adminCoupons = [];
    }
  }
  if (state.page==="business-suite") {
    try {
      const [ops,expenses,members,plans,assignments,invoices] = await Promise.all([
        api("/api/operations/summary"),
        api("/api/expenses"),
        api("/api/members"),
        api("/api/plans"),
        api("/api/assignments"),
        api("/api/invoices")
      ]);
      state.operations = ops || {};
      state.expenses = expenses?.items || [];
      state.members = members?.items || [];
      state.plans = plans?.items || [];
      state.assignments = assignments?.items || [];
      state.invoices = invoices?.items || [];
    } catch (err) {
      console.warn("GymLedger business-suite data load warning:", err?.message || err);
      state.operations = state.operations || {};
      state.expenses = state.expenses || [];
      state.members = state.members || [];
      state.plans = state.plans || [];
      state.assignments = state.assignments || [];
      state.invoices = state.invoices || [];
    }
  }
  if (state.page === "subscription") {
    try {
      const sub = await api("/api/subscription/status").catch(() => null);
      if (sub && sub.ok) {
        state.subscription = sub;
        if (state.user) {
          state.user.subscriptionStatus = sub.status;
          state.user.subscriptionDaysLeft = sub.daysLeft;
          state.user.subscriptionGraceDaysLeft = sub.graceDaysLeft;
        }
      }
    } catch (err) {
      console.warn("Subscription load warning:", err);
    }
  }
  if (state.page==="owner-controls") {
    try {
      const [profileRes, trainersRes, otpRes] = await Promise.all([
        api("/api/gym/public-profile").catch(() => ({ publicListing: false, instagram: null })),
        api("/api/trainers").catch(() => ({ items: [] })),
        api("/api/settings/whatsapp-otp").catch(() => ({ whatsappOtpEnabled: false }))
      ]);
      state.publicProfile = profileRes || { publicListing: false, instagram: null };
      state.trainers = trainersRes?.items || [];
      state.whatsappOtpEnabled = Boolean(otpRes?.whatsappOtpEnabled);
    } catch {
      state.publicProfile = state.publicProfile || { publicListing: false, instagram: null };
      state.trainers = state.trainers || [];
      state.whatsappOtpEnabled = false;
    }
  }
  if (state.page==="trainers") {
    try {
      const trainersRes = await api("/api/trainers").catch(() => ({ items: [] }));
      state.trainers = trainersRes?.items || [];
    } catch {
      state.trainers = [];
    }
  }
  if (state.page === "website-settings") {
    try {
      state.websiteSettings = await api("/api/owner/website");
    } catch (err) {
      console.warn("Website settings load warning:", err?.message || err);
      state.websiteSettings = state.websiteSettings || { website: {}, plans: [], trainers: [] };
    }
  }
  if (state.page === "account-security") {
    try {
      const [summaryRes, sessionsRes, activityRes, staffRes] = await Promise.all([
        api("/api/account/summary").catch(() => ({})),
        api("/api/account/sessions").catch(() => ({ sessions: [] })),
        api("/api/account/login-activity").catch(() => ({ items: [] })),
        api("/api/account/staff").catch(() => ({ staff: [] }))
      ]);
      state.accountSummary = summaryRes || {};
      state.activeSessions = sessionsRes?.sessions || [];
      state.loginActivity = activityRes?.items || [];
      state.staffAccounts = staffRes?.staff || [];
    } catch (err) {
      console.warn("Account security data load warning:", err);
      state.accountSummary = state.accountSummary || {};
      state.activeSessions = state.activeSessions || [];
      state.loginActivity = state.loginActivity || [];
      state.staffAccounts = state.staffAccounts || [];
    }
  }
  if (state.page === "shop") {
    try {
      const billingRes = await api("/api/shop/billing").catch(() => null);
      if (billingRes && billingRes.ok) {
        state.shop.billing = billingRes;
        if (billingRes.lastPaymentMethod) {
          state.shop.lastPaymentMethod = billingRes.lastPaymentMethod;
        }
      }
      if (state.user?.role !== "receptionist") {
        const [prodRes, colRes] = await Promise.all([
          api("/api/shop/products").catch(() => ({ products: [] })),
          api("/api/shop/collections").catch(() => null)
        ]);
        state.shop.products = prodRes?.products || [];
        state.shop.collections = colRes || null;
      }
    } catch (err) {
      console.warn("Shop data load warning:", err?.message || err);
    }
  }
}

function isSampleItem(item) {
  if (!item) return false;
  if (typeof item === "string") return item.includes("(Sample)") || item.toLowerCase().includes("sample");
  const name = item.full_name || item.name || item.member_name || item.fullName || item.trainer_name || "";
  const notes = item.notes || "";
  const email = item.email || "";
  return name.includes("(Sample)") || notes.includes("(Sample)") || email.toLowerCase().includes("sample");
}

function sampleBadge(item) {
  return isSampleItem(item) ? `<span class="badge badge-sample">SAMPLE</span>` : "";
}

const PAGE_GUIDES = {
  shop: {
    title: "Gym Shop & Quick Billing",
    icon: "🛍️",
    sections: [
      { heading: "⚡ Under 5-Second Checkout", text: "Tap quick item buttons or enter a custom amount, then tap Cash, UPI, or Card for instant billing." },
      { heading: "↺ 10-Second Quick Undo", text: "Made a mistake? Tap Undo within 10 seconds to reverse the sale and restore product stock automatically." },
      { heading: "🧾 Instant Receipts", text: "Print or WhatsApp receipts on demand. Numbered SHOP- receipts are tracked separately from membership collections." }
    ]
  },
  dashboard: {
    title: "Gym Overview",
    icon: "◫",
    sections: [
      { heading: "Key Metrics", text: "Tap any stat card (Total Members, Active, Expiring, Revenue) to jump straight into detailed filtered lists." },
      { heading: "⚡ Quick Check-in", text: "Quickly look up members by 4-digit ID, permanent ID, or phone number to register attendance without leaving the dashboard." },
      { heading: "Sample Data", text: "New to GymLedger? Load realistic sample data to test workflows, and clear it in one click when you're ready for your real gym members." }
    ]
  },
  attendance: {
    title: "Attendance & Check-in",
    icon: "✓",
    sections: [
      { heading: "Recording Check-Ins", text: "Type or scan the member's ID or phone number and press Enter. The system validates active membership status and warns if expired." },
      { heading: "Live Gym Count", text: "The counter automatically updates in real-time as members enter and leave." },
      { heading: "Walk-in Free Trials", text: "You can also check in trial visitors using their Trial ID (e.g. TRL-101)." }
    ]
  },
  members: {
    title: "Member Directory",
    icon: "👥",
    sections: [
      { heading: "Adding Members", text: "Click '+ Add member' to register a new member with their plan, start date, and optional personal trainer." },
      { heading: "Row Actions", text: "Use the actions menu on each row to Edit details, Renew plans, Pause/Resume memberships, or Delete records." },
      { heading: "Searching & Filters", text: "Filter by Active, Expiring Soon, or Expired to easily follow up on pending renewals." }
    ]
  },
  plans: {
    title: "Membership Plans",
    icon: "📋",
    sections: [
      { heading: "Creating Plans", text: "Define recurring durations (e.g., 30 days for 1 Month, 90 days for Quarterly, 365 days for Annual) and set your pricing in ₹ Rupees." },
      { heading: "Plan Assignment", text: "When adding or renewing members, select from your active plans to automatically compute expiry dates." }
    ]
  },
  payments: {
    title: "Fees & Payment Ledger",
    icon: "₹",
    sections: [
      { heading: "Recording Fees", text: "Record payments via Cash, UPI, or Card. Set payment date and reference number." },
      { heading: "Digital Receipts", text: "Each payment generates a verifiable receipt link with payment confirmation." },
      { heading: "Monthly Breakdown", text: "Inspect collections grouped by month in the Monthly Collections view." }
    ]
  },
  trainers: {
    title: "Trainers & Coaches",
    icon: "🏋️",
    sections: [
      { heading: "Staff Profiles", text: "Add your personal trainers, coaches, and staff with their specialties and contact numbers." },
      { heading: "Public Visibility", text: "Choose which certified trainers appear on your gym's public landing page." }
    ]
  },
  trials: {
    title: "Trial Visitors",
    icon: "⏳",
    sections: [
      { heading: "Tracking Leads", text: "Log prospective members visiting for free trial sessions or walk-in inquiries." },
      { heading: "Convert to Member", text: "Click 'Convert to Member' on any trial record to seamlessly register them without re-entering their details." }
    ]
  },
  "website-settings": {
    title: "Website & Landing Page",
    icon: "🌐",
    sections: [
      { heading: "Public Presence", text: "Showcase your gym address, phone, opening hours, facilities, and Instagram link." },
      { heading: "Lead Generation", text: "Visitors to your public landing page can book free trial passes that show up directly in your dashboard." }
    ]
  },
  "account-security": {
    title: "Account & Security",
    icon: "🔒",
    sections: [
      { heading: "Password Management", text: "Change your password with high entropy verification and automatic logout of other sessions." },
      { heading: "Active Sessions", text: "Review active devices and browsers logged into your account. Revoke suspicious sessions in one click." },
      { heading: "Staff Accounts", text: "Create restricted receptionist accounts for front-desk staff without granting owner privileges." }
    ]
  },
  "owner-controls": {
    title: "Data & Ownership",
    icon: "⚙",
    sections: [
      { heading: "Gym Profile", text: "Update your gym name, city, state, pin code, and contact information." },
      { heading: "Data Exports", text: "Export complete member rosters and attendance records in CSV format anytime." },
      { heading: "Sample Data", text: "Load or clear demo sample data to test all platform features safely." }
    ]
  },
  "monthly-collections": {
    title: "Monthly Collections",
    icon: "₹",
    sections: [
      { heading: "Revenue Tracking", text: "View monthly financial totals and payment itemization." },
      { heading: "Receipt Inspection", text: "Click any receipt number to review payment verification details." }
    ]
  },
  "member-history": {
    title: "Member History",
    icon: "🔍",
    sections: [
      { heading: "Phone Lookup", text: "Search by exact 10-digit mobile number to view cross-session registration and attendance history." }
    ]
  },
  "business-suite": {
    title: "Business Suite",
    icon: "📊",
    sections: [
      { heading: "Multi-branch Management", text: "Manage branches, expenses, staff rosters, and member progress." }
    ]
  },
  "super-admin": {
    title: "Super Admin",
    icon: "🛡",
    sections: [
      { heading: "System Controls", text: "Monitor all registered gyms, tenant statuses, and audit security events." }
    ]
  }
};

function openPageHelpModal(pageKey) {
  const guide = PAGE_GUIDES[pageKey] || PAGE_GUIDES.dashboard;
  const pageTitle = titles[pageKey] || guide.title || "GymLedger";

  const existing = document.getElementById("page-help-modal");
  if (existing) existing.remove();

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop page-help-backdrop";
  backdrop.id = "page-help-modal";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-labelledby", "help-modal-title");

  const sectionsHtml = (guide.sections || []).map(s => `
    <div class="help-guide-section">
      <h4><span>${s.icon || '📌'}</span> ${esc(s.heading)}</h4>
      <p>${esc(s.text)}</p>
    </div>
  `).join("");

  backdrop.innerHTML = `
    <div class="modal" style="max-width:480px;border:1px solid rgba(141,250,4,0.3)">
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:20px;line-height:1">${icons[pageKey] || '💡'}</span>
          <div>
            <h3 id="help-modal-title" style="margin:0;font-size:16px">${esc(pageTitle)} Guide</h3>
            <small class="muted">Quick reference &amp; shortcuts</small>
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-help aria-label="Close guide" style="min-width:36px;min-height:36px;padding:0;font-size:18px">✕</button>
      </div>
      <div class="help-modal-body">
        ${sectionsHtml}
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:flex-end">
          <button type="button" class="btn btn-primary btn-sm" data-close-help style="min-height:40px;padding:0 20px">Got it 👍</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  const closeFn = () => {
    backdrop.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", escHandler);
  };

  const escHandler = (e) => {
    if (e.key === "Escape") closeFn();
  };

  document.addEventListener("keydown", escHandler);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest("[data-close-help]")) {
      closeFn();
    }
  });
}

function pageHead(title,desc,action) {
  title = esc(title);
  desc = esc(desc);
  let actionHtml = action || "";
  if (state.user?.role === "demo" && actionHtml) {
    actionHtml = actionHtml.replace(/<button\b([^>]*)>/gi, (match, attrs) => {
      if (attrs.includes("data-demo-disabled") || attrs.includes("demo-tour-btn") || attrs.includes("back-to-dashboard-btn")) return match;
      return `<button ${attrs} class="demo-disabled" data-demo-disabled="true" title="Register to use this feature">`;
    });
  }
  const helpBtn = `<button type="button" class="page-help-icon-btn" data-action="open-page-help" title="Quick guide for ${esc(title)}" aria-label="Page help guide">?</button>`;
  return `<div class="page-head"><div class="page-head-left"><div class="page-head-title-row" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h1>${title}</h1>${helpBtn}</div><p>${desc}</p></div>${actionHtml}</div>`;
}

// -------------------------------------------------------------
// PART A: Dedicated Gym Attendance Tab & Quick Check-in Logic
// -------------------------------------------------------------
let isSubmittingCheckin = false;
let checkinDebounceTimer = null;

async function handleAttendanceCheckIn(e) {
  if (e) e.preventDefault();
  const form = $("#attendance-checkin-form");
  if (!form) return;
  const input = $("#attendance-member-input", form);
  const btn = $("#attendance-submit-btn", form);
  const feedback = $("#attendance-feedback", form);
  if (!input) return;

  const raw = (input.value || "").trim();
  if (!raw) {
    toast("Please enter a Gym Member Number or scan pass.", true);
    input.focus();
    return;
  }

  if (isSubmittingCheckin) return;
  isSubmittingCheckin = true;

  try {
    let res;
    await withSaveToggle(btn, async () => {
      res = await api("/api/check-in/confirm", {
        method: "POST",
        body: JSON.stringify({ identifier: raw })
      });
    }, { savedLabel: "Checked In ✓", loadingDuration: 400, successDuration: 750 });

    state.attendanceCountToday = res.checkInsToday;
    const countBadge = $("#attendance-today-count");
    if (countBadge) countBadge.textContent = res.checkInsToday;
    if (state.dashboard) state.dashboard.checkInsToday = res.checkInsToday;
    const metricToday = $("#metric-checkins-today");
    if (metricToday) metricToday.textContent = res.checkInsToday;

    if (feedback) {
      const isTrial = !!res.isTrial;
      feedback.innerHTML = `
        <div class="checkin-success-banner" style="margin-top:12px">
          <div class="checkin-success-main">
            <div class="checkin-success-heading">
              <span class="checkin-success-check">✓ ${isTrial ? 'Trial Check-in' : 'Check-in'} recorded</span>
              <span class="checkin-success-date">at ${esc(res.timeFormatted || new Date().toLocaleTimeString())}:</span>
            </div>
            <div class="checkin-success-member">
              <strong class="checkin-success-name">${esc(res.fullName)}</strong>
              <span class="${isTrial ? 'trial-id-badge' : 'member-id-badge'}"><span class="mono-code">${esc(res.trialCode || res.memberCode)}</span></span>
              ${res.planName ? `<span class="muted" style="font-size:12px">(${esc(res.planName)})</span>` : ""}
              ${isTrial ? `<span class="badge trial">Trial Visit</span>` : ""}
            </div>
          </div>
          <div class="checkin-success-stats">
            <span class="checkin-success-stat-label">Today's total:</span>
            <span class="checkin-success-stat-count"><strong style="color:var(--green)">${res.checkInsToday}</strong> visits</span>
          </div>
        </div>
      `;
    }

    toast(`Check-in recorded for ${res.fullName}!`);

    // Reload recent check-ins table
    try {
      const qParams = new URLSearchParams();
      if (state.attendanceFilters.from) qParams.set("from", state.attendanceFilters.from);
      if (state.attendanceFilters.to) qParams.set("to", state.attendanceFilters.to);
      if (state.attendanceFilters.q) qParams.set("q", state.attendanceFilters.q);
      const attData = await api(`/api/attendance?${qParams.toString()}`);
      state.attendance = attData.items || [];
      state.attendanceCountToday = attData.checkInsToday ?? res.checkInsToday;
      const tbody = $("#attendance-table-body");
      if (tbody) tbody.innerHTML = attendanceRows();
    } catch {}

    // Clear input & refocus immediately for next member
    input.value = "";
    input.focus();
  } catch (err) {
    const errMsg = err.message || "Failed to record check-in.";
    let bannerContent = `<div class="alert" style="margin-top:12px">${esc(errMsg)}</div>`;

    if (err.hasOpenVisit || (err.duplicate && (err.hasOpenVisit || errMsg.toLowerCase().includes("open visit")))) {
      const openMemId = err.memberId || err.data?.memberId || "";
      const openAttId = err.openAttendanceId || err.data?.openAttendanceId || "";
      const openName = err.fullName || err.data?.fullName || "Member";
      bannerContent = `
        <div class="checkin-success-banner" style="margin-top:12px;background:var(--surface-2);border-color:var(--green);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div>
            <span style="color:var(--green);font-weight:700">🟢 Member Currently Inside Gym:</span>
            <span style="margin-left:6px">${esc(errMsg)}</span>
          </div>
          <button type="button" class="btn btn-warning btn-sm btn-confirm-checkout" data-confirm-checkout="${esc(openMemId)}" data-attendance-id="${esc(openAttId)}" data-member-name="${esc(openName)}">Check Out Now ↗</button>
        </div>
      `;
    } else if (err.duplicate || errMsg.toLowerCase().includes("already checked in")) {
      bannerContent = `
        <div class="checkin-success-banner" style="margin-top:12px;background:var(--surface-2);border-color:var(--accent)">
          <div>
            <span style="color:var(--text);font-weight:700">ℹ Already Checked In:</span>
            <span style="margin-left:6px">${esc(errMsg)}</span>
          </div>
        </div>
      `;
    } else if (err.expired || errMsg.toLowerCase().includes("expired")) {
      const memId = err.memberId || "";
      const isTrial = err.data?.isTrial || err.data?.trialId;
      bannerContent = `
        <div class="alert" style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div><strong>${isTrial ? 'Trial Expired / Completed:' : 'Membership Expired:'}</strong> ${esc(errMsg)}</div>
          ${isTrial && err.data?.trialId ? `<button type="button" class="btn btn-primary btn-sm" style="background:var(--accent)" data-trial-convert="${esc(err.data.trialId)}">Convert to Member →</button>` : memId ? `<button type="button" class="btn btn-danger btn-sm" data-renew-member="${esc(memId)}">Renew Membership →</button>` : ""}
        </div>
      `;
    } else if (err.paused || errMsg.toLowerCase().includes("paused") || errMsg.toLowerCase().includes("frozen")) {
      bannerContent = `
        <div class="alert" style="margin-top:12px;background:var(--border);border-color:#d97706;color:#fde68a">
          <strong>Membership Paused / Frozen:</strong> ${esc(errMsg)}
        </div>
      `;
    } else if (err.notFound || errMsg.toLowerCase().includes("not found")) {
      bannerContent = `
        <div class="alert" style="margin-top:12px">
          <strong>Record Not Found:</strong> ${esc(errMsg)} (Check Member ID e.g. ${esc(state.user?.gymCodePrefix||'IRO')}-5831 or Trial ID e.g. TRL-${esc(state.user?.gymCodePrefix||'IRO')}-1234)
        </div>
      `;
    }

    if (feedback) feedback.innerHTML = bannerContent;
    toast(err.message, true);
    input.select();
    input.focus();
  } finally {
    isSubmittingCheckin = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Check In ↵";
    }
  }
}

function exportAttendanceCsv() {
  const rows = state.attendance || [];
  const headers = ["Member", "Gym Number", "Attendance Date", "Check-In Time", "Check-Out Time", "Plan"];
  const csvRows = [headers.join(",")];
  for (const a of rows) {
    const checkinTime = a.created_at ? new Date(a.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";
    const checkoutTime = a.check_out_time ? new Date(a.check_out_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";
    const isTrial = Number(a.is_trial) === 1 || String(a.member_code || "").startsWith("TRL-");
    const plan = isTrial ? "Trial Visit" : (a.plan_name || "General");
    const escapeCsv = (val) => `"${String(val || "").replace(/"/g, '""')}"`;
    csvRows.push([
      escapeCsv(a.member_name),
      escapeCsv(a.member_code || "—"),
      escapeCsv(a.attended_on),
      escapeCsv(checkinTime),
      escapeCsv(checkoutTime),
      escapeCsv(plan)
    ].join(","));
  }
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const filterFrom = state.attendanceFilters?.from || today();
  a.download = `gymledger-attendance-${filterFrom}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
if (typeof window !== "undefined") {
  window.exportAttendanceCsv = exportAttendanceCsv;
}

function attendanceRows() {
  const rows = state.attendance || [];
  if (!rows.length) {
    return `<tr><td colspan="7"><div class="empty">No check-in records found for this query. Enter a Gym Member Number or Trial ID above to record attendance.</div></td></tr>`;
  }
  return rows.map(a => {
    const checkinTime = a.created_at ? new Date(a.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";
    const checkoutTime = a.check_out_time ? new Date(a.check_out_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : null;
    const isTrial = Number(a.is_trial) === 1 || String(a.member_code || "").startsWith("TRL-");
    const badgeClass = isTrial ? "trial-id-badge" : "member-id-badge";
    const isInside = !isTrial && !a.check_out_time && a.attended_on === today();
    return `
      <tr id="attendance-row-${esc(a.id)}">
        <td>
          <strong>${esc(a.member_name)}</strong> ${sampleBadge(a)}
          ${isTrial ? `<span class="badge trial" style="margin-left:6px;font-size:9px">Trial Visit</span>` : isInside ? `<span class="badge" style="margin-left:6px;font-size:9px;color:var(--green);border-color:var(--green)">Inside Gym <span class="live-pulse-dot" style="width:6px;height:6px"></span></span>` : ""}
        </td>
        <td>
          <span class="${badgeClass}">
            <span class="mono-code">${esc(a.member_code || "—")}</span>
            <button type="button" class="copy-btn" data-copy="${esc(a.member_code || "")}" title="Copy ID">⎘</button>
          </span>
        </td>
        <td>${esc(a.attended_on)}</td>
        <td style="font-family:'DM Mono',monospace;font-size:12px">
          <span style="color:var(--green)">${esc(checkinTime)}</span>
        </td>
        <td style="font-family:'DM Mono',monospace;font-size:12px">
          ${checkoutTime ? `<span style="color:var(--green)">${esc(checkoutTime)}</span>` : `<span class="muted">—</span>`}
        </td>
        <td>${isTrial ? `<span class="badge trial">Trial Visit</span>` : esc(a.plan_name || "General")}</td>
        <td style="display:flex;gap:6px;align-items:center">
          ${isInside ? `
            <button type="button" class="btn btn-warning btn-sm"
              data-confirm-checkout="${esc(a.member_id)}"
              data-attendance-id="${esc(a.id)}"
              data-member-name="${esc(a.member_name)}">
              Check Out ↗
            </button>
          ` : ""}
          <button type="button" class="btn btn-danger btn-sm" data-delete-attendance="${esc(a.id)}" data-member-name="${esc(a.member_name)}">Delete</button>
        </td>
      </tr>
    `;
  }).join("");
}

// -------------------------------------------------------------
// Live Pass Scanner & Audio Feedback (QR Auto & Barcode Mode)
// -------------------------------------------------------------
function playScanTone(type = "success") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "success") {
      // Crisp high pitch chime for check-in
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "warning") {
      // Warm amber chime for checkout
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.18);
    } else if (type === "error") {
      // Double low buzz for blocked/invalid
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.25);
    } else {
      // Neutral tone for duplicate / completed
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    }
  } catch {}
}

let scannerActive = false;
let scannerStream = null;
let scannerAnimFrame = null;
let lastScannedCode = null;
let scanCooldownUntil = 0;
let scannerFacingMode = "environment";
let isProcessingScan = false;
let showManualFallbackInAutoMode = false;

async function startPassScanner() {
  const video = $("#attendance-scanner-video");
  const statusOverlay = $("#scanner-camera-status");
  const statusText = $("#scanner-status-text");
  if (!video) return;

  if (scannerStream) {
    stopPassScanner();
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (statusOverlay) {
      statusOverlay.style.display = "flex";
      if (statusText) statusText.textContent = "Camera access is not supported on this browser/device.";
    }
    return;
  }

  try {
    if (statusOverlay) {
      statusOverlay.style.display = "none";
    }
    scannerStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: scannerFacingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });
    video.srcObject = scannerStream;
    await video.play().catch(() => {});
    scannerActive = true;
    startScanLoop();
  } catch (err) {
    scannerActive = false;
    if (statusOverlay) {
      statusOverlay.style.display = "flex";
      if (statusText) statusText.textContent = "Camera access denied or unavailable. USB barcode reader or manual entry is ready.";
    }
  }
}

function stopPassScanner() {
  scannerActive = false;
  if (scannerAnimFrame) {
    cancelAnimationFrame(scannerAnimFrame);
    scannerAnimFrame = null;
  }
  if (scannerStream) {
    try {
      scannerStream.getTracks().forEach(t => t.stop());
    } catch {}
    scannerStream = null;
  }
  const video = $("#attendance-scanner-video");
  if (video) video.srcObject = null;
}

function startScanLoop() {
  const video = $("#attendance-scanner-video");
  const canvas = $("#attendance-scanner-canvas") || document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  let barcodeDetector = null;
  if ("BarcodeDetector" in window) {
    try {
      barcodeDetector = new window.BarcodeDetector({ formats: ["qr_code", "code_128", "code_39", "ean_13"] });
    } catch {}
  }

  async function tick() {
    if (!scannerActive || !video || video.readyState < 2) {
      if (scannerActive) scannerAnimFrame = requestAnimationFrame(tick);
      return;
    }

    const now = Date.now();
    if (now >= scanCooldownUntil && !isProcessingScan) {
      try {
        if (barcodeDetector) {
          const codes = await barcodeDetector.detect(video);
          if (codes && codes.length > 0 && codes[0].rawValue) {
            handleScannedCode(codes[0].rawValue.trim());
          }
        } else if (typeof window.jsQR === "function") {
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          if (vw && vh) {
            if (canvas.width !== vw || canvas.height !== vh) {
              canvas.width = vw;
              canvas.height = vh;
            }
            ctx.drawImage(video, 0, 0, vw, vh);
            const imgData = ctx.getImageData(0, 0, vw, vh);
            const qr = window.jsQR(imgData.data, vw, vh, { inversionAttempts: "dontInvert" });
            if (qr && qr.data) {
              handleScannedCode(qr.data.trim());
            }
          }
        }
      } catch (err) {
        // Continue scanning next frame
      }
    }

    if (scannerActive) {
      scannerAnimFrame = requestAnimationFrame(tick);
    }
  }

  scannerAnimFrame = requestAnimationFrame(tick);
}

async function handleScannedCode(code) {
  if (!code || isProcessingScan) return;
  const now = Date.now();
  if (code === lastScannedCode && now < scanCooldownUntil) return;

  isProcessingScan = true;
  lastScannedCode = code;
  scanCooldownUntil = now + 3000;

  const card = $("#scanner-result-card");
  if (card) {
    card.innerHTML = `
      <div style="font-size:36px;animation:spin 1s linear infinite">⏳</div>
      <h3 style="margin:8px 0;font-size:18px;color:#a9b4ad">Verifying Pass…</h3>
    `;
  }

  try {
    const res = await api("/api/attendance/scan", {
      method: "POST",
      body: JSON.stringify({ code })
    });

    const isDue = res.action === "due";
    const isPaused = res.action === "paused";
    const isCheckin = res.action === "checked_in";
    const isCheckout = res.action === "checked_out";
    const isBlocked = res.action === "blocked";
    const isDuplicate = res.action === "duplicate";
    const isCompleted = res.action === "completed";

    if (isCheckin) playScanTone("success");
    else if (isCheckout || isDue || isPaused) playScanTone("warning");
    else if (isBlocked) playScanTone("error");
    else playScanTone("neutral");

    let bg = "#101613";
    let border = "#1f2924";
    let titleColor = "#8dfa04";
    let titleIcon = "✓";
    let titleText = "Checked In";

    if (isDue) {
      bg = "rgba(245, 158, 11, 0.15)";
      border = "#f59e0b";
      titleColor = "#f59e0b";
      titleIcon = "⚠";
      titleText = "SUBSCRIPTION DUE";
    } else if (isPaused) {
      bg = "rgba(245, 158, 11, 0.15)";
      border = "#f59e0b";
      titleColor = "#f59e0b";
      titleIcon = "⏸";
      titleText = "MEMBERSHIP PAUSED";
    } else if (isCheckin) {
      bg = "rgba(16, 185, 129, 0.12)";
      border = "var(--green)";
      titleColor = "var(--green)";
      titleIcon = "✓";
      titleText = "Checked In";
      if (!state.openVisits) state.openVisits = {};
      if (res.memberId) state.openVisits[res.memberId] = true;
    } else if (isCheckout) {
      bg = "rgba(245, 158, 11, 0.12)";
      border = "#f59e0b";
      titleColor = "#f59e0b";
      titleIcon = "↗";
      titleText = `Checked Out (${res.duration || 'Session ended'})`;
      if (state.openVisits && res.memberId) delete state.openVisits[res.memberId];
    } else if (isBlocked) {
      bg = "rgba(239, 68, 68, 0.15)";
      border = "#ef4444";
      titleColor = "#ef4444";
      titleIcon = "✕";
      titleText = "Access Blocked";
    } else if (isDuplicate) {
      bg = "rgba(100, 116, 139, 0.12)";
      border = "#64748b";
      titleColor = "#94a3b8";
      titleIcon = "ℹ";
      titleText = "Already Checked In";
    } else if (isCompleted) {
      bg = "rgba(100, 116, 139, 0.12)";
      border = "#64748b";
      titleColor = "#94a3b8";
      titleIcon = "✓";
      titleText = "Visit Completed Today";
    }

    if (card) {
      card.style.background = bg;
      card.style.borderColor = border;
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:12px">
          ${res.photoUrl ? `<img src="${esc(res.photoUrl)}" style="width:68px;height:68px;border-radius:14px;object-fit:cover;border:2px solid ${border}" alt="Photo">` : `<div style="width:68px;height:68px;border-radius:14px;background:#17221c;display:flex;align-items:center;justify-content:center;font-size:32px">👤</div>`}
          <div style="text-align:left">
            <div style="font-size:12px;font-weight:700;color:${titleColor};text-transform:uppercase;letter-spacing:0.5px">${titleIcon} ${titleText}</div>
            <h2 style="margin:2px 0;font-size:22px;color:#eef2ee">${esc(res.memberName || 'Member')}</h2>
            <div class="mono-code" style="font-size:13px;color:#a9b4ad">#${esc(res.memberCode || '—')}</div>
            ${res.plan ? `<div style="font-size:12px;color:#86F01C;margin-top:2px">Plan: ${esc(res.plan)}</div>` : ''}
          </div>
        </div>
        <p style="margin:4px 0 0;font-size:13px;color:${titleColor};font-weight:600">${esc(res.details || res.message || '')}</p>
        ${res.warning ? `<div style="margin-top:8px;padding:6px 10px;background:rgba(245,158,11,0.2);border:1px solid #f59e0b;border-radius:6px;color:#f59e0b;font-size:12px;font-weight:600">⚠ ${esc(res.warning)}</div>` : ''}
        ${isDue && res.memberId ? `<div style="margin-top:12px"><button type="button" class="btn btn-primary" id="btn-scan-collect-payment" data-member-id="${esc(res.memberId)}" style="background:#f59e0b;color:#000;border:none;font-weight:700;padding:8px 18px;border-radius:8px;cursor:pointer;font-size:13px">Collect payment 💳</button></div>` : ''}
        <div class="muted" style="font-size:11px;margin-top:8px">${new Date().toLocaleTimeString()}</div>
      `;

      if (isDue && res.memberId) {
        const collectBtn = card.querySelector("#btn-scan-collect-payment");
        if (collectBtn) {
          collectBtn.addEventListener("click", () => {
            const mId = collectBtn.getAttribute("data-member-id");
            if (mId && typeof renewalModal === "function") {
              renewalModal(mId);
            }
          });
        }
      }
    }

    toast(res.message || `${titleText}: ${res.memberName || 'Member'}`);

    // Refresh live count & table
    try {
      const liveData = await api("/api/live-count");
      state.liveCount = liveData.count;
      state.liveMembers = liveData.members;
      state.openVisits = {};
      (liveData.members || []).forEach(m => {
        state.openVisits[m.memberId] = m.attendanceId;
      });
      const liveEl = $("#attendance-live-count");
      if (liveEl) liveEl.textContent = state.liveCount;
      const metricEl = $("#metric-live-members");
      if (metricEl) metricEl.textContent = state.liveCount;
      if (isCheckin) {
        state.attendanceCountToday = (state.attendanceCountToday || 0) + 1;
        const countBadge = $("#attendance-today-count");
        if (countBadge) countBadge.textContent = state.attendanceCountToday;
      }
    } catch {}

    // Auto-reset (give longer duration for due cards so staff can click Collect payment)
    setTimeout(() => {
      if (card) {
        card.style.background = "#101613";
        card.style.borderColor = "#1f2924";
        card.innerHTML = `
          <div style="font-size:48px;margin-bottom:12px">⚡</div>
          <h3 style="margin:0 0 8px;font-size:20px;color:#8dfa04">Scanner Ready</h3>
          <p class="muted" style="font-size:13px;margin:0">Hold member QR pass or barcode in front of the camera, or scan via USB reader.</p>
        `;
      }
      lastScannedCode = null;
    }, isDue ? 8000 : 3000);

  } catch (err) {
    playScanTone("error");
    if (card) {
      card.style.background = "rgba(239, 68, 68, 0.15)";
      card.style.borderColor = "#ef4444";
      card.innerHTML = `
        <div style="font-size:36px;margin-bottom:8px">✕</div>
        <h3 style="margin:0 0 6px;color:#ef4444;font-size:18px">Invalid Pass</h3>
        <p class="muted" style="font-size:13px;margin:0">${esc(err.message || 'Pass not recognized or from another gym.')}</p>
      `;
      setTimeout(() => {
        if (card) {
          card.style.background = "#101613";
          card.style.borderColor = "#1f2924";
          card.innerHTML = `
            <div style="font-size:48px;margin-bottom:12px">⚡</div>
            <h3 style="margin:0 0 8px;font-size:20px;color:#8dfa04">Scanner Ready</h3>
            <p class="muted" style="font-size:13px;margin:0">Hold member QR pass or barcode in front of the camera, or scan via USB reader.</p>
          `;
        }
        lastScannedCode = null;
      }, 3000);
    }
  } finally {
    isProcessingScan = false;
  }
}

function initPassScannerUI() {
  if (state.user?.checkinMode !== "qr_auto") return;

  const btnFlip = $("#btn-toggle-camera-facing");
  if (btnFlip) {
    btnFlip.onclick = async () => {
      scannerFacingMode = scannerFacingMode === "environment" ? "user" : "environment";
      await startPassScanner();
    };
  }

  const btnRestart = $("#btn-restart-camera");
  if (btnRestart) {
    btnRestart.onclick = async () => {
      await startPassScanner();
    };
  }

  const btnToggleManual = $("#btn-toggle-manual-input");
  if (btnToggleManual) {
    btnToggleManual.onclick = () => {
      showManualFallbackInAutoMode = !showManualFallbackInAutoMode;
      const form = $("#attendance-checkin-form");
      if (form) form.style.display = showManualFallbackInAutoMode ? "block" : "none";
      btnToggleManual.textContent = showManualFallbackInAutoMode ? "Hide Manual Form ⌨" : "Show Manual Form ⌨";
    };
  }

  const btnHelp = $("#btn-scanner-setup-help");
  if (btnHelp) {
    btnHelp.onclick = async () => {
      state.page = "owner-controls";
      if (typeof refreshPage === "function") {
        await refreshPage();
      } else if (typeof render === "function") {
        render();
      }
      setTimeout(() => {
        const setupPanel = $("#scanner-setup-panel");
        if (setupPanel) {
          setupPanel.style.display = "block";
          setupPanel.scrollIntoView({ behavior: "smooth", block: "start" });
          setupPanel.style.outline = "2px solid var(--accent, #86f01c)";
          setTimeout(() => { setupPanel.style.outline = "none"; }, 2500);
        }
      }, 150);
    };
  }

  const scanForm = $("#attendance-scan-code-form");
  if (scanForm) {
    scanForm.onsubmit = async (e) => {
      e.preventDefault();
      const input = $("#attendance-scan-code-input", scanForm);
      const val = (input?.value || "").trim();
      if (!val) return;
      if (input) input.value = "";
      await handleScannedCode(val);
    };
  }

  startPassScanner();
}

function attendanceSection() {
  const prefix = esc(state.user?.gymCodePrefix || "IRO");
  const countToday = state.attendanceCountToday ?? (state.dashboard?.checkInsToday ?? 0);
  const rows = state.attendance || [];
  const isQrAuto = state.user?.checkinMode === "qr_auto";

  return `
    ${isQrAuto ? `
    <!-- QR Auto Mode: Primary Pass Scanner Screen -->
    <section class="attendance-hero-panel" id="attendance-scanner-panel" style="margin-top:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px">
        <div>
          <div style="display:flex;align-items:center;gap:8px">
            <h3 style="margin:0;letter-spacing:-0.01em">Live Pass Scanner (QR & Barcode)</h3>
            <span class="badge" style="background:rgba(16,185,129,0.15);color:var(--green);border-color:var(--green)">Auto Mode</span>
          </div>
          <p class="muted" style="font-size:12px;margin:2px 0 0">Continuous auto check-in/out. Scan member QR pass or barcode with camera or USB reader.</p>
        </div>
        <div class="actions" style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-camera-facing" title="Switch between rear and front camera">Flip Camera 🔄</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-manual-input">Show Manual Form ⌨</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-scanner-setup-help" title="Hardware setup guide & camera checks">Setup Help ⚙</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="export-attendance-csv" title="Export attendance view to CSV">Export CSV ↗</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="view-attendance-audit" title="View attendance audit trail">Audit Log 📋</button>
        </div>
      </div>

      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
        <div class="attendance-stat-badge">
          <span>Today's Total Check-Ins:</span>
          <strong id="attendance-today-count">${countToday}</strong>
        </div>
        <div class="attendance-stat-badge live-stat-badge clickable" data-action="view-live-members" role="button" tabindex="0" title="Click to view members currently inside">
          <span>Currently in Gym:</span>
          <strong id="attendance-live-count" style="color:var(--green)">${state.liveCount??"—"}</strong>
          <span class="live-pulse-dot"></span>
        </div>
      </div>

      <!-- Scanner Grid: Camera Viewport + Result Card -->
      <div class="scanner-grid" style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:18px;align-items:start">
        <div class="scanner-viewport-wrap" style="position:relative;background:#030504;border:2px solid #23352b;border-radius:16px;overflow:hidden;min-height:280px;display:flex;align-items:center;justify-content:center">
          <video id="attendance-scanner-video" playsinline muted autoplay style="width:100%;height:100%;min-height:280px;max-height:380px;object-fit:cover"></video>
          <canvas id="attendance-scanner-canvas" style="display:none"></canvas>
          
          <!-- Viewfinder Overlay -->
          <div class="scanner-viewfinder" style="position:absolute;width:200px;height:200px;border:2px dashed #8dfa04;border-radius:16px;box-shadow:0 0 0 9999px rgba(0,0,0,0.5);pointer-events:none;display:flex;align-items:center;justify-content:center">
            <span style="font-size:11px;font-weight:700;color:#8dfa04;letter-spacing:1px;background:rgba(0,0,0,0.7);padding:4px 8px;border-radius:4px">SCAN PASS</span>
          </div>

          <!-- Camera Status Overlay / Fallback Message -->
          <div id="scanner-camera-status" style="display:none;position:absolute;inset:0;background:rgba(16,22,19,0.95);padding:24px;text-align:center;color:#eef2ee;flex-direction:column;align-items:center;justify-content:center;gap:10px">
            <div style="font-size:32px">📷</div>
            <div id="scanner-status-text" style="font-weight:600">Starting camera…</div>
            <div class="muted" style="font-size:12px;max-width:320px">Point your rear camera at the member's QR pass or use a USB barcode scanner.</div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-restart-camera" style="margin-top:6px">Start Camera</button>
          </div>
        </div>

        <!-- Live Result / Status Feedback Card -->
        <div id="scanner-result-card" style="background:#101613;border:2px solid #1f2924;border-radius:16px;padding:22px;min-height:280px;display:flex;flex-direction:column;justify-content:center;text-align:center;transition:all 0.3s ease">
          <div style="font-size:48px;margin-bottom:12px">⚡</div>
          <h3 style="margin:0 0 8px;font-size:20px;color:#8dfa04">Scanner Ready</h3>
          <p class="muted" style="font-size:13px;margin:0">Hold member QR pass or barcode in front of the camera, or scan via USB reader.</p>
        </div>
      </div>

      <!-- USB Barcode & Manual Input Bar -->
      <form id="attendance-scan-code-form" style="margin-top:14px;display:flex;gap:8px" autocomplete="off">
        <input
          id="attendance-scan-code-input"
          type="text"
          placeholder="USB Barcode / Keyboard scanner / Member ID input…"
          class="attendance-large-input"
          style="font-size:14px;padding:12px 14px"
          autocomplete="off"
        >
        <button type="submit" class="btn btn-primary" style="padding:0 22px;font-weight:700">Submit ↵</button>
      </form>

      <!-- Manual Search Check-in Fallback Form -->
      <form id="attendance-checkin-form" class="attendance-input-wrap" style="display:none;margin-top:16px" autocomplete="off">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <label for="attendance-member-input" class="attendance-label">MANUAL RECEPTIONIST CHECK-IN</label>
        </div>
        <div class="attendance-input-row">
          <input
            id="attendance-member-input"
            name="identifier"
            class="attendance-large-input"
            placeholder="${prefix}-5831 or TRL-${prefix}-4829"
            autocomplete="off"
          >
          <button id="attendance-submit-btn" type="submit" class="attendance-submit-btn">Check In ↵</button>
          <button id="attendance-checkout-btn" type="button" class="btn btn-warning attendance-checkout-btn" style="padding:0 18px;font-weight:700" title="Check out member currently inside">Check Out ↗</button>
        </div>
        <div id="attendance-feedback"></div>
      </form>
    </section>
    ` : `
    <!-- Manual Mode: Primary Manual Search & Confirm Flow (Scanner hidden) -->
    <section class="attendance-hero-panel" id="attendance-receptionist-panel" style="margin-top:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px">
        <div>
          <div style="display:flex;align-items:center;gap:8px">
            <h3 style="margin:0;letter-spacing:-0.01em">Attendance / Gym Check-In</h3>
            <span class="badge" style="background:rgba(100,116,139,0.15);color:#94a3b8;border-color:#64748b">Manual Mode</span>
          </div>
          <p class="muted" style="font-size:12px;margin:2px 0 0">Dedicated receptionist check-in. Enter Member ID or Trial ID to record attendance immediately.</p>
        </div>
        <div class="actions" style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-ghost btn-sm" data-action="export-attendance-csv" title="Export attendance view to CSV">Export CSV ↗</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="view-attendance-audit" title="View attendance audit trail">Audit Log 📋</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="add-attendance">Manual Check-In</button>
        </div>
      </div>

      <form id="attendance-checkin-form" class="attendance-input-wrap" autocomplete="off">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <label for="attendance-member-input" class="attendance-label">ENTER GYM MEMBER NUMBER OR TRIAL ID</label>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <div class="attendance-stat-badge">
              <span>Today's Total Check-Ins:</span>
              <strong id="attendance-today-count">${countToday}</strong>
            </div>
            <div class="attendance-stat-badge live-stat-badge clickable" data-action="view-live-members" role="button" tabindex="0" title="Click to view members currently inside">
              <span>Currently in Gym:</span>
              <strong id="attendance-live-count" style="color:var(--green)">${state.liveCount??"—"}</strong>
              <span class="live-pulse-dot"></span>
            </div>
          </div>
        </div>
        <div class="attendance-input-row">
          <input
            id="attendance-member-input"
            name="identifier"
            class="attendance-large-input"
            placeholder="${prefix}-5831 or TRL-${prefix}-4829"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="characters"
            spellcheck="false"
            required
            aria-label="Enter Gym Member Number or Trial Reference ID"
          >
          <button id="attendance-submit-btn" type="submit" class="attendance-submit-btn">Check In ↵</button>
          <button id="attendance-checkout-btn" type="button" class="btn btn-warning attendance-checkout-btn" style="padding:0 18px;font-weight:700" title="Check out member currently inside">Check Out ↗</button>
        </div>
        <p class="muted" style="font-size:12px;margin:2px 0 0">
          Receptionist quick check-in: type Member ID (e.g. <strong>${prefix}-5831</strong>), 4-digit number, or phone. Press <strong>Enter ↵</strong> or click <strong>Check In</strong>. Barcode scanners supported.
        </p>
        <div id="attendance-feedback"></div>
      </form>
    </section>
    `}

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Recent Check-Ins <span class="muted">(${rows.length})</span></h3>
          <p class="muted" style="font-size:11px">Server-authenticated check-in logs scoped to your gym workspace.</p>
        </div>
      </div>

      <div class="attendance-filters-bar">
        <input
          id="attendance-filter-q"
          class="attendance-filter-input"
          placeholder="Filter by name, Member ID, phone…"
          value="${esc(state.attendanceFilters.q)}"
          style="flex:1;min-width:180px"
        >
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)">
          <span>From:</span>
          <input id="attendance-filter-from" type="date" class="attendance-filter-input" value="${esc(state.attendanceFilters.from)}">
        </label>
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)">
          <span>To:</span>
          <input id="attendance-filter-to" type="date" class="attendance-filter-input" value="${esc(state.attendanceFilters.to)}">
        </label>
        <button type="button" class="btn btn-ghost btn-sm" id="attendance-filter-apply">Filter</button>
        <button type="button" class="btn btn-ghost btn-sm" id="attendance-filter-reset">Reset</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Gym Number</th>
              <th>Attendance Date</th>
              <th>Check-In Time</th>
              <th>Check-Out Time</th>
              <th>Plan</th>
              <th>Correction</th>
            </tr>
          </thead>
          <tbody id="attendance-table-body">
            ${attendanceRows()}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function absentMembersSection() {
  const rows = state.absentMembers || [];
  const currentDays = state.absentFilterDays || 7;
  const filterQ = (state.absentFilterQ || "").trim().toLowerCase();
  const filtered = filterQ
    ? rows.filter(r => (r.fullName || "").toLowerCase().includes(filterQ) || (r.phone || "").includes(filterQ) || (r.memberCode || "").toLowerCase().includes(filterQ))
    : rows;

  return `
    <section class="panel" id="absent-members-panel" style="margin-top:20px">
      <div class="section-title" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px">
        <div>
          <h3 style="margin:0;letter-spacing:-0.01em;display:flex;align-items:center;gap:8px">
            <span>Absent & Dormant Members</span>
            <span class="badge" style="background:rgba(245,158,11,0.15);color:#f59e0b;border:1px solid rgba(245,158,11,0.3);font-size:11px" id="absent-members-badge">${state.absentTotal ?? rows.length}</span>
          </h3>
          <p class="muted" style="font-size:12px;margin:3px 0 0">
            Active members who haven't checked in recently. 1-click WhatsApp follow-up re-engages dormant members and prevents churn.
          </p>
        </div>
        <div class="actions" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <div class="absent-filter-pills" style="display:inline-flex;background:var(--surface-2, rgba(255,255,255,0.04));padding:3px;border-radius:10px;border:1px solid var(--border)">
            <button type="button" class="btn btn-sm ${currentDays === 7 ? 'btn-primary' : 'btn-ghost'}" data-absent-days="7" style="padding:4px 10px;font-size:11px">7+ Days</button>
            <button type="button" class="btn btn-sm ${currentDays === 14 ? 'btn-primary' : 'btn-ghost'}" data-absent-days="14" style="padding:4px 10px;font-size:11px">14+ Days</button>
            <button type="button" class="btn btn-sm ${currentDays === 30 ? 'btn-primary' : 'btn-ghost'}" data-absent-days="30" style="padding:4px 10px;font-size:11px">30+ Days</button>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="export-absent-csv" title="Export absent members to CSV">Export CSV ↗</button>
        </div>
      </div>

      <div class="attendance-filters-bar" style="margin-bottom:14px">
        <input
          id="absent-filter-q"
          class="attendance-filter-input"
          placeholder="Filter absent members by name, ID, or phone…"
          value="${esc(state.absentFilterQ || '')}"
          style="flex:1;min-width:220px"
        >
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Gym ID</th>
              <th>Plan & Expiry</th>
              <th>Last Check-In</th>
              <th>Absence</th>
              <th style="text-align:right">Re-Engagement Actions</th>
            </tr>
          </thead>
          <tbody id="absent-table-body">
            ${filtered.length > 0 ? filtered.map(m => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="member-avatar" style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.08);display:grid;place-items:center;font-size:12px;font-weight:700">
                      ${esc((m.fullName || "M").charAt(0).toUpperCase())}
                    </div>
                    <div>
                      <strong style="color:var(--text);font-size:13px">${esc(m.fullName)}</strong>
                      <div style="font-size:11px;color:var(--muted)">
                        <a href="tel:${esc(m.phone)}" style="color:var(--muted);text-decoration:none">${esc(m.phone || "No phone")}</a>
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="member-id-badge">
                    <span>${esc(m.memberCode || "—")}</span>
                    <button type="button" class="copy-btn" data-copy="${esc(m.memberCode || '')}" title="Copy Member ID" aria-label="Copy Member ID">📋</button>
                  </span>
                </td>
                <td>
                  <div style="font-size:12px;font-weight:600">${esc(m.planName || "General")}</div>
                  <div style="font-size:11px;color:var(--muted)">Expires: ${esc(m.endDate || "—")}</div>
                </td>
                <td>
                  ${m.neverAttended
                    ? `<span class="badge" style="background:rgba(239,68,68,0.12);color:#f87171;border-color:rgba(239,68,68,0.25)">Never Attended</span><div style="font-size:10px;color:var(--muted);margin-top:2px">Joined ${esc(m.startDate || "—")}</div>`
                    : `<span style="font-weight:500">${esc(m.lastAttendedOn)}</span>`
                  }
                </td>
                <td>
                  <span class="badge ${m.daysAbsent >= 14 ? 'expired' : ''}" style="${m.daysAbsent < 14 ? 'background:rgba(245,158,11,0.15);color:#f59e0b;border:1px solid rgba(245,158,11,0.3)' : ''}">
                    ${m.daysAbsent} days absent
                  </span>
                </td>
                <td style="text-align:right">
                  <div class="actions" style="justify-content:flex-end">
                    ${m.whatsappUrl ? `
                      <a href="${esc(m.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-whatsapp" title="Send personalized check-in message via WhatsApp">
                        💬 WhatsApp
                      </a>
                    ` : ""}
                    ${m.phone ? `
                      <a href="tel:${esc(m.phone)}" class="btn btn-ghost btn-sm" title="Call member">
                        📞 Call
                      </a>
                    ` : ""}
                    <button type="button" class="btn btn-ghost btn-sm" data-member-profile="${esc(m.id)}" title="View profile">
                      Profile ↗
                    </button>
                  </div>
                </td>
              </tr>
            `).join("") : `
              <tr>
                <td colspan="6">
                  <div class="empty" style="padding:28px 12px">
                    ${filterQ ? "No absent members match your search." : `🎉 Zero dormant members! All active members have visited within the last ${currentDays} days.`}
                  </div>
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

async function attendanceAuditModal() {
  try {
    const data = await api("/api/attendance/audit?limit=50");
    const modal = openModal("Attendance Audit Log", [], "Close");
    const rows = data.items || [];
    modal.form.innerHTML = `
      <div class="table-wrap" style="max-height:460px;overflow-y:auto">
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>Actor</th>
              <th>Attended Date</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(r => `
              <tr>
                <td style="font-family:'DM Mono',monospace;font-size:11px">${esc(r.created_at ? new Date(r.created_at).toLocaleString() : "—")}</td>
                <td><span class="badge ${r.action==='attendance_deleted'?'expired':''}">${esc(r.action)}</span></td>
                <td>${esc(r.actor_name || r.actor_user_id || "Staff")}</td>
                <td>${esc(r.attended_on || "—")}</td>
                <td style="font-size:12px">${esc(r.details || "—")}</td>
              </tr>
            `).join("") : '<tr><td colspan="5"><div class="empty">No audit records yet.</div></td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="actions" style="margin-top:16px;justify-content:flex-end">
        <button type="button" class="btn btn-ghost" data-close-modal>Close</button>
      </div>
    `;
  } catch (err) {
    toast(err.message, true);
  }
}
// -------------------------------------------------------------
// Check-Out & Live Gym Presence Handlers
// -------------------------------------------------------------
async function quickCheckinMemberById(memberId, memberName, buttonEl) {
  if (buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = "…";
  }
  try {
    const res = await api("/api/check-in/confirm", {
      method: "POST",
      body: JSON.stringify({ memberId })
    });
    if (!state.openVisits) state.openVisits = {};
    state.openVisits[memberId] = res.memberId || true;
    state.liveCount = (state.liveCount || 0) + 1;
    state.attendanceCountToday = res.checkInsToday ?? ((state.attendanceCountToday || 0) + 1);

    const countBadge = $("#attendance-today-count");
    if (countBadge) countBadge.textContent = state.attendanceCountToday;
    const attLiveEl = $("#attendance-live-count");
    if (attLiveEl) attLiveEl.textContent = state.liveCount;
    const liveEl = $("#metric-live-members");
    if (liveEl) liveEl.textContent = state.liveCount;

    toast(`Check-in recorded for ${res.fullName || memberName}!`);
    const memTbody = $("#member-rows");
    if (memTbody) memTbody.innerHTML = memberRows();
    const modal = document.querySelector(".modal-backdrop.open");
    if (modal && modal.querySelector(`[data-quick-checkin-member="${esc(memberId)}"]`)) {
      await memberProfileModal(memberId);
    }
  } catch (err) {
    toast(err.message, true);
    if (buttonEl) {
      buttonEl.disabled = false;
      buttonEl.textContent = "Check In ↵";
    }
  }
}

async function confirmMemberCheckout(memberId, attendanceId, memberName, buttonEl, rawIdentifier = "") {
  if (buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = "Checking Out…";
  }
  const feedbackBox = $("#attendance-feedback");
  try {
    const payload = {};
    if (attendanceId) payload.attendanceId = attendanceId;
    if (memberId) payload.memberId = memberId;
    if (rawIdentifier) payload.identifier = rawIdentifier;

    const res = await api("/api/checkout", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    state.liveCount = res.liveCount ?? 0;
    if (state.openVisits) {
      if (memberId) delete state.openVisits[memberId];
      if (res.memberId) delete state.openVisits[res.memberId];
    }
    const memTbody = $("#member-rows");
    if (memTbody) memTbody.innerHTML = memberRows();

    const liveEl = $("#metric-live-members");
    if (liveEl) liveEl.textContent = state.liveCount;
    const attLiveEl = $("#attendance-live-count");
    if (attLiveEl) attLiveEl.textContent = state.liveCount;

    toast(`Check-out recorded for ${res.fullName || memberName}!`);

    if (feedbackBox) {
      feedbackBox.innerHTML = `
        <div class="checkin-success-banner" style="margin-top:12px;background:rgba(245,158,11,0.08);border-color:#f59e0b">
          <div class="checkin-success-main">
            <div class="checkin-success-heading">
              <span style="color:#f59e0b;font-weight:700">↗ Check-Out Recorded</span>
              <span class="checkin-success-date">at <strong>${esc(res.timeFormatted || new Date().toLocaleTimeString())}</strong>:</span>
            </div>
            <div class="checkin-success-member">
              <strong class="checkin-success-name">${esc(res.fullName || memberName)}</strong>
              ${res.memberCode ? `<span class="member-id-badge"><span class="mono-code">${esc(res.memberCode)}</span></span>` : ""}
            </div>
          </div>
          <div class="checkin-success-stats">
            <span class="checkin-success-stat-label">Currently inside:</span>
            <span class="checkin-success-stat-count"><strong style="color:var(--green)">${res.liveCount ?? 0}</strong> members</span>
          </div>
        </div>
      `;
    }

    const targetMemberId = memberId || res.memberId;
    if (targetMemberId) {
      const card = $(`#checkin-card-${targetMemberId}`);
      if (card) {
        card.className = "checkin-card is-checked";
        const statusRow = $(".checkin-status-row", card);
        if (statusRow) {
          statusRow.innerHTML = `<span class="badge" style="border-color:var(--accent);color:var(--text);background:var(--surface-2)">Checked Out (${esc(res.timeFormatted||'')}) ✓</span>`;
        }
        const actionArea = $(".checkin-actions", card);
        if (actionArea) {
          actionArea.innerHTML = `
            <button type="button" class="btn btn-ghost btn-sm checkin-btn-disabled" disabled style="opacity:0.65;cursor:default">Visit Completed</button>
            <button type="button" class="btn btn-ghost btn-sm checkin-btn-pass" data-member-card="${esc(targetMemberId)}">Pass & QR</button>
          `;
        }
      }
    }

    const modalRow = $(`#live-member-row-${res.attendanceId || attendanceId}`);
    if (modalRow) {
      modalRow.remove();
      const modalCount = $("#live-modal-count");
      if (modalCount) modalCount.textContent = res.liveCount ?? 0;
      const wrap = $("#live-members-modal-table-wrap");
      if (wrap && !wrap.querySelector("tbody tr")) {
        wrap.innerHTML = renderLiveMemberListHtml([]);
      }
    }

    if (state.page === "dashboard") {
      const inp = $("#attendance-member-input");
      if (inp) {
        inp.value = "";
        inp.focus();
      }
      try {
        const qParams = new URLSearchParams();
        if (state.attendanceFilters.from) qParams.set("from", state.attendanceFilters.from);
        if (state.attendanceFilters.to) qParams.set("to", state.attendanceFilters.to);
        if (state.attendanceFilters.q) qParams.set("q", state.attendanceFilters.q);
        const attData = await api(`/api/attendance?${qParams.toString()}`);
        state.attendance = attData.items || [];
        const tbody = $("#attendance-table-body");
        if (tbody) tbody.innerHTML = attendanceRows();
      } catch {}
    }
  } catch (err) {
    if (feedbackBox) {
      feedbackBox.innerHTML = `<div class="alert" style="margin-top:12px">${esc(err.message)}</div>`;
    }
    toast(err.message || "Failed to record check-out.", true);
  } finally {
    if (buttonEl) {
      buttonEl.disabled = false;
      buttonEl.textContent = "Check Out ↗";
    }
  }
}

async function showLiveMembersModal() {
  try {
    const data = await api("/api/live-count");
    state.liveCount = data.count;
    state.liveMembers = data.members;
    const modal = openModal("Live Members Inside Gym", [], "Close", {}, "modal-lg");
    const renderContent = (members) => `
      <div class="live-members-modal-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border)">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="live-pulse-dot"></span>
          <span style="font-size:14px">Currently inside: <strong id="live-modal-count" style="color:var(--green)">${members.length}</strong> active member${members.length === 1 ? '' : 's'}</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-refresh-live-modal" title="Refresh live presence">↻ Refresh</button>
      </div>
      <div class="table-wrap" style="max-height:440px;overflow-y:auto" id="live-members-modal-table-wrap">
        ${renderLiveMemberListHtml(members)}
      </div>
      <div class="actions" style="margin-top:16px;justify-content:space-between;display:flex;align-items:center">
        <small class="muted" style="font-size:12px">
          Auto-refreshes every 30s. Click Check Out to record a member's exit.
        </small>
        <button type="button" class="btn btn-ghost" data-close-modal>Close</button>
      </div>
    `;

    modal.form.innerHTML = renderContent(data.members || []);

    const refreshBtn = $("#btn-refresh-live-modal", modal.root);
    if (refreshBtn) {
      refreshBtn.addEventListener("click", async () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "Updating…";
        try {
          const fresh = await api("/api/live-count");
          state.liveCount = fresh.count;
          const liveEl = $("#metric-live-members");
          if (liveEl) liveEl.textContent = fresh.count;
          const wrap = $("#live-members-modal-table-wrap", modal.root);
          if (wrap) wrap.innerHTML = renderLiveMemberListHtml(fresh.members || []);
          const countEl = $("#live-modal-count", modal.root);
          if (countEl) countEl.textContent = fresh.count;
        } finally {
          refreshBtn.disabled = false;
          refreshBtn.textContent = "↻ Refresh";
        }
      });
    }
  } catch (err) {
    toast(err.message || "Failed to load live members.", true);
  }
}

function renderLiveMemberListHtml(members) {
  if (!members || !members.length) {
    return `
      <div class="empty" style="padding:32px 16px;text-align:center">
        <div style="font-size:32px;margin-bottom:8px">🏋️</div>
        <strong style="font-size:15px;display:block;margin-bottom:4px">No members are currently checked in inside the gym</strong>
        <p class="muted" style="font-size:12px;max-width:380px;margin:0 auto">When members check in at the front desk or scan their QR pass, their active session appears here until they check out.</p>
      </div>
    `;
  }
  return `
    <table>
      <thead>
        <tr>
          <th>Member</th>
          <th>Member ID</th>
          <th>Plan</th>
          <th>Check-In Time</th>
          <th>Duration</th>
          <th style="text-align:right">Action</th>
        </tr>
      </thead>
      <tbody>
        ${members.map(m => {
          let durationText = "Just now";
          try {
            const diffMin = Math.max(0, Math.floor((Date.now() - new Date(m.checkInTime).getTime()) / 60000));
            const hours = Math.floor(diffMin / 60);
            const mins = diffMin % 60;
            durationText = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
          } catch {}
          return `
            <tr id="live-member-row-${esc(m.attendanceId)}">
              <td>
                <div style="display:flex;align-items:center;gap:10px">
                  <div style="width:32px;height:32px;border-radius:50%;background:var(--surface-2);border:1px solid var(--border);display:grid;place-items:center;font-weight:700;font-size:12px;color:var(--green)">
                    ${esc((m.fullName||"M").charAt(0).toUpperCase())}
                  </div>
                  <strong>${esc(m.fullName)}</strong>
                </div>
              </td>
              <td>
                <span class="member-id-badge"><span class="mono-code">${esc(m.memberCode || "—")}</span></span>
              </td>
              <td><span class="muted" style="font-size:12px">${esc(m.planName || "General")}</span></td>
              <td style="font-family:'DM Mono',monospace;font-size:12px;color:var(--green)">${esc(m.checkInFormatted || m.checkInTime)}</td>
              <td><span class="badge" style="background:rgba(141,250,4,0.08);color:var(--green);border-color:var(--green)">${esc(durationText)}</span></td>
              <td style="text-align:right">
                <button type="button" class="btn btn-warning btn-sm btn-confirm-checkout"
                  data-confirm-checkout="${esc(m.memberId)}"
                  data-attendance-id="${esc(m.attendanceId)}"
                  data-member-name="${esc(m.fullName)}">
                  Check Out ↗
                </button>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

let liveCountInterval = null;
function startLiveCountAutoRefresh() {
  if (liveCountInterval) return;
  liveCountInterval = setInterval(async () => {
    if (state.page !== "dashboard") {
      stopLiveCountAutoRefresh();
      return;
    }
    if (!state.user || state.user.role === "super_admin") return;
    try {
      const data = await api("/api/live-count");
      state.liveCount = data.count;
      state.liveMembers = data.members;
      const el = $("#metric-live-members");
      if (el) el.textContent = data.count;
      const attEl = $("#attendance-live-count");
      if (attEl) attEl.textContent = data.count;
      const modalWrap = $("#live-members-modal-table-wrap");
      if (modalWrap) {
        modalWrap.innerHTML = renderLiveMemberListHtml(data.members || []);
        const modalCount = $("#live-modal-count");
        if (modalCount) modalCount.textContent = data.count;
      }
    } catch {}
  }, 30000);
}

function stopLiveCountAutoRefresh() {
  if (liveCountInterval) {
    clearInterval(liveCountInterval);
    liveCountInterval = null;
  }
}

// -------------------------------------------------------------
// PART B: Legal Pages & Public Content Templates
// -------------------------------------------------------------
function legalLayout(title, subtitle, contentHtml) {
  const backBtn = state.user
    ? `<button type="button" class="btn btn-ghost btn-sm" data-action="dashboard">← Back to Workspace</button>`
    : `<button type="button" class="btn btn-ghost btn-sm" data-action="home">← Back to Home</button>`;

  const headerActions = state.user
    ? `<button type="button" class="btn btn-ghost btn-sm" data-action="dashboard">← Back to Workspace</button><button type="button" class="btn btn-ghost btn-sm" data-action="logout">Log out</button>`
    : `<button type="button" class="btn btn-ghost btn-sm" data-action="home">← Back to Home</button><button type="button" class="btn btn-primary btn-sm" data-action="login">Owner Login ↗</button>`;

  const isContact = state.page === "contact";
    const supportBadge = isContact
    ? ""
    : `<div class="legal-support-badge"><a href="/contact" data-page="contact">Contact Support</a></div>`;
  const supportMeta = isContact
    ? `<div><strong>Primary Support Channels:</strong> WhatsApp, Email & Instagram listed below.</div>`
    : `<div><strong>Developer & Technical Support:</strong> <a href="/contact" data-page="contact">Contact us</a></div>`;

  return `
    <header class="topbar legal-topbar">
      <div class="topbar-brand-wrap">
        ${brand()}
      </div>
      <div class="actions topbar-actions">
        ${headerActions}
      </div>
    </header>
    <main class="legal-wrap">
      <div class="legal-nav-bar">
        <div class="legal-breadcrumb">
          ${backBtn}
        </div>
        ${supportBadge}
      </div>
      <article class="legal-card">
        <h1>${esc(title)}</h1>
        <p class="muted" style="font-size:15px;margin-bottom:20px">${esc(subtitle)}</p>
        <div class="legal-meta-box">
          ${supportMeta}
          <div style="margin-top:6px">GymLedger operates in line with India's Digital Personal Data Protection Act (DPDP) 2023.</div>
          <div style="margin-top:4px"><strong>Operator Identity:</strong> Independent software product developed and maintained by Abhimanyu Sharma. Gym owners operate as autonomous Data Fiduciaries.</div>
        </div>
        ${contentHtml}
        ${legalFooter()}
      </article>
    </main>
  `;
}

// -------------------------------------------------------------
// Watermelon UI FAQ Component & Questions Data
// -------------------------------------------------------------
const FAQ_ITEMS = [
  {
    num: "01",
    q: "How does member check-in work?",
    a: "Members can check in via your receptionist (typing or scanning their Member ID on any phone or PC), OR via our Android TV Display Mode where your Smart TV displays an auto-refreshing QR code for hands-free self check-in without a front-desk computer."
  },
  {
    num: "02",
    q: "Can I track fees, dues, and renewals?",
    a: "Yes. You can see paid, pending, and overdue amounts for every member, renew plans in one click, and view monthly collections."
  },
  {
    num: "03",
    q: "Is my gym's data private and secure?",
    a: "Each gym has a private workspace. Records are scoped to your account on the server, and you can request data export or deletion at any time."
  },
  {
    num: "04",
    q: "Can I manage multiple plans, trainers, and trial customers?",
    a: "Yes. Create unlimited plans, assign trainers, and convert trial customers into members."
  },
  {
    num: "05",
    q: "Can I pause or freeze a membership?",
    a: "Yes. Pause a member on hold and resume it later without losing history."
  },
  {
    num: "06",
    q: "Does it work on mobile?",
    a: "Yes. GymLedger runs in any modern browser on phone, tablet, or desktop."
  },
  {
    num: "07",
    q: "How much does it cost, and is there a free trial?",
    a: "GymLedger is free to try with a 30-day unlimited trial. Paid plans start at just ₹799/month with all core features included, no setup fees, and no long-term contracts. View all tiers on our Pricing page."
  },
  {
    num: "08",
    q: "How do I get help or switch from another system?",
    a: "Our team provides free onboarding and CSV data import from Excel or your previous software. Contact us via our Contact page or WhatsApp for immediate setup support."
  }
];

function generateFaqJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": FAQ_ITEMS.map(item => ({
      "@type": "Question",
      "name": item.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.a
      }
    }))
  };
  return `<script type="application/ld+json">${JSON.stringify(schema)}</script>`;
}

function renderFaqSection(options = {}) {
  const { id = "faq", isStandalone = false } = options;
  const jsonLd = generateFaqJsonLd();

  const itemsHtml = FAQ_ITEMS.map((item, index) => {
    const btnId = `faq-trigger-${index + 1}`;
    const panelId = `faq-panel-${index + 1}`;

    return `
      <div class="faq-accordion-item" data-faq-index="${index}">
        <button
          type="button"
          class="faq-accordion-trigger"
          id="${btnId}"
          aria-expanded="false"
          aria-controls="${panelId}"
        >
          <span class="faq-accordion-num">${item.num}</span>
          <span class="faq-accordion-question">${esc(item.q)}</span>
          <span class="faq-accordion-icon" aria-hidden="true">+</span>
        </button>
        <div
          class="faq-accordion-panel"
          id="${panelId}"
          role="region"
          aria-labelledby="${btnId}"
        >
          <div class="faq-accordion-body">
            <p>${esc(item.a)}</p>
          </div>
        </div>
      </div>
    `;
  }).join("");

  return `
    ${jsonLd}
    <section class="faq-section-block ${isStandalone ? 'faq-standalone' : ''}" id="${id}">
      <div class="faq-container">
        <div class="faq-header-center">
          <h2 class="faq-main-heading">Everything you need to know</h2>
          <p class="faq-subtext">Answers about plans, check-ins, payments, and how gym owners use GymLedger every day.</p>
        </div>

        <div class="faq-accordion-list" role="presentation">
          ${itemsHtml}
        </div>
      </div>
    </section>
  `;
}

function toggleFaqAccordion(trigger) {
  const item = trigger.closest(".faq-accordion-item");
  if (!item) return;
  const list = item.closest(".faq-accordion-list");
  const isExpanded = trigger.getAttribute("aria-expanded") === "true";

  // Accordion rule: Only one row open at a time
  if (list) {
    const allItems = list.querySelectorAll(".faq-accordion-item");
    allItems.forEach(otherItem => {
      if (otherItem !== item && otherItem.classList.contains("is-open")) {
        otherItem.classList.remove("is-open");
        const otherTrigger = otherItem.querySelector(".faq-accordion-trigger");
        if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (isExpanded) {
    item.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
  } else {
    item.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
  }
}

function faqPage() {
  const backBtn = state.user
    ? `<a href="/" data-action="dashboard" class="legal-back-link">← Return to Dashboard</a>`
    : `<a href="/" data-action="home" class="legal-back-link">← Return to GymLedger Home</a>`;

  const headerActions = state.user
    ? `<button type="button" class="btn btn-ghost btn-sm" data-action="dashboard">← Back to Workspace</button><button type="button" class="btn btn-ghost btn-sm" data-action="logout">Log out</button>`
    : `<button type="button" class="btn btn-ghost btn-sm" data-action="home">← Back to Home</button><button type="button" class="btn btn-primary btn-sm" data-action="login">Owner Login ↗</button>`;

  return `
    <header class="topbar legal-topbar">
      <div class="topbar-brand-wrap">
        ${brand()}
      </div>
      <div class="actions topbar-actions">
        ${headerActions}
      </div>
    </header>
    <main class="faq-page-main">
      <div class="faq-page-breadcrumbs">
        ${backBtn}
      </div>
      ${renderFaqSection({ id: "faq", isStandalone: true })}
    </main>
    ${siteFooter()}
  `;
}

function aboutPage() {
  return legalLayout(
    "About GymLedger",
    "Independent, privacy-first software built for physical gym operations.",
    `
      <h2>1. Purpose & Philosophy</h2>
      <p>GymLedger is a modern, lightweight gym management platform built specifically for independent gym owners, strength clubs, and fitness studios. Spreadsheets are messy and prone to accidental deletion; large enterprise suites are bloated, expensive, and invasive. GymLedger provides the calm middle ground: fast receptionist check-ins, permanent Member IDs (ABC-1234), automated fee receipts, and full data sovereignty.</p>

      <h2>2. Architecture & Platform Isolation</h2>
      <p>GymLedger is built entirely on serverless edge computing using <strong>Cloudflare Workers</strong> and <strong>Cloudflare D1 SQL database</strong>. Every gym workspace is strictly isolated on the server. No gym owner can inspect or query another gym's membership or financial database records.</p>

      <h2>3. Technical Support & Developer Contact</h2>
      <p>GymLedger is designed, maintained, and supported directly by its developer. For all technical questions, system integration inquiries, bug reports, and account recovery, contact:</p>
      <ul>
        <li><strong>Developer & Support:</strong> <a href="/contact" data-page="contact" class="link-email">Contact Support</a></li>
      </ul>
      <p>We do not fabricate false corporate entities or artificial response guarantees. Inquiries are addressed directly by the technical maintainer.</p>
    `
  );
}

function contactPage() {
  return legalLayout(
    "Contact & Technical Support",
    "Direct developer communication channels for gym owners, receptionists, and administrators.",
    `
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:16px;margin:24px 0;">
        <!-- WhatsApp Support Card -->
        <div style="background:var(--surface-2);border:1px solid rgba(37,211,102,0.3);border-radius:14px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <span style="display:inline-block;padding:3px 8px;font-size:11px;font-weight:700;border-radius:6px;background:#1b2e23;color:#25D366;border:1px solid #25d36644;margin-bottom:12px;">Instant Messaging</span>
            <h3 style="margin:0 0 8px 0;font-size:18px;color:#fff;">WhatsApp Support</h3>
            <p style="margin:0 0 16px 0;font-size:13px;color:var(--text-muted);line-height:1.5;">Fastest response for onboarding, quick queries, and live support.</p>
          </div>
          <a href="https://wa.me/919796373449" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#25D366;text-decoration:none;font-size:15px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
            <span>Chat on WhatsApp (+91 97963 73449)</span>
          </a>
        </div>

        <!-- Instagram Channel Card -->
        <div style="background:var(--surface-2);border:1px solid rgba(225,48,108,0.3);border-radius:14px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <span style="display:inline-block;padding:3px 8px;font-size:11px;font-weight:700;border-radius:6px;background:rgba(225,48,108,0.12);color:#E1306C;border:1px solid rgba(225,48,108,0.3);margin-bottom:12px;">Official Social Profile</span>
            <h3 style="margin:0 0 8px 0;font-size:18px;color:#fff;">Instagram Channel</h3>
            <p style="margin:0 0 16px 0;font-size:13px;color:var(--text-muted);line-height:1.5;">Product updates, tutorials, and community announcements.</p>
          </div>
          <a href="https://www.instagram.com/gymledgeronline/" target="_blank" rel="me noopener" style="display:inline-flex;align-items:center;gap:8px;font-weight:700;color:var(--text);text-decoration:none;font-size:15px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:#E1306C;flex-shrink:0;">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            <span>@gymledgeronline</span>
          </a>
        </div>

        <!-- Email Support Card -->
        <div style="background:var(--surface-2);border:1px solid rgba(61,220,132,0.35);border-radius:14px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <span style="display:inline-block;padding:3px 8px;font-size:11px;font-weight:700;border-radius:6px;background:rgba(61,220,132,0.12);color:var(--green);border:1px solid rgba(61,220,132,0.3);margin-bottom:12px;">Official Email Support</span>
            <h3 style="margin:0 0 8px 0;font-size:18px;color:#fff;">Email Support</h3>
            <p style="margin:0 0 16px 0;font-size:13px;color:var(--text-muted);line-height:1.5;">Typical response time: Within 2 to 4 business hours.</p>
          </div>
          <a href="mailto:abhimxnyus@zohomail.in" class="link-email" style="display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:var(--green);text-decoration:none;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">
              <rect width="20" height="16" x="2" y="4" rx="2"></rect>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
            </svg>
            <span>abhimxnyus@zohomail.in</span>
          </a>
          <noscript>
            <div style="font-size:12px;color:var(--muted);margin-top:4px;">abhimxnyus [at] zohomail [dot] in</div>
          </noscript>
        </div>
      </div>

      <h2>2. How to Get Faster Support</h2>
      <p>When contacting developer support regarding an existing gym workspace, please include:</p>
      <ul>
        <li>Your registered Gym Name and Owner Login ID.</li>
        <li>The email address or phone number used during registration.</li>
        <li>A concise description of the query or screenshot of any error message.</li>
      </ul>

      <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.3);border-radius:12px;padding:14px 18px;margin:20px 0;">
        <strong style="color:#ef4444;font-size:14px;">🔒 Security Notice:</strong>
        <p style="margin:6px 0 0;font-size:13px;color:var(--text-muted);">GymLedger staff will never ask for your account password or payment card credentials. Never share confidential security credentials via email or chat.</p>
      </div>

      <h2>3. Reporting Login & Account Access Issues</h2>
      <p>If you lose access to your gym workspace, forget your Owner ID, or need a credential reset:</p>
      <ul>
        <li>Reach out to our developer support via WhatsApp or email above.</li>
        <li>State your registered Gym Name and approximate creation date.</li>
        <li>We will never ask you for your account password.</li>
      </ul>

      <h2>4. Reporting Privacy Concerns & Suspected Cross-Gym Exposure</h2>
      <p>Data isolation between gyms is enforced strictly at the database layer. If you observe any behavior that appears to leak data across gyms, report it immediately to our developer channels above with relevant timestamps and steps to reproduce. Security and privacy disclosures receive urgent review.</p>

      <h2>5. Business Inquiries & Partnerships</h2>
      <p>For fitness equipment distributor partnerships, multi-branch enterprise integrations, or press inquiries, please reach out to <a href="mailto:abhimxnyus@zohomail.in" class="link-email">abhimxnyus@zohomail.in</a> with the subject line <em>"Partnership Inquiry"</em>.</p>
    `
  );
}

function privacyPolicyPage() {
  return legalLayout(
    "Privacy Policy",
    "How gym data is processed, isolated, secured, and deleted under modern privacy standards.",
    `
      ${getLanguagePreference() === 'hi' ? `
        <div class="alert" style="margin:0 0 20px;border-color:var(--border);background:var(--surface-2);color:var(--text);font-size:12px;line-height:1.6">
          ℹ️ <strong>कानूनी सूचना:</strong> GymLedger की कानूनी शर्तें और गोपनीयता नीतियां आधिकारिक रूप से अंग्रेजी में संचालित होती हैं। किसी भी विसंगति में अंग्रेजी संस्करण ही मान्य होगा। (GymLedger legal documentation and terms are maintained in English; the English version governs.)
        </div>
      ` : ''}
      <h2>1. Introduction & Developer Identity</h2>
      <p>GymLedger ("we", "our") is a cloud-based gym management tool developed and maintained by Abhimanyu Sharma (reach out via our <a href="/contact" data-page="contact">Contact page</a>). This Privacy Policy explains our data processing practices in full transparency.</p>
      <p><em>Notice: This document incorporates principles from the Indian Digital Personal Data Protection Act (DPDP Act 2023) and global privacy best practices.</em></p>

      <h2>2. Roles: Gym Owners as Data Fiduciaries, GymLedger as Data Processor</h2>
      <p>Under the DPDP Act and relevant data privacy laws:</p>
      <ul>
        <li><strong>Gym Owners:</strong> Act as <em>Data Fiduciaries</em> (Data Controllers). You determine what member data you collect, maintain lawful consent from your gym members, and specify how member records are updated or deleted.</li>
        <li><strong>GymLedger:</strong> Acts as a <em>Data Processor</em>. We store and compute records strictly to fulfill gym operations as directed by the authenticated gym owner. We do not sell or monetize member data.</li>
      </ul>

      <h2>3. Categories of Data Collected</h2>
      <ul>
        <li><strong>Gym Owners & Staff:</strong> Name, registered email, Gym Name, unique Owner ID (e.g. GL-12AB34CD56EF), PBKDF2-derived password hashes, and session authentication tokens.</li>
        <li><strong>Gym Members:</strong> Full name, phone number, optional email address, permanent Gym Member ID (ABC-1234), membership plan details, membership start and expiration dates, pause/freeze records, and optional staff notes.</li>
        <li><strong>Attendance Records:</strong> Gym Member ID, member ID, check-in date, and trusted server-generated timestamp.</li>
        <li><strong>Payment & Financial Records:</strong> Paid date, amount in paise, payment method (UPI, cash, card, bank transfer), and notes.</li>
        <li><strong>Optional Fitness & Progression:</strong> Body weight (kg), body fat percentage, workout assignments (recorded optionally at the gym owner's discretion).</li>
      </ul>

      <h2>4. Purpose of Processing</h2>
      <p>Data is processed exclusively for core gym operational purposes: validating member eligibility upon arrival, preventing unauthorized entry, managing membership renewals, issuing payment receipts, and providing gym financial reporting.</p>

      <h2>5. Role Differences: Gym Owners vs. Super Admin Controls</h2>
      <p>To preserve member confidentiality, platform-level <strong>Super Admin</strong> access does not expose private member records, contact details, payment notes, or attendance histories. Super Admin views only platform-level workspace metadata (gym name, owner email, creation date, workspace active/suspended status) to manage infrastructure and respond to abuse.</p>

      <h2>6. Multi-Tenant Data Isolation on Cloudflare Workers & D1</h2>
      <p>All application code runs on Cloudflare Workers edge nodes. Database queries in Cloudflare D1 are strictly parameterized with <code>WHERE gym_id = ?</code>, where the gym ID is derived exclusively from the authenticated session cookie on the server. Browser-supplied gym identifiers are never trusted.</p>

      <h2>7. Authentication Cookies & Session Management</h2>
      <p>GymLedger uses strictly necessary session cookies (<code>fl_session</code>). These cookies are flagged with <code>HttpOnly</code>, <code>SameSite=Lax</code>, and <code>Secure</code>. Session IDs are cryptographically hashed using SHA-256 before storage in the database. No third-party marketing, analytics, or behavioral tracking cookies exist in this application.</p>

      <h2>8. Third-Party Infrastructure Providers</h2>
      <p>We do not share, sell, or disclose personal data to third-party advertisers or data brokers. Data is processed solely through <strong>Cloudflare, Inc.</strong> (global serverless compute and edge D1 database infrastructure). All edge transfers use TLS 1.3 encryption.</p>

      <h2>9. Data Retention & Preservation Limits</h2>
      <p>Member records and attendance history are retained for the duration of the gym workspace account. Attendance audit logs are retained to prevent receptionist dispute and fraud. Where local financial regulations require gyms to maintain tax or accounting records for a statutory period, fee records may be preserved accordingly.</p>

      <h2>10. Cross-Gym Member History Lookup & Strict Consent</h2>
      <p>GymLedger includes an optional cross-gym membership history lookup for coaches verifying previous training credentials. This feature is subject to strict constraints:</p>
      <ul>
        <li>Requires explicit, affirmative opt-in consent recorded for that member (<code>share_history = 1</code>).</li>
        <li>Requires an exact 10-digit phone number match. No broad browsing or directory search is allowed.</li>
        <li>Discloses only high-level summary information: prior gym name, plan name, membership dates, and visit count.</li>
        <li>Never discloses member phone numbers, email addresses, staff notes, or individual payment receipts to other gyms.</li>
        <li>Can be revoked at any time by the gym owner unchecking the consent box in the Member modal.</li>
      </ul>

      <h2>11. Digital Receipts and Attendance Pass Tokens</h2>
      <p>Payment receipt URLs (<code>/r/TOKEN</code>) and member check-in passes (<code>/c/TOKEN</code>) utilize opaque, unguessable cryptographic tokens. Reissuing a receipt or QR pass immediately revokes previous tokens on the server without modifying the permanent Member ID.</p>

      <h2>12. Data Subject Rights: Export, Correction & Deletion</h2>
      <p>Gym members can request their gym owner to correct inaccuracies or delete their member profile. Gym owners have full self-service tools under <em>Data & ownership</em> to download a complete JSON export of all gym data or permanently delete the entire gym workspace.</p>

      <h2>13. Incident Reporting & Inquiries</h2>
      <p>To report privacy concerns, suspected vulnerabilities, or request data assistance, please reach out via our <a href="/contact" data-page="contact">Contact Support page</a>.</p>
    `
  );
}

function termsOfServicePage() {
  return legalLayout(
    "Terms of Service",
    "Terms governing the use of GymLedger workspaces and services.",
    `
      ${getLanguagePreference() === 'hi' ? `
        <div class="alert" style="margin:0 0 20px;border-color:var(--border);background:var(--surface-2);color:var(--text);font-size:12px;line-height:1.6">
          ℹ️ <strong>कानूनी सूचना:</strong> GymLedger की सेवा शर्तें आधिकारिक रूप से अंग्रेजी में संचालित होती हैं। किसी भी विसंगति में अंग्रेजी संस्करण ही मान्य होगा। (GymLedger legal documentation and terms are maintained in English; the English version governs.)
        </div>
      ` : ''}
      <h2>1. Account Registration & Eligibility</h2>
      <p>GymLedger is made available to gym owners, fitness studio operators, and authorized receptionists. By creating a workspace, you confirm that you have authority to operate the gym and manage member records.</p>

      <h2>2. Operator Responsibilities & Member Consent</h2>
      <p>You agree to:</p>
      <ul>
        <li>Collect member information lawfully and maintain any necessary member consents required under local regulations.</li>
        <li>Do not check the cross-gym history sharing option without explicit, informed agreement from the member.</li>
        <li>Ensure staff and receptionists protect login credentials and do not share access outside authorized personnel.</li>
      </ul>

      <h2>3. Acceptable Use & Prohibited Activities</h2>
      <p>You must not: (a) attempt to access data belonging to other gyms; (b) probe, scan, or exploit vulnerabilities in the Cloudflare Worker API; (c) inject abusive, fraudulent, or malicious payloads; or (d) use Member IDs or QR passes as universal identity credentials beyond gym attendance verification.</p>

      <h2>4. Data Ownership & Processing Limits</h2>
      <p>The gym owner retains full ownership of all uploaded member records, attendance logs, and payment details. GymLedger claims no intellectual property or proprietary interest in your gym records.</p>

      <h2>5. Service Availability & Free Tier</h2>
      <p>GymLedger is currently provided as a business software suite hosted on Cloudflare Workers edge architecture. While edge availability is designed to be high, the service is provided on an "as-is" and "as-available" basis without uptime warranties.</p>

      <h2>6. Workspace Suspension & Deletion</h2>
      <p>You may export your data and permanently delete your workspace at any time through the <em>Data & ownership</em> tab. We reserve the right to suspend workspaces that violate acceptable use or attempt unauthorized platform access.</p>

      <h2>7. Governing Law & Dispute Resolution</h2>
      <p>General operational and administrative questions can be directed via our <a href="/contact" data-page="contact">Contact Support page</a>.</p>
    `
  );
}

function dataDeletionPage() {
  return legalLayout(
    "Data Deletion & Account Closure",
    "Procedures for exporting records, removing members, and closing workspaces.",
    `
      <h2>1. Self-Service Data Sovereignty</h2>
      <p>We believe gym owners should have complete control over their records. GymLedger does not lock in your data. You can export or erase records directly through authenticated ownership controls.</p>

      <h2>2. Exporting Your Gym Workspace Data</h2>
      <p>Before closing your workspace or removing records, you can download a full backup:</p>
      <ol>
        <li>Sign in to your GymLedger dashboard.</li>
        <li>Navigate to the <strong>Data & ownership</strong> tab in the sidebar.</li>
        <li>Click <strong>Export my data ↗</strong>.</li>
        <li>The server will generate and download a comprehensive JSON file containing your gym profile, member directory, permanent Member IDs, membership plans, fee payments, and attendance history.</li>
      </ol>

      <h2>3. Individual Member Record Deletion</h2>
      <p>Gym owners can delete individual members from the <strong>Members</strong> tab. Deleting a member removes their profile from the active directory. Attendance records associated with the member may be cleaned up according to gym policy.</p>

      <h2>4. Permanent Workspace Deletion (Account Closure)</h2>
      <p>Gym owners can permanently delete their entire gym workspace at any time:</p>
      <ol>
        <li>Navigate to <strong>Data & ownership</strong>.</li>
        <li>Locate the <strong>Delete gym workspace</strong> section at the bottom.</li>
        <li>Type <code>DELETE GYM</code> in the confirmation field.</li>
        <li>Re-authenticate by typing your account password.</li>
        <li>Click <strong>Delete everything</strong>.</li>
      </ol>
      <p>This action permanently cascades deletions across Cloudflare D1: all members, plans, payments, attendance records, branches, staff, reminders, and active sessions are permanently erased. This action cannot be reversed.</p>
      <p><strong>Security Safeguard:</strong> There is no unauthenticated public endpoint capable of deleting a gym workspace or altering private records.</p>

      <h2>5. Statutory Retention Notice</h2>
      <p>Gym owners are advised that certain tax, invoice, or commercial laws may require independent retention of payment records for accounting audits. Please verify your local statutory obligations before triggering permanent deletion.</p>

      <h2>6. Deletion Inquiries & Assistance</h2>
      <p>If you require technical assistance with data export or workspace closure, contact developer support via our <a href="/contact" data-page="contact">Contact page</a>.</p>
    `
  );
}

function cookiesPage() {
  return legalLayout(
    "Cookie & Session Information",
    "Technical documentation of cookies and storage technologies used in GymLedger.",
    `
      <h2>1. Strictly Necessary Cookies Only</h2>
      <p>GymLedger adheres to a zero-tracking cookie policy. We only use essential cookies strictly required to maintain secure receptionist and owner login sessions.</p>

      <h2>2. Cookie Audit Table</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Cookie Name</th>
              <th>Type</th>
              <th>Domain</th>
              <th>Lifespan</th>
              <th>Purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>fl_session</code></td>
              <td>Essential / Session</td>
              <td>First-party</td>
              <td>30 days or until logout</td>
              <td>Stores an opaque, cryptographically random authentication token. Hashed with SHA-256 on the server to authenticate API requests.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>3. Security Controls Implemented</h2>
      <p>All session cookies issued by GymLedger employ industry-standard defensive flags:</p>
      <ul>
        <li><strong>HttpOnly:</strong> Inaccessible to browser JavaScript (protects against Cross-Site Scripting / XSS).</li>
        <li><strong>SameSite=Lax:</strong> Restricts cookie transmission across third-party origins (protects against CSRF).</li>
        <li><strong>Secure:</strong> Transmitted only over encrypted HTTPS connections in production.</li>
      </ul>

      <h2>4. Absence of Tracking Technologies</h2>
      <p>GymLedger does <strong>not</strong> employ:</p>
      <ul>
        <li>Third-party analytics scripts (e.g. Google Analytics).</li>
        <li>Advertising pixels (e.g. Meta Pixel, TikTok tracking).</li>
        <li>Cross-site tracking cookies or fingerprinting libraries.</li>
      </ul>

      <h2>5. Inquiries</h2>
      <p>For questions regarding our session handling architecture, contact developer support via our <a href="/contact" data-page="contact">Contact page</a>.</p>
    `
  );
}

// -------------------------------------------------------------
// Registered Gyms Public Directory SPA View & Loader
// -------------------------------------------------------------
async function loadPublicGymsData(page = 1, query = "") {
  state.publicGymsLoading = true;
  render();
  try {
    const qParams = new URLSearchParams();
    if (page > 1) qParams.set("page", page);
    if (query) qParams.set("q", query);
    const data = await api(`/api/public/gyms?${qParams.toString()}`);
    state.publicGyms = data.gyms || [];
    state.publicGymsPagination = data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 };
  } catch (err) {
    toast(err.message || "Failed to load gyms directory", true);
    state.publicGyms = [];
    state.publicGymsPagination = null;
  } finally {
    state.publicGymsLoading = false;
    render();
  }
}

function registeredGymsDirectoryPage() {
  const isSearchActive = Boolean(state.publicGymsSearch);
  const gyms = state.publicGyms || [];
  const pagination = state.publicGymsPagination || { page: 1, totalPages: 1, total: 0 };

  const backBtn = state.user
    ? `<button type="button" class="btn btn-ghost btn-sm" data-action="dashboard">← Back to Workspace</button>`
    : `<button type="button" class="btn btn-ghost btn-sm" data-action="home">← Back to Home</button>`;

  const headerActions = state.user
    ? `<button type="button" class="btn btn-ghost btn-sm" data-action="dashboard">← Back to Workspace</button><button type="button" class="btn btn-ghost btn-sm" data-action="logout">Log out</button>`
    : `<button type="button" class="btn btn-ghost btn-sm" data-action="home">← Back to Home</button><button type="button" class="btn btn-primary btn-sm" data-action="login">Owner Login ↗</button>`;

  let contentHtml = "";

  if (state.publicGymsLoading) {
    contentHtml = `
      <div style="text-align:center;padding:60px 20px;color:var(--muted)">
        <div class="loading" style="display:inline-block">GYMLEDGER <span>LOADING DIRECTORY…</span></div>
      </div>
    `;
  } else if (gyms.length === 0) {
    contentHtml = `
      <div class="empty" style="text-align:center;padding:50px 20px;margin-top:20px;background:var(--surface);border:1px solid var(--line);border-radius:18px">
        <div style="font-size:36px;margin-bottom:12px">🏢</div>
        <h3 style="color:var(--text);margin:0 0 8px;font-size:18px">No gyms listed yet</h3>
        <p class="muted" style="max-width:440px;margin:0 auto 16px;font-size:14px;line-height:1.6">
          ${isSearchActive ? `No registered gyms or trainers matched "${esc(state.publicGymsSearch)}". Try searching for a different name.` : "Gym owners can choose to display their gym name and certified trainers publicly from their workspace settings."}
        </p>
        ${isSearchActive ? `<button type="button" class="btn btn-ghost" data-action="public-gyms-clear-search">Clear Search</button>` : `<button type="button" class="btn btn-primary" data-action="home">Back to Home</button>`}
      </div>
    `;
  } else {
    contentHtml = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;margin-top:24px">
        ${gyms.map(g => `
          <div style="background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:14px;box-shadow:0 8px 24px rgba(0,0,0,0.3)">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid var(--line);padding-bottom:12px">
              <h2 style="font-size:18px;font-weight:700;margin:0;color:var(--text);letter-spacing:-0.01em">${esc(g.name)}</h2>
              ${g.instagram ? `
                <a href="https://instagram.com/${encodeURIComponent(g.instagram)}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);font-size:13px;text-decoration:none;display:inline-flex;align-items:center;gap:4px;font-weight:600;flex-shrink:0">
                  @${esc(g.instagram)} ↗
                </a>
              ` : ""}
            </div>
            <div>
              <span style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:var(--muted);text-transform:uppercase;display:block;margin-bottom:8px">LISTED TRAINERS</span>
              ${(!g.trainers || g.trainers.length === 0) ? `
                <span class="muted" style="font-size:13px;font-style:italic">No trainers publicly listed.</span>
              ` : `
                <div style="display:flex;flex-direction:column;gap:8px">
                  ${g.trainers.map(t => `
                    <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.02);border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:13px">
                      <span style="font-weight:600;color:var(--text)">${esc(t.name)}</span>
                      ${t.instagram ? `
                        <a href="https://instagram.com/${encodeURIComponent(t.instagram)}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:none;font-size:12px;font-weight:500">
                          @${esc(t.instagram)} ↗
                        </a>
                      ` : ""}
                    </div>
                  `).join("")}
                </div>
              `}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  let paginationHtml = "";
  if (pagination && pagination.totalPages > 1) {
    paginationHtml = `
      <div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-top:28px">
        <button type="button" class="btn btn-ghost btn-sm" data-action="public-gyms-prev" ${pagination.page <= 1 ? "disabled" : ""}>← Previous</button>
        <span class="muted" style="font-size:13px">Page ${pagination.page} of ${pagination.totalPages}</span>
        <button type="button" class="btn btn-ghost btn-sm" data-action="public-gyms-next" ${pagination.page >= pagination.totalPages ? "disabled" : ""}>Next →</button>
      </div>
    `;
  }

  return `
    <header class="topbar legal-topbar">
      <div class="topbar-brand-wrap">
        ${brand()}
      </div>
      <div class="actions topbar-actions">
        ${headerActions}
      </div>
    </header>
    <main class="legal-wrap" style="padding:max(20px,env(safe-area-inset-top,20px)) max(16px,env(safe-area-inset-right,16px)) max(40px,env(safe-area-inset-bottom,40px)) max(16px,env(safe-area-inset-left,16px));box-sizing:border-box">
      <div class="legal-nav-bar">
        <div class="legal-breadcrumb">
          ${backBtn}
        </div>
        <div class="legal-support-badge">
          COMMUNITY DIRECTORY
        </div>
      </div>
      <div style="max-width:960px;margin:0 auto">
        <div style="text-align:center;padding:20px 0 10px">
          <h1 style="color:var(--text);font-size:clamp(24px,4vw,34px);letter-spacing:-0.02em;margin:0 0 12px">Registered Gyms Directory</h1>
          <p class="muted" style="max-width:540px;margin:0 auto;font-size:14px;line-height:1.6">
            Explore verified independent gyms and certified personal trainers managing their daily operations with GymLedger.
          </p>

          <div class="dir-search-wrap">
            <form id="public-dir-search-form" class="dir-search-form" role="search">
              <span class="dir-search-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </span>
              <input id="public-dir-search-input" name="q" class="dir-search-input" value="${esc(state.publicGymsSearch || '')}" placeholder="Search by gym or trainer name..." maxlength="60" aria-label="Search gyms or trainers" autocomplete="off" spellcheck="false">
              ${isSearchActive ? `
                <button type="button" class="dir-search-clear" data-action="public-gyms-clear-search" aria-label="Clear search" title="Clear search">✕</button>
              ` : ""}
              <button type="submit" class="dir-search-btn">
                <span>Search</span>
              </button>
            </form>
          </div>
        </div>

        ${contentHtml}

        ${paginationHtml}

        <div style="margin-top:36px;padding:16px 20px;border-radius:14px;background:rgba(255,255,255,0.02);border:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;font-size:13px">
          <span class="muted">Is a gym or trainer listing inaccurate, unauthorized, or impersonating?</span>
          <a href="/contact" data-page="contact" style="color:var(--accent);font-weight:600;text-decoration:none">Report or remove a listing ↗</a>
        </div>

        <div style="margin-top:40px">
          ${legalFooter()}
        </div>
      </div>
    </main>
  `;
}

// -------------------------------------------------------------
// Member Card & Pass Modal
// -------------------------------------------------------------
async function memberCardModal(memberId) {
  try {
    const data = await api(`/api/members/${memberId}/card`);
    const m = data.member;

    const modal = openModal(`Membership Pass · ${m.fullName}`, [], "Close");
    modal.form.innerHTML = `
      <div class="member-pass" id="printable-member-pass">
        <div class="member-pass-header">
          <div>
            <h2 style="font:700 24px 'Space Grotesk',sans-serif;margin:0">${esc(m.fullName)}</h2>
          </div>
          <span class="badge ${m.status==='expired'?'expired':''}">${esc(m.status.toUpperCase())}</span>
        </div>
        <div class="member-pass-body">
          <div>
            <div style="margin-bottom:12px">
              <label style="font:700 10px 'DM Mono',monospace;color:var(--muted);display:block;margin-bottom:4px">GYM MEMBER NUMBER</label>
              <span class="member-id-badge" style="font-size:15px;padding:6px 12px">
                <span class="mono-code">#${esc(m.member_number || m.memberCode)}</span>
                <button type="button" class="copy-btn" data-copy="${esc(m.member_number || m.memberCode)}" title="Copy Gym Number" style="font-size:14px">⎘</button>
              </span>
              ${m.legacyId ? `<div style="font-size:11px;color:var(--muted);margin-top:4px">Legacy ID: <span class="mono-code">${esc(m.legacyId)}</span></div>` : ""}
            </div>
            <div style="font-size:12px;color:var(--muted);line-height:1.7">
              <div>Plan: <strong style="color:var(--text)">${esc(m.planName)}</strong></div>
              <div>Joined: <strong>${esc(m.startDate || '—')}</strong></div>
              <div>Phone: <strong>${esc(m.phone)}</strong></div>
              ${m.email ? `<div>Email: <strong>${esc(m.email)}</strong></div>` : ""}
            </div>
          </div>
          <div style="text-align:center">
            <div class="member-pass-qr" id="member-pass-qr-box"></div>
            <small style="color:var(--muted);font-size:9px;display:block;margin-top:6px;letter-spacing:.05em">SCAN TO CHECK IN</small>
          </div>
        </div>
      </div>
      <div class="actions" style="margin-top:20px;justify-content:space-between;flex-wrap:wrap">
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn-primary btn-sm" id="btn-print-pass">Print Card 🖨</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-card-link">Copy QR Link ⎘</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-reissue-qr" data-member-id="${esc(m.id)}" title="Revokes existing QR and generates fresh one without changing Member ID">Reissue QR ↻</button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-email-pass" data-member-id="${esc(m.id)}" ${!m.email ? 'disabled title="Member has no email address"' : 'title="Email digital pass to member"'}>✉ Email Pass</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-regenerate-pass" data-member-id="${esc(m.id)}" ${!m.email ? 'disabled title="Member has no email address"' : 'title="Rotate token and email fresh pass"'}>↻ Regenerate & Email</button>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal>Close</button>
      </div>
      <p class="muted" style="font-size:10px;margin:12px 0 0">
        Privacy & Security: QR contains an opaque, revocable attendance token. Member ID (<span class="mono-code">${esc(m.memberCode)}</span>) is permanent and does not change when QR codes are reissued.
      </p>
    `;

    function drawPassQr(url) {
      const qrBox = $("#member-pass-qr-box", modal.root);
      if (!qrBox) return;
      qrBox.innerHTML = "";
      try {
        const qr = new window.GymLedgerQRCode(-1, 1);
        qr.addData(url);
        qr.make();
        const n = qr.getModuleCount(), scale = 4, pad = 3, canvas = document.createElement("canvas");
        canvas.width = canvas.height = (n + pad * 2) * scale;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#000000";
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            if (qr.isDark(y, x)) ctx.fillRect((x + pad) * scale, (y + pad) * scale, scale, scale);
          }
        }
        canvas.setAttribute("aria-label", "QR code for member check-in");
        qrBox.append(canvas);
      } catch {
        qrBox.textContent = "QR unavailable";
      }
    }

    drawPassQr(data.qrUrl);
    let currentQrUrl = data.qrUrl;

    $("#btn-print-pass", modal.root)?.addEventListener("click", () => {
      window.open(`/api/members/${m.id}/print-card`, "_blank");
    });

    $("#btn-copy-card-link", modal.root)?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(currentQrUrl);
        toast("Check-in QR link copied.");
      } catch {
        toast("Copy failed. Please copy link manually.", true);
      }
    });

    $("#btn-reissue-qr", modal.root)?.addEventListener("click", async () => {
      try {
        await api(`/api/members/${m.id}/attendance-qr/revoke`, { method: "POST", body: "{}" });
        const fresh = await api(`/api/members/${m.id}/attendance-qr`, { method: "POST", body: "{}" });
        currentQrUrl = fresh.url;
        drawPassQr(fresh.url);
        toast("QR code reissued. Previous token revoked. Member ID remains unchanged.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    const emailPassBtn = $("#btn-email-pass", modal.root);
    const regenPassBtn = $("#btn-regenerate-pass", modal.root);

    async function handlePassSend(button) {
      if (!m.email) {
        toast("Member has no email on file. Update member profile with an email first.", true);
        return;
      }
      try {
        await withSaveToggle(button, async () => {
          const res = await api(`/api/members/${m.id}/pass/rotate-and-send`, { method: "POST", body: "{}" });
          if (res.qrUrl) {
            currentQrUrl = res.qrUrl;
            drawPassQr(res.qrUrl);
          }
          if (res.passSent === false) {
            toast(res.passNote || "Email provider not configured. Pass regenerated but email not sent.", true);
          } else {
            toast(res.message || "Pass emailed to member successfully.");
          }
        }, { savedLabel: "Pass Updated ✓" });
      } catch (err) {
        toast(err.message, true);
      }
    }

    emailPassBtn?.addEventListener("click", () => handlePassSend(emailPassBtn));
    regenPassBtn?.addEventListener("click", () => handlePassSend(regenPassBtn));

    modal.form.addEventListener("submit", e => {
      e.preventDefault();
      modal.root.remove();
    });
  } catch (err) {
    toast(err.message, true);
  }
}

function showBulkPassModal() {
  const modal = openModal("✉ Bulk Digital Pass Dispatch", [], "Send Passes");
  modal.form.innerHTML = `
    <div style="display:grid;gap:14px;padding:4px 0;">
      <p class="muted" style="margin:0;font-size:13px;line-height:1.5;">
        Send digital QR check-in passes and member portal links to your gym members by email. Emails are sent in safe batches of 20 to protect delivery.
      </p>

      <div style="display:flex;flex-direction:column;gap:10px;">
        <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;padding:12px;background:var(--surface);border:1px solid var(--border);border-radius:10px;">
          <input type="radio" name="bulkMode" value="safe" checked style="margin-top:3px;">
          <div>
            <div style="font-weight:700;font-size:13px;color:var(--text);">Safe Dispatch (Recommended)</div>
            <div class="muted" style="font-size:12px;line-height:1.4;">Only generate and send passes to active members who do <strong>not</strong> already have an active QR pass. Existing active passes are never revoked.</div>
          </div>
        </label>

        <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;padding:12px;background:var(--surface);border:1px solid rgba(255,100,100,0.3);border-radius:10px;">
          <input type="radio" name="bulkMode" value="regenerate_all" style="margin-top:3px;">
          <div>
            <div style="font-weight:700;font-size:13px;color:#ff6b6b;">⚠️ Regenerate and send to all</div>
            <div class="muted" style="font-size:12px;line-height:1.4;">Explicitly rotates and replaces passes for all members. <strong>Warning:</strong> Any older printed or saved QR codes will be immediately invalidated.</div>
          </div>
        </label>
      </div>

      <div id="bulk-pass-status-box" style="display:none;padding:12px;border-radius:8px;font-size:13px;"></div>
    </div>
  `;

  modal.form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const mode = modal.form.querySelector("input[name='bulkMode']:checked")?.value || "safe";
    const regenerateAll = mode === "regenerate_all";

    if (regenerateAll && !confirm("⚠️ ARE YOU ABSOLUTELY SURE?\n\nThis will invalidate existing QR passes for all active members. Members will need to use their newly emailed QR code.\n\nProceed?")) {
      return;
    }

    const submitBtn = modal.form.querySelector("button[type='submit']");
    const statusBox = modal.form.querySelector("#bulk-pass-status-box");

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending Batch...";
    }

    try {
      const res = await api("/api/members/send-pass-bulk", {
        method: "POST",
        body: JSON.stringify({ regenerateAll })
      });

      if (statusBox) {
        statusBox.style.display = "block";
        if (res.passSent === false) {
          statusBox.style.background = "rgba(255, 170, 0, 0.12)";
          statusBox.style.border = "1px solid rgba(255, 170, 0, 0.4)";
          statusBox.style.color = "#ffaa00";
          statusBox.innerHTML = `⚠️ <strong>${escapeHtml(res.passNote || "Email provider not configured")}:</strong> ${escapeHtml(res.message || "No emails were sent.")}`;
          toast(res.passNote || "Email provider not configured", true);
        } else {
          statusBox.style.background = "rgba(141, 250, 4, 0.12)";
          statusBox.style.border = "1px solid rgba(141, 250, 4, 0.4)";
          statusBox.style.color = "#8dfa04";
          statusBox.innerHTML = `✓ <strong>Batch processed:</strong> ${res.sent} sent, ${res.skipped} skipped, ${res.remaining} remaining.<br><span style="font-size:12px;color:var(--text);">${escapeHtml(res.message || "")}</span>`;
          toast(`Bulk pass: ${res.sent} sent, ${res.skipped} skipped, ${res.remaining} remaining.`);
        }
      }

      if (submitBtn) {
        if (res.remaining > 0 && res.passSent) {
          submitBtn.disabled = false;
          submitBtn.textContent = `Send Next Batch (${res.remaining} remaining)`;
        } else {
          submitBtn.disabled = false;
          submitBtn.textContent = "Done / Close";
          submitBtn.onclick = () => modal.root.remove();
        }
      }
    } catch (err) {
      if (statusBox) {
        statusBox.style.display = "block";
        statusBox.style.background = "rgba(255, 80, 80, 0.12)";
        statusBox.style.border = "1px solid rgba(255, 80, 80, 0.4)";
        statusBox.style.color = "#ff5555";
        statusBox.textContent = err.message || "Failed to process bulk passes.";
      }
      toast(err.message, true);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Retry Send";
      }
    }
  });
}

function renderSetupChecklist() {
  const d = state.dashboard || {};
  const isOwner = state.user?.role === "gym_owner" || !state.user?.role;
  if (!isOwner) return "";

  const gymKey = state.user?.gymId || state.user?.id || "default";
  const storageKey = `gymledger_checklist_dismissed_${gymKey}`;
  const isDismissed = localStorage.getItem(storageKey) === "true";

  const profileComplete = Boolean(state.user?.gymPhone || state.user?.gymCity || state.user?.gymAddress || state.user?.gymPin);
  const plansComplete = Boolean(state.plans && state.plans.length > 0);
  const trainersComplete = Boolean(state.trainers && state.trainers.length > 0);
  const memberComplete = Boolean((state.members && state.members.length > 0) || (d.totalMembers > 0));
  const checkinComplete = Boolean((state.attendance && state.attendance.length > 0) || (d.checkInsToday > 0) || (d.totalCheckIns > 0));

  const steps = [
    {
      id: "profile",
      title: "Set up gym profile",
      desc: "Add gym contact, phone, city, and address.",
      completed: profileComplete,
      actionAttr: 'data-page="owner-controls"',
      actionText: "Configure →"
    },
    {
      id: "plans",
      title: "Add membership plans",
      desc: "Create flexible durations & pricing tiers.",
      completed: plansComplete,
      actionAttr: 'data-page="plans"',
      actionText: "Add plans →"
    },
    {
      id: "trainer",
      title: "Add a trainer",
      desc: "Register floor coaches and personal trainers.",
      completed: trainersComplete,
      actionAttr: 'data-page="trainers"',
      actionText: "Add trainer →"
    },
    {
      id: "member",
      title: "Add first member",
      desc: "Enroll a gym member and assign their plan.",
      completed: memberComplete,
      actionAttr: 'data-action="add-member"',
      actionText: "+ Add member"
    },
    {
      id: "checkin",
      title: "Do first check-in",
      desc: "Record attendance using Member ID or phone.",
      completed: checkinComplete,
      actionAttr: 'data-dashboard-card="today-checkins"',
      actionText: "Check in →"
    }
  ];

  const completedCount = steps.filter(s => s.completed).length;
  const pct = Math.round((completedCount / steps.length) * 100);

  if (isDismissed) {
    return `
      <div class="checklist-dismissed-bar">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span>🚀 <strong>Setup Checklist</strong> (${completedCount}/${steps.length} completed)</span>
          <button type="button" class="btn btn-ghost btn-xs" data-action="reopen-checklist" style="color:var(--accent,#8dfa04);font-weight:700">Show checklist</button>
        </div>
        <div class="sample-data-toolbar">
          <span>Sample data:</span>
          <button type="button" class="btn btn-ghost btn-xs" data-action="load-sample-data" style="color:var(--accent,#8dfa04);font-weight:700">⚡ Load</button>
          <button type="button" class="btn btn-ghost btn-xs" data-action="clear-sample-data" style="color:var(--danger);font-weight:700">Clear</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="checklist-panel" id="first-use-checklist">
      <div class="checklist-head">
        <div class="checklist-head-left">
          <div class="checklist-badge">⚡ First-Use Setup</div>
          <h3 class="checklist-title">Welcome to GymLedger! Complete your setup checklist</h3>
          <p class="checklist-subtitle">Follow these 5 essential steps to get your gym operational in under 3 minutes.</p>
        </div>
        <div class="checklist-head-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-action="load-sample-data" title="Load sample members, plans, and attendance" style="border:1px dashed rgba(141,250,4,0.4);color:var(--accent,#8dfa04);font-size:12px">⚡ Load sample data</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="clear-sample-data" title="Remove sample data" style="font-size:12px;color:var(--text-muted)">Clear sample</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="dismiss-checklist" title="Dismiss checklist" style="font-size:12px;color:var(--text-muted)">✕ Dismiss</button>
        </div>
      </div>

      <div class="checklist-progress-wrap">
        <div class="checklist-progress-text">
          <span>Overall Progress: <strong>${completedCount} of ${steps.length} completed</strong></span>
          <span style="color:var(--accent,#8dfa04)">${pct}%</span>
        </div>
        <div class="checklist-progress-track">
          <div class="checklist-progress-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="checklist-grid">
        ${steps.map((s, idx) => `
          <div class="checklist-item ${s.completed ? 'completed' : ''}">
            <div>
              <div class="checklist-item-header">
                <span class="checklist-item-icon">${s.completed ? '✓' : (idx + 1)}</span>
                <div style="flex:1;min-width:0">
                  <div class="checklist-item-title">${esc(s.title)}</div>
                  <div class="checklist-item-desc">${esc(s.desc)}</div>
                </div>
              </div>
            </div>
            <div>
              ${s.completed
                ? `<span class="badge" style="background:rgba(141,250,4,0.15);color:var(--green);border-color:rgba(141,250,4,0.3);width:100%;justify-content:center;padding:5px 0">✓ Done</span>`
                : `<button type="button" class="btn btn-outline btn-sm checklist-item-btn" ${s.actionAttr}>${s.actionText}</button>`}
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// Core Workspace Views
// -------------------------------------------------------------
function dashboardPage() {
  const d = state.dashboard || {};
  const isSuperAdmin = state.user?.role === "super_admin";
  const headerActionsHtml = isSuperAdmin ? "" : `
    <div class="dashboard-header-actions">
      ${quickMemberSearchBar()}
      <button class="btn btn-primary" data-action="add-member">＋ Add member</button>
    </div>
  `;
  return `
    ${pageHead(
      isSuperAdmin ? "Super Admin Overview" : "Gym overview",
      isSuperAdmin ? "Platform overview of registered members, account statuses, and system controls." : "A clear view of memberships, collections and quick attendance.",
      headerActionsHtml
    )}
    ${!isSuperAdmin && d.websiteLeadsCount > 0 ? `
      <div class="website-leads-banner" data-action="trials" style="cursor:pointer;background:linear-gradient(135deg,rgba(141,250,4,0.12),rgba(16,22,19,0.95));border:1px solid var(--accent);border-radius:16px;padding:14px 20px;margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 8px 30px rgba(0,0,0,0.4)">
        <div style="display:flex;align-items:center;gap:14px">
          <span style="font-size:26px">🌐</span>
          <div>
            <div style="color:var(--accent);font-weight:800;font-size:14px">${d.websiteLeadsCount} New Free Trial Booking${d.websiteLeadsCount > 1 ? 's' : ''} from Website!</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px">Visitors booked free trial sessions via your public landing page. Click to view and check in.</div>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" style="flex-shrink:0">Review Leads →</button>
      </div>
    ` : ''}
    <section class="metrics" style="${isSuperAdmin ? 'grid-template-columns:repeat(4,minmax(0,1fr))' : ''}">
      <div class="metric clickable" data-dashboard-card="total-members" role="button" tabindex="0" title="View all registered members">
        <div class="metric-top"><label>Total members</label><span class="metric-arrow" aria-hidden="true">→</span></div>
        <strong>${d.totalMembers??"—"}</strong>
        <small>${isSuperAdmin ? "Total members on platform" : "Registered in your gym"}</small>
      </div>
      <div class="metric clickable" data-dashboard-card="active-members" role="button" tabindex="0" title="View active memberships">
        <div class="metric-top"><label>Active members</label><span class="metric-arrow" aria-hidden="true">→</span></div>
        <strong>${d.activeMembers??"—"}</strong>
        <small>Membership currently active</small>
      </div>
      ${!isSuperAdmin ? `
        <div class="metric clickable" data-dashboard-card="collected-this-month" role="button" tabindex="0" title="View payments collected this month">
          <div class="metric-top"><label>Collected this month</label><span class="metric-arrow" aria-hidden="true">→</span></div>
          <strong>${money(d.collectedThisMonthPaise)}</strong>
          <small>Payments recorded this month</small>
        </div>
      ` : ""}
      <div class="metric clickable" data-dashboard-card="expiring-soon" role="button" tabindex="0" title="View memberships expiring within 7 days">
        <div class="metric-top"><label>Expiring soon</label><span class="metric-arrow" aria-hidden="true">→</span></div>
        <strong>${d.expiringSoon??"—"}</strong>
        <small>Within the next 7 days</small>
      </div>
      <div class="metric clickable" data-dashboard-card="expired-members" role="button" tabindex="0" title="View expired memberships & overdue dues">
        <div class="metric-top"><label>Expired memberships</label><span class="metric-arrow" aria-hidden="true">→</span></div>
        <strong>${d.expiredMembers??"—"}</strong>
        <small>Renew or review these members</small>
      </div>
      ${!isSuperAdmin ? `
        <div class="metric clickable" data-dashboard-card="today-checkins" role="button" tabindex="0" title="View today's check-ins">
          <div class="metric-top"><label>Today's check-ins</label><span class="metric-arrow" aria-hidden="true">→</span></div>
          <strong id="metric-checkins-today">${d.checkInsToday??"—"}</strong>
          <small>Unique member visits today</small>
        </div>
        <div class="metric clickable" data-dashboard-card="live-members" role="button" tabindex="0" title="View live members currently inside the gym">
          <div class="metric-top"><label>Currently in gym</label><span class="metric-arrow" aria-hidden="true">→</span></div>
          <strong id="metric-live-members">${d.liveCount??"—"}</strong>
          <small><span class="live-pulse-dot"></span> Live inside gym</small>
        </div>
        <div class="metric clickable" data-dashboard-card="absent-members" role="button" tabindex="0" title="View active members absent for 7+ days">
          <div class="metric-top"><label>Absent members</label><span class="metric-arrow" aria-hidden="true">→</span></div>
          <strong id="metric-absent-members" style="color:var(--yellow, #f59e0b)">${d.absentMembers ?? (state.absentTotal ?? 0)}</strong>
          <small>Inactive 7+ days (Dormant)</small>
        </div>
      ` : ""}
    </section>

    ${!isSuperAdmin ? attendanceSection() : `
      <section class="panel operations-panel">
        <div class="section-title">
          <div>
            <h3>Administrative controls</h3>
            <p class="muted" style="font-size:11px;margin:2px 0 0">Centralized management tools for the Super Admin console.</p>
          </div>
        </div>
        <div class="operations-grid">
          <div class="operation-card" data-page="super-admin" role="button" tabindex="0">
            <div class="op-card-top">
              <div class="feature-icon op-icon">🛡</div>
              <span class="op-badge">Platform</span>
            </div>
            <h3>Super Admin Console</h3>
            <p class="muted">Manage registered gyms, workspaces, suspensions, and platform admins.</p>
            <button class="btn btn-ghost btn-sm op-btn" data-page="super-admin">Open console →</button>
          </div>
          <div class="operation-card" data-page="members" role="button" tabindex="0">
            <div class="op-card-top">
              <div class="feature-icon op-icon">👥</div>
              <span class="op-badge">Roster</span>
            </div>
            <h3>All Members</h3>
            <p class="muted">View member directory, profiles, contact details and statuses.</p>
            <button class="btn btn-ghost btn-sm op-btn" data-page="members">Open members →</button>
          </div>
          <div class="operation-card" data-page="member-history" role="button" tabindex="0">
            <div class="op-card-top">
              <div class="feature-icon op-icon">🔍</div>
              <span class="op-badge">Audit</span>
            </div>
            <h3>History Lookup</h3>
            <p class="muted">Lookup shared attendance, payment records and cross-gym history.</p>
            <button class="btn btn-ghost btn-sm op-btn" data-page="member-history">Open history →</button>
          </div>
        </div>
      </section>
    `}
    ${!isSuperAdmin ? absentMembersSection() : ""}
  `;
}

function memberRows() {
  const dir = state.memberDirectory;
  const items = state.members || [];
  const isManualMode = state.user?.checkinMode !== "qr_auto";
  const openVisits = state.openVisits || {};

  if (!items.length) {
    const isFiltered = Boolean(state.memberFilters.q || (state.memberFilters.status && state.memberFilters.status !== "all"));
    return `<tr><td colspan="${isManualMode ? 4 : 3}"><div class="empty">${isFiltered ? "No matching members found for the current search or filters." : "No members found. Add your first member to get started."}</div></td></tr>`;
  }

  return items.map(m => {
    const hasOpenVisit = Boolean(openVisits[m.id]);
    return `
      <tr class="clickable-row member-directory-row" data-member-profile="${esc(m.id)}" tabindex="0" role="button" aria-label="View profile for ${esc(m.full_name)}">
        <td class="col-member-id">
          <span class="member-id-badge"><span class="mono-code">#${esc(m.member_number || m.member_code || "—")}</span><button type="button" class="copy-btn" data-copy="${esc(m.member_number || m.member_code || "")}" title="Copy Member Number" aria-label="Copy Member Number">⎘</button></span>
        </td>
        <td>
          <div style="display:flex;align-items:center">
            ${m.photo_url ? `<img src="${esc(m.photo_url)}" class="member-table-avatar" alt="Avatar">` : `<span class="member-table-avatar-placeholder">👤</span>`}
            <div>
              <strong>${esc(m.full_name)}</strong> ${sampleBadge(m)}
              <div class="muted" style="font-size:10px;margin-top:3px">${esc(m.email || "No email")}${Number(m.share_history) === 1 ? " · Shared" : ""}</div>
            </div>
          </div>
        </td>
        <td><span class="mono-code">${esc(m.phone)}</span></td>
        ${isManualMode ? `
        <td style="text-align:right" class="col-attendance-action" onclick="event.stopPropagation()">
          ${hasOpenVisit
            ? `<button type="button" class="btn btn-warning btn-xs" data-confirm-checkout="${esc(m.id)}" data-member-name="${esc(m.full_name)}" style="font-weight:700;padding:4px 10px" title="Check out member currently inside">Check Out ↗</button>`
            : `<button type="button" class="btn btn-primary btn-xs" data-quick-checkin-member="${esc(m.id)}" data-member-name="${esc(m.full_name)}" style="font-weight:700;padding:4px 10px" title="Check in member for today">Check In ↵</button>`
          }
        </td>
        ` : ""}
      </tr>
    `;
  }).join("");
}

function membersPage() {
  const dir = state.memberDirectory || {};
  const stats = dir.stats || {};
  const totalCount = stats.total ?? dir.total ?? state.members.length;
  const page = dir.page || state.memberFilters.page || 1;
  const limit = dir.limit || state.memberFilters.limit || 15;
  const totalPages = dir.totalPages || Math.ceil(totalCount / limit) || 1;
  const startItem = totalCount > 0 ? (page - 1) * limit + 1 : 0;
  const endItem = Math.min(page * limit, totalCount);
  const isSuperAdmin = state.user?.role === "super_admin";

  return `
    ${state.dashboardReturn ? `
      <div style="margin-bottom:14px">
        <button class="btn btn-ghost btn-sm back-to-dashboard-btn" data-action="back-to-dashboard">← Back to Dashboard</button>
      </div>
    ` : ""}

    ${pageHead("All Members", "Manage your member directory, residential addresses, permanent Member IDs, and status.", isSuperAdmin ? "" : `
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        ${(state.user?.role === "gym_owner" || !state.user?.role) ? `
        <button class="btn btn-ghost btn-sm" id="btn-send-bulk-passes" title="Send QR pass email to all active members with email addresses (daily cap applies)" style="display:inline-flex;align-items:center;gap:6px">
          ✉ Send Passes (All)
        </button>
        ` : ""}
        <button class="btn btn-secondary" data-action="open-import-modal" style="display:inline-flex;align-items:center;gap:6px">
          📥 Import (CSV / Excel)
        </button>
        <button class="btn btn-primary" data-action="add-member">＋ Add member</button>
      </div>
    `)}

    <!-- KPI Metric Cards Row -->
    <div class="metrics" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:20px">
      <div class="metric clickable" data-member-filter-status="all" role="button" tabindex="0"><label>TOTAL MEMBERS</label><strong>${totalCount}</strong><small>Enrolled in gym</small></div>
      <div class="metric clickable" data-member-filter-status="active" role="button" tabindex="0"><label>ACTIVE</label><strong style="color:var(--green)">${stats.active ?? "—"}</strong><small>Full access</small></div>
      <div class="metric clickable" data-member-filter-status="expiring_soon" role="button" tabindex="0"><label>EXPIRING SOON</label><strong style="color:#fbbf24">${stats.expiringSoon ?? "—"}</strong><small>Within 7 days</small></div>
      <div class="metric clickable" data-member-filter-status="expired" role="button" tabindex="0"><label>EXPIRED</label><strong style="color:var(--danger)">${stats.expired ?? "—"}</strong><small>Needs renewal</small></div>
      <div class="metric clickable" data-member-filter-status="paused" role="button" tabindex="0"><label>PAUSED</label><strong style="color:#cbd5e1">${stats.paused ?? "—"}</strong><small>Temporarily on hold</small></div>
    </div>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Member Directory <span class="muted">(${totalCount} total)</span></h3>
          <p class="muted" style="font-size:11px;margin:3px 0 0">${t("members.tap_hint", "Naam ya Member ID par tap karke poori details dekho.")}</p>
        </div>
      </div>

      <!-- Search & Filters Toolbar -->
      <div class="attendance-filters-bar" style="margin-bottom:16px">
        <input class="attendance-filter-input" id="all-members-search" placeholder="Search name, Member ID (ABC-1234), or phone…" value="${esc(state.memberFilters.q || "")}" style="flex:2;min-width:200px">
        <select class="attendance-filter-input" id="all-members-status" style="flex:1;min-width:140px">
          <option value="all" ${state.memberFilters.status === "all" ? "selected" : ""}>All statuses</option>
          <option value="active" ${state.memberFilters.status === "active" ? "selected" : ""}>Active</option>
          <option value="expiring_soon" ${state.memberFilters.status === "expiring_soon" ? "selected" : ""}>Expiring soon (≤ 7d)</option>
          <option value="expired" ${state.memberFilters.status === "expired" ? "selected" : ""}>Expired</option>
          <option value="absent" ${state.memberFilters.status === "absent" ? "selected" : ""}>Absent (≥ 7d)</option>
          <option value="paused" ${state.memberFilters.status === "paused" ? "selected" : ""}>Paused</option>
          <option value="trial" ${state.memberFilters.status === "trial" ? "selected" : ""}>Converted from trial</option>
        </select>
        <select class="attendance-filter-input" id="all-members-sort" style="flex:1;min-width:140px">
          <option value="created_at" ${state.memberFilters.sortBy === "created_at" ? "selected" : ""}>Sort: Newest first</option>
          <option value="end_date" ${state.memberFilters.sortBy === "end_date" ? "selected" : ""}>Sort: Expiry date</option>
          <option value="full_name" ${state.memberFilters.sortBy === "full_name" ? "selected" : ""}>Sort: Name (A-Z)</option>
        </select>
        <select class="attendance-filter-input" id="all-members-limit" style="width:90px">
          <option value="15" ${Number(state.memberFilters.limit) === 15 ? "selected" : ""}>15 / page</option>
          <option value="25" ${Number(state.memberFilters.limit) === 25 ? "selected" : ""}>25 / page</option>
          <option value="50" ${Number(state.memberFilters.limit) === 50 ? "selected" : ""}>50 / page</option>
        </select>
        <button class="btn btn-primary btn-sm" id="all-members-apply">Filter</button>
        <button class="btn btn-ghost btn-sm" id="all-members-reset">Reset</button>
      </div>

      <!-- Member Directory Table -->
      <div class="table-wrap member-directory-table-wrap">
        <table class="member-directory-table">
          <thead>
            <tr>
              <th class="col-member-id">Member ID</th>
              <th>Full Name</th>
              <th>Phone</th>
              ${state.user?.checkinMode !== 'qr_auto' ? '<th style="text-align:right;width:120px">Visit Action</th>' : ''}
            </tr>
          </thead>
          <tbody id="member-rows">
            ${memberRows()}
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div class="pagination-bar">
        <div class="muted" style="font-size:12px">
          ${totalCount > 0 ? `Showing ${startItem}–${endItem} of ${totalCount} members` : "0 members"}
        </div>
        <div class="pagination-controls">
          <button class="btn btn-ghost btn-sm" id="all-members-prev" ${page <= 1 ? "disabled style='opacity:0.4;cursor:not-allowed'" : ""}>← Prev</button>
          <span style="font-size:12px;color:var(--text);font-family:'DM Mono',monospace;padding:0 6px">Page ${page} / ${totalPages}</span>
          <button class="btn btn-ghost btn-sm" id="all-members-next" ${page >= totalPages ? "disabled style='opacity:0.4;cursor:not-allowed'" : ""}>Next →</button>
        </div>
      </div>
    </section>
  `;
}

function plansPage() {
  return `${pageHead("Membership plans","Set the pricing and duration for your gym.",`<button class="btn btn-primary" data-action="add-plan">＋ Add plan</button>`)}<section class="panel"><div class="section-title"><h3>Your plans <span class="muted">(${state.plans.length})</span></h3></div>${state.plans.length?`<div class="table-wrap"><table><thead><tr><th>Plan</th><th>Duration</th><th>Price</th><th>Actions</th></tr></thead><tbody>${state.plans.map(p=>`<tr><td><strong>${esc(p.name)}</strong> ${sampleBadge(p)}</td><td>${p.duration_days} days</td><td>${money(p.price_paise)}</td><td><div class="actions"><button class="btn btn-ghost btn-sm" data-edit-plan="${esc(p.id)}">Edit</button><button class="btn btn-danger btn-sm" data-delete="plans" data-id="${esc(p.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">No plans yet. Add a plan before assigning it to members.</div>`}</section>`;
}

function paymentsPage() {
  const currentMonth = today().slice(0, 7);
  const thisMonthPayments = state.payments.filter(p => (p.paid_on || "").startsWith(currentMonth));
  const thisMonthTotal = thisMonthPayments.reduce((sum, p) => sum + Number(p.amount_paise || 0), 0);

  return `
    ${state.dashboardReturn ? `
      <div style="margin-bottom:14px">
        <button class="btn btn-ghost btn-sm back-to-dashboard-btn" data-action="back-to-dashboard">← Back to Dashboard</button>
      </div>
    ` : ""}
    ${pageHead("Payments & Ledger", "Record fees, issue digital receipts, and review payment history.", `
      <div class="actions">
        <button class="btn btn-ghost btn-sm" data-action="open-monthly-collections">View This Month's Collections (${money(thisMonthTotal)})  </button>
        <button class="btn btn-primary" data-action="add-payment">+ Record payment</button>
      </div>
    `)}
    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Payment History <span class="muted">(${state.payments.length} total)</span></h3>
          <p class="muted" style="font-size:11px;margin:2px 0 0">All recorded payments. Late payments are automatically flagged with original due dates.</p>
        </div>
      </div>
      ${state.payments.length ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Paid on</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Note</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              ${state.payments.map(p => `
                <tr>
                  <td>
                    <strong>${esc(p.member_name)}</strong> ${sampleBadge(p)}
                    ${p.member_code ? `<span class="member-id-badge" style="margin-left:6px"><span class="mono-code">${esc(p.member_code)}</span></span>` : ""}
                  </td>
                  <td><span class="mono-code">${esc(p.paid_on)}</span></td>
                  <td><span class="badge">${esc((p.method || "").replace("_", " "))}</span></td>
                  <td><strong style="color:var(--green)">${money(p.amount_paise)}</strong></td>
                  <td>
                    ${p.is_late ? `
                      <span class="badge badge-late">PAID — LATE</span>
                      <div class="muted" style="font-size:10px;margin-top:2px">Due: ${esc(p.due_on || "—")} · <span style="color:#fbbf24;font-weight:600">${p.days_late}d late</span></div>
                    ` : `
                      <span class="badge paid">PAID</span>
                    `}
                  </td>
                  <td>${esc(p.note || "—")}</td>
                  <td>
                    <div class="actions">
                      <button class="btn btn-ghost btn-sm" data-receipt="${esc(p.id)}">Receipt / PDF</button>
                      <button class="btn btn-danger btn-sm" data-delete="payments" data-id="${esc(p.id)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty">No payments recorded yet. Record a payment to generate a receipt.</div>
      `}
    </section>
  `;
}

function monthlyCollectionsPage() {
  const currentMonth = state.monthlyCurrentMonth || today().slice(0, 7);
  const items = state.monthlyPayments || [];
  const totalPaise = state.monthlyTotalPaise ?? items.reduce((sum, p) => sum + Number(p.amount_paise || 0), 0);
  const onTimeCount = items.filter(p => !p.is_late).length;
  const lateCount = items.filter(p => p.is_late).length;

  const [y, m] = currentMonth.split("-");
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthTitle = `${monthNames[Number(m) - 1] || m} ${y}`;

  return `
    <div style="margin-bottom:14px">
      <button class="btn btn-ghost btn-sm back-to-dashboard-btn" data-action="back-to-dashboard">← Back to Dashboard</button>
    </div>
    ${pageHead(`Collected in ${monthTitle}`, `Detailed record of all fee payments received during ${monthTitle}.`, `<button class="btn btn-primary" data-action="add-payment">＋ Record payment</button>`)}

    <section class="metrics" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:20px">
      <div class="metric"><label>TOTAL COLLECTED</label><strong style="color:var(--green)">${money(totalPaise)}</strong><small>Sum of all received payments</small></div>
      <div class="metric"><label>TOTAL PAYMENTS</label><strong>${items.length}</strong><small>Transactions this month</small></div>
      <div class="metric"><label>ON-TIME PAYMENTS</label><strong style="color:var(--green)">${onTimeCount}</strong><small>Received by due date</small></div>
      <div class="metric"><label>LATE PAYMENTS</label><strong style="color:#fbbf24">${lateCount}</strong><small>Received after due date</small></div>
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Monthly Collection Ledger <span class="muted">(${items.length} records)</span></h3>
          <p class="muted" style="font-size:11px;margin:3px 0 0">Collections are strictly based on actual receipt dates. Unpaid fees, pending payments, and dues are excluded.</p>
        </div>
      </div>

      ${items.length ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Member ID</th>
                <th>Member Name</th>
                <th>Receipt Date</th>
                <th>Amount Received</th>
                <th>Payment Method</th>
                <th>Payment Status</th>
                <th>Note</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(p => `
                <tr>
                  <td>
                    <span class="member-id-badge"><span class="mono-code">${esc(p.member_code || "—")}</span><button type="button" class="copy-btn" data-copy="${esc(p.member_code || "")}" title="Copy Member ID">⎘</button></span>
                  </td>
                  <td>
                    <button class="link-button" data-member-profile="${esc(p.member_id)}" style="font-weight:700;text-align:left">
                      ${esc(p.member_name)}
                    </button>
                  </td>
                  <td><span class="mono-code">${esc(p.paid_on)}</span></td>
                  <td><strong style="color:var(--green)">${money(p.amount_paise)}</strong></td>
                  <td><span class="badge">${esc((p.method || "").replace("_", " "))}</span></td>
                  <td>
                    ${p.is_late ? `
                      <span class="badge badge-late">PAID — LATE</span>
                      <div class="muted" style="font-size:10px;margin-top:2px">
                        Due: ${esc(p.due_on || "—")} · <span style="color:#fbbf24;font-weight:600">${p.days_late} days late</span>
                      </div>
                    ` : `
                      <span class="badge paid">PAID</span>
                      ${p.due_on ? `<div class="muted" style="font-size:10px;margin-top:2px">Due: ${esc(p.due_on)} · On time</div>` : ""}
                    `}
                  </td>
                  <td>${esc(p.note || "—")}</td>
                  <td>
                    <div class="actions">
                      <button class="btn btn-ghost btn-sm" data-receipt="${esc(p.id)}">Receipt / PDF</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty">No payments received yet in ${monthTitle}. Record a payment to start tracking collections.</div>
      `}
    </section>
  `;
}

// =============================================================
// Gym Shop & Quick Billing Module
// =============================================================

let _shopScannerBound = false;
let _shopScannerBuffer = "";
let _shopScannerLastTime = 0;

function shopPage() {
  const rawPlan = state.subscription?.planCode || state.user?.subscription_plan_code || (state.user?.plan === "free" ? "basic" : "legacy");
  const planCode = String(rawPlan || "basic").toLowerCase();
  const hasGymShop = planCode === "pro" || planCode === "premium_plus" || planCode === "legacy";

  if (!hasGymShop) {
    return `
      ${pageHead("Gym Shop", "Front-desk quick point-of-sale billing, inventory, and separate shop collections.")}
      <div class="panel" style="text-align:center;padding:48px 24px;max-width:680px;margin:28px auto;border-radius:18px;border:1px solid rgba(0, 210, 255, 0.35);background:radial-gradient(ellipse at top, rgba(0, 210, 255, 0.08), transparent 70%), var(--surface)">
        <div style="font-size:52px;margin-bottom:12px">⚡🛍️</div>
        <div class="badge" style="background:rgba(0, 210, 255, 0.15);color:var(--accent);border:1px solid rgba(0, 210, 255, 0.3);margin-bottom:14px;font-size:12px;padding:4px 12px;display:inline-block">
          Pro &amp; Premium Plus Feature
        </div>
        <h2 style="font-size:24px;margin-bottom:10px;color:var(--text)">Gym Shop &amp; Quick Billing</h2>
        <p class="muted" style="font-size:14px;line-height:1.6;margin-bottom:24px;max-width:520px;margin-left:auto;margin-right:auto">
          Gym Shop and Product Inventory are available on <strong>Pro</strong> (₹1,299/year) and <strong>Premium Plus</strong> (₹2,999/month) plans. Upgrade your subscription to start selling supplements, energy drinks, and merchandise with instant POS receipts and separate shop revenue tracking.
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn-primary" onclick="state.page='subscription';refreshPage()">
            Upgrade to Pro or Premium Plus ⚡
          </button>
        </div>
      </div>
    `;
  }

  const isReceptionist = state.user?.role === "receptionist";
  if (isReceptionist) {
    state.shop.activeTab = "billing";
  }

  const tabsHtml = !isReceptionist ? `
    <div class="shop-tabs" style="display:flex;gap:8px;margin-bottom:18px;">
      <button type="button" class="btn ${state.shop.activeTab === "billing" ? "btn-primary" : "btn-ghost"}" data-shop-tab="billing">⚡ Quick Billing</button>
      <button type="button" class="btn ${state.shop.activeTab === "products" ? "btn-primary" : "btn-ghost"}" data-shop-tab="products">📦 Products & Inventory</button>
      <button type="button" class="btn ${state.shop.activeTab === "collections" ? "btn-primary" : "btn-ghost"}" data-shop-tab="collections">📊 Shop Collections</button>
    </div>
  ` : "";

  let tabContent = "";
  if (state.shop.activeTab === "products" && !isReceptionist) {
    tabContent = shopProductsView();
  } else if (state.shop.activeTab === "collections" && !isReceptionist) {
    tabContent = shopCollectionsView();
  } else {
    tabContent = shopBillingView();
  }

  const todayPaise = state.shop.billing?.todayTotalPaise || 0;
  const todayCount = state.shop.billing?.todaySalesCount || 0;

  return `
    ${pageHead("Gym Shop", "Front-desk quick point-of-sale billing, inventory, and separate shop collections.", `
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="shop-today-pill" title="Today's shop sales total">
          <span class="muted" style="font-size:11px;text-transform:uppercase;letter-spacing:0.05em">Today's Shop Total:</span>
          <strong style="color:var(--accent);font-size:16px;margin-left:6px" id="shop-today-total-badge">${money(todayPaise)}</strong>
          <span class="muted" style="font-size:11px;margin-left:4px" id="shop-today-count-badge">(${todayCount} sale${todayCount === 1 ? '' : 's'})</span>
        </div>
      </div>
    `)}
    ${tabsHtml}
    ${tabContent}
  `;
}

function renderShopUndoBanner() {
  if (!state.shop.lastSale || state.shop.undoSecondsLeft <= 0) return "";
  const sale = state.shop.lastSale;
  const pct = Math.max(0, Math.min(100, (state.shop.undoSecondsLeft / 10) * 100));
  return `
    <div class="shop-undo-banner" id="shop-undo-banner" style="background:#1b251d;border:1px solid var(--accent);border-radius:12px;padding:12px 18px;margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;box-shadow:0 0 16px rgba(141,250,4,0.15)">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:20px">✓</span>
        <div>
          <div style="font-weight:600;font-size:14px;color:var(--text)">Sale Complete: <strong style="color:var(--accent)">${esc(sale.receipt_number)}</strong> (${money(sale.total_paise)})</div>
          <div class="muted" style="font-size:12px">Recorded to Shop Collections · Auto-closing in <strong id="shop-undo-seconds" style="color:var(--accent)">${state.shop.undoSecondsLeft}s</strong></div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <button type="button" class="btn btn-sm btn-danger" data-action="undo-shop-sale" data-sale-id="${esc(sale.id)}" style="min-height:36px;font-weight:700">↺ Undo Last Sale</button>
      </div>
      <div style="width:100%;height:3px;background:rgba(255,255,255,0.1);border-radius:99px;overflow:hidden;margin-top:4px">
        <div id="shop-undo-progress" style="width:${pct}%;height:100%;background:var(--accent);transition:width 1s linear"></div>
      </div>
    </div>
  `;
}

function shopBillingView() {
  const billing = state.shop.billing || {};
  let displayItems = (billing.quickItems && billing.quickItems.length > 0)
    ? billing.quickItems
    : (billing.fallbackItems && billing.fallbackItems.length > 0)
      ? billing.fallbackItems
      : (billing.allProducts || []).slice(0, 12);

  const filter = (state.shop.filterQuery || "").trim().toLowerCase();
  if (filter) {
    displayItems = (billing.allProducts || []).filter(p =>
      (p.name && p.name.toLowerCase().includes(filter)) ||
      (p.sku && p.sku.toLowerCase().includes(filter))
    );
  }

  const cart = state.shop.cart || [];
  const grandTotalPaise = cart.reduce((sum, item) => sum + (Number(item.price_paise || 0) * Number(item.quantity || 1)), 0);
  const totalItemCount = cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const lastMethod = state.shop.lastPaymentMethod || "upi";

  return `
    <div class="shop-billing-container">
      ${renderShopUndoBanner()}
      <div class="shop-billing-grid">
        <!-- Left Column: Quick Items & Custom Amount -->
        <div class="shop-items-section">
          <div class="shop-items-toolbar">
            <div class="shop-search-box">
              <input type="search" id="shop-product-filter" class="shop-search-input" placeholder="🔍 Search product or scan barcode..." value="${esc(state.shop.filterQuery || "")}" autocomplete="off">
              ${state.shop.filterQuery ? `<button type="button" class="btn btn-ghost btn-sm" id="shop-clear-filter" style="margin-left:4px">✕</button>` : ""}
            </div>
            <button type="button" class="btn btn-outline-green shop-custom-btn" data-action="open-shop-numpad" style="min-height:48px;font-weight:700">
              ⚡ Custom Amount
            </button>
          </div>

          <div class="section-title" style="margin-top:14px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center">
            <h4 style="margin:0;font-size:14px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em">
              ${filter ? `Search Results (${displayItems.length})` : (billing.quickItems?.length ? "⭐ Quick Items" : "Top Products")}
            </h4>
            ${!filter && state.user?.role !== "receptionist" ? `
              <button type="button" class="btn btn-ghost btn-xs" data-shop-tab="products" style="font-size:11px">⚙ Manage Products</button>
            ` : ""}
          </div>

          ${displayItems.length > 0 ? `
            <div class="shop-quick-grid" id="shop-quick-grid">
              ${displayItems.map(p => {
                const inCart = cart.find(c => c.id === p.id);
                const inCartQty = inCart ? inCart.quantity : 0;
                const isOutOfStock = p.stock !== null && p.stock !== undefined && p.stock <= 0;
                const isLowStock = p.stock !== null && p.stock !== undefined && p.stock > 0 && p.stock <= 5;

                return `
                  <div class="shop-quick-card ${isOutOfStock ? "out-of-stock" : ""} ${inCartQty > 0 ? "active-in-cart" : ""}"
                       data-shop-add-id="${esc(p.id)}"
                       role="button"
                       tabindex="${isOutOfStock ? "-1" : "0"}"
                       title="${isOutOfStock ? "Out of stock" : "Tap to add to bill"}">
                    <div class="shop-card-content">
                      <div class="shop-card-name">${esc(p.name)}</div>
                      <div class="shop-card-bottom">
                        <strong class="shop-card-price">${money(p.price_paise)}</strong>
                        ${p.stock !== null && p.stock !== undefined ? `
                          <span class="shop-card-stock ${isOutOfStock ? "bad" : isLowStock ? "warn" : ""}">
                            ${isOutOfStock ? "Out of stock" : `${p.stock} left`}
                          </span>
                        ` : ""}
                      </div>
                    </div>
                    ${inCartQty > 0 ? `
                      <div class="shop-card-badge-row" onclick="event.stopPropagation()">
                        <button type="button" class="shop-card-dec-btn" data-shop-dec-id="${esc(p.id)}" title="Decrease quantity">−</button>
                        <span class="shop-card-badge-count">${inCartQty}</span>
                        <button type="button" class="shop-card-inc-btn" data-shop-add-id="${esc(p.id)}" title="Increase quantity">+</button>
                      </div>
                    ` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <div class="empty" style="padding:32px 16px;text-align:center;background:var(--surface);border-radius:12px;border:1px dashed var(--border)">
              <p class="muted">No products found matching "${esc(filter)}".</p>
              <button type="button" class="btn btn-outline-green btn-sm" data-action="open-shop-numpad" style="margin-top:8px">Use Custom Amount</button>
            </div>
          `}
        </div>

        <!-- Right Column: Cart Panel & 1-Tap Checkout -->
        <div class="shop-cart-section">
          <div class="shop-cart-panel">
            <div class="shop-cart-head">
              <div style="display:flex;align-items:center;gap:8px">
                <h3 style="margin:0;font-size:16px">Current Bill</h3>
                <span class="badge" id="shop-cart-count-badge">${totalItemCount} item${totalItemCount === 1 ? '' : 's'}</span>
              </div>
              ${cart.length > 0 ? `
                <button type="button" class="btn btn-ghost btn-sm" data-action="clear-shop-cart" style="color:var(--danger)">Clear</button>
              ` : ""}
            </div>

            <!-- Customer Linking (Optional, default Walk-in) -->
            <div class="shop-customer-box">
              ${state.shop.selectedMember ? `
                <div class="shop-customer-linked">
                  <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                    <span style="font-size:11px;color:var(--accent);text-transform:uppercase;font-weight:700">Linked Member:</span>
                    <strong style="color:var(--text);margin-left:4px">${esc(state.shop.selectedMember.fullName)}</strong>
                    <span class="muted" style="font-size:11px;margin-left:4px">(${esc(state.shop.selectedMember.phone)})</span>
                  </div>
                  <button type="button" class="btn btn-ghost btn-xs" data-action="clear-shop-member" title="Unlink member">✕</button>
                </div>
              ` : `
                <div class="shop-customer-unlinked">
                  <span class="badge badge-walkin">👤 Walk-in Customer</span>
                  <button type="button" class="btn btn-ghost btn-xs" data-action="toggle-shop-member-search" style="font-size:11px">+ Link Member</button>
                </div>
              `}
              <div id="shop-member-search-container" style="display:none;margin-top:8px">
                <input type="search" id="shop-member-search-input" placeholder="Search member by name, phone, or 4-digit ID..." autocomplete="off">
                <div id="shop-member-search-dropdown" class="shop-member-dropdown"></div>
              </div>
            </div>

            <!-- Cart Items Stack -->
            <div class="shop-cart-items-wrap">
              ${cart.length > 0 ? `
                <div class="shop-cart-list">
                  ${cart.map((item, idx) => `
                    <div class="shop-cart-item-row">
                      <div class="shop-cart-item-info">
                        <div class="shop-cart-item-title">${esc(item.name)}</div>
                        <div class="shop-cart-item-meta">${money(item.price_paise)} each</div>
                      </div>
                      <div class="shop-cart-item-actions">
                        <button type="button" class="shop-cart-qty-btn" data-cart-dec-idx="${idx}">−</button>
                        <span class="shop-cart-qty-val">${item.quantity}</span>
                        <button type="button" class="shop-cart-qty-btn" data-cart-inc-idx="${idx}">+</button>
                        <strong class="shop-cart-line-total">${money(item.price_paise * item.quantity)}</strong>
                        <button type="button" class="shop-cart-remove-btn" data-cart-remove-idx="${idx}" title="Remove item">✕</button>
                      </div>
                    </div>
                  `).join("")}
                </div>
              ` : `
                <div class="shop-cart-empty">
                  <div style="font-size:28px;margin-bottom:6px">🛍️</div>
                  <p class="muted" style="margin:0;font-size:13px">Bill is empty.</p>
                  <p class="muted" style="margin:4px 0 0;font-size:11px">Tap quick item buttons or enter a custom amount to add items.</p>
                </div>
              `}
            </div>

            <!-- Bill Total Row -->
            <div class="shop-cart-summary">
              <div class="shop-total-row">
                <span style="font-size:14px;color:var(--text-muted);font-weight:600">Total Payable</span>
                <span class="shop-total-amount" id="shop-grand-total">${money(grandTotalPaise)}</span>
              </div>
            </div>

            <!-- One-Tap Payment Action -->
            <div class="shop-checkout-actions">
              <div style="font-size:11px;font-weight:700;color:var(--text-dim);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">
                One-Tap Payment (Instant Save & Receipt)
              </div>
              <div class="shop-pay-buttons">
                <button type="button"
                        class="shop-pay-btn shop-pay-cash ${lastMethod === "cash" ? "last-used" : ""}"
                        data-shop-pay="cash"
                        ${cart.length === 0 ? "disabled" : ""}
                        title="Collect Cash & Complete Sale">
                  <span class="shop-pay-icon">💵</span>
                  <span class="shop-pay-label">Cash</span>
                  ${lastMethod === "cash" ? `<span class="badge-last-used">LAST USED</span>` : ""}
                </button>
                <button type="button"
                        class="shop-pay-btn shop-pay-upi ${lastMethod === "upi" ? "last-used" : ""}"
                        data-shop-pay="upi"
                        ${cart.length === 0 ? "disabled" : ""}
                        title="Collect UPI & Complete Sale">
                  <span class="shop-pay-icon">📱</span>
                  <span class="shop-pay-label">UPI</span>
                  ${lastMethod === "upi" ? `<span class="badge-last-used">LAST USED</span>` : ""}
                </button>
                <button type="button"
                        class="shop-pay-btn shop-pay-card ${lastMethod === "card" ? "last-used" : ""}"
                        data-shop-pay="card"
                        ${cart.length === 0 ? "disabled" : ""}
                        title="Collect Card & Complete Sale">
                  <span class="shop-pay-icon">💳</span>
                  <span class="shop-pay-label">Card</span>
                  ${lastMethod === "card" ? `<span class="badge-last-used">LAST USED</span>` : ""}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function shopProductsView() {
  const products = state.shop.products || [];
  return `
    <section class="panel">
      <div class="section-title" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <h3>Shop Products & Inventory <span class="muted">(${products.length})</span></h3>
          <p class="muted">Manage shop items, inventory stock tracking, and pin favourite items to the Front-Desk Quick Grid.</p>
        </div>
        <button type="button" class="btn btn-primary" data-action="add-shop-product">+ Add Product</button>
      </div>

      ${products.length > 0 ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:40px">Order</th>
                <th style="width:50px">Quick</th>
                <th>Product Name</th>
                <th>SKU / Barcode</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${products.map((p, idx) => `
                <tr>
                  <td>
                    <div style="display:flex;gap:2px">
                      <button type="button" class="btn btn-ghost btn-xs" data-reorder-product="${esc(p.id)}" data-dir="up" ${idx === 0 ? "disabled" : ""} title="Move Up">▲</button>
                      <button type="button" class="btn btn-ghost btn-xs" data-reorder-product="${esc(p.id)}" data-dir="down" ${idx === products.length - 1 ? "disabled" : ""} title="Move Down">▼</button>
                    </div>
                  </td>
                  <td>
                    <button type="button" class="btn btn-ghost btn-xs shop-quick-toggle-star ${p.is_quick_item ? "active" : ""}"
                            data-toggle-quick-item="${esc(p.id)}"
                            title="${p.is_quick_item ? "Pinned to Quick Billing (Click to unpin)" : "Click to pin to Quick Billing"}">
                      ${p.is_quick_item ? "⭐" : "☆"}
                    </button>
                  </td>
                  <td><strong>${esc(p.name)}</strong></td>
                  <td><code style="font-size:12px">${esc(p.sku || "—")}</code></td>
                  <td><strong style="color:var(--accent)">${money(p.price_paise)}</strong></td>
                  <td>
                    ${p.stock !== null && p.stock !== undefined ? `
                      <span class="badge ${p.stock <= 0 ? "badge-overdue" : p.stock <= 5 ? "badge-late" : "paid"}">
                        ${p.stock <= 0 ? "Out of Stock" : `${p.stock} units`}
                      </span>
                    ` : `
                      <span class="muted" style="font-size:12px">Untracked</span>
                    `}
                  </td>
                  <td>
                    <div class="actions">
                      <button type="button" class="btn btn-ghost btn-sm" data-edit-shop-product="${esc(p.id)}">Edit</button>
                      <button type="button" class="btn btn-danger btn-sm" data-delete-shop-product="${esc(p.id)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty">
          <p>No products in your Gym Shop catalog yet.</p>
          <button type="button" class="btn btn-primary" data-action="add-shop-product" style="margin-top:10px">+ Add Your First Product</button>
        </div>
      `}
    </section>
  `;
}

function shopCollectionsView() {
  const col = state.shop.collections || {};
  const todayTotal = col.todayTotalPaise || 0;
  const todayCount = col.todayCount || 0;
  const monthTotal = col.monthTotalPaise || 0;
  const monthCount = col.monthCount || 0;
  const methods = col.paymentMethodBreakdown || [];
  const recentSales = col.recentSales || [];

  return `
    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Shop Collections & Revenue</h3>
          <p class="muted">Point-of-sale store revenue tracked completely isolated from gym membership dues.</p>
        </div>
      </div>

      <div class="metrics" style="margin-bottom:20px">
        <div class="metric">
          <label>TODAY'S SHOP REVENUE</label>
          <strong style="color:var(--accent)">${money(todayTotal)}</strong>
          <small>${todayCount} sale${todayCount === 1 ? '' : 's'} recorded today</small>
        </div>
        <div class="metric">
          <label>THIS MONTH'S SHOP REVENUE</label>
          <strong style="color:var(--accent)">${money(monthTotal)}</strong>
          <small>${monthCount} sale${monthCount === 1 ? '' : 's'} this month</small>
        </div>
      </div>

      <div class="section-title" style="margin-top:20px">
        <h4>Payment Method Breakdown (This Month)</h4>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:12px;margin-bottom:24px">
        ${["cash", "upi", "card"].map(m => {
          const row = methods.find(x => x.payment_method === m);
          const total = row ? row.total : 0;
          const count = row ? row.count : 0;
          const icons = { cash: "💵 Cash", upi: "📱 UPI", card: "💳 Card" };
          return `
            <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:12px 14px">
              <div style="font-weight:700;font-size:13px;color:var(--text)">${icons[m] || m}</div>
              <div style="font-size:18px;font-weight:800;color:var(--accent);margin-top:4px">${money(total)}</div>
              <div class="muted" style="font-size:11px">${count} transaction${count === 1 ? '' : 's'}</div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="section-title">
        <h4>Recent Shop Sales</h4>
      </div>
      ${recentSales.length > 0 ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Date & Time</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Billed By</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${recentSales.map(s => `
                <tr>
                  <td><strong>${esc(s.receipt_number)}</strong></td>
                  <td>${new Date(s.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "short", timeStyle: "short" })}</td>
                  <td>${esc(s.customer_name)}</td>
                  <td><strong style="color:var(--accent)">${money(s.total_paise)}</strong></td>
                  <td><span class="badge">${esc(s.payment_method.toUpperCase())}</span></td>
                  <td><span class="muted" style="font-size:12px">${esc(s.created_by)}</span></td>
                  <td>
                    <span class="badge ${s.status === "completed" ? "paid" : "badge-overdue"}">
                      ${s.status === "completed" ? "Completed" : "Undone / Cancelled"}
                    </span>
                  </td>
                  <td>
                    <button type="button" class="btn btn-ghost btn-xs" data-action="view-shop-receipt" data-sale-id="${esc(s.id)}">Receipt</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty">No sales recorded yet.</div>
      `}
    </section>
  `;
}

function openShopNumpadModal() {
  document.getElementById("shop-numpad-modal")?.remove();
  let currentAmountStr = "";

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop shop-numpad-backdrop";
  backdrop.id = "shop-numpad-modal";
  backdrop.innerHTML = `
    <div class="modal modal-sm shop-numpad-dialog" role="dialog" aria-modal="true" aria-label="Custom Amount Number Pad">
      <div class="modal-head">
        <h3>⚡ Custom Amount</h3>
        <button type="button" class="btn btn-ghost btn-sm" id="shop-numpad-close">✕</button>
      </div>
      <div class="modal-body" style="padding:16px">
        <div class="shop-numpad-display">
          <span class="shop-numpad-currency">₹</span>
          <span class="shop-numpad-val" id="shop-numpad-val">0</span>
        </div>
        <div class="field" style="margin-top:10px;margin-bottom:12px">
          <label style="font-size:11px">ITEM LABEL (OPTIONAL)</label>
          <input type="text" id="shop-numpad-label" placeholder="e.g. Towel, Cold drink, Day pass" maxlength="100" autocomplete="off">
        </div>
        <div class="shop-numpad-presets">
          <button type="button" class="shop-preset-chip" data-preset="10">+₹10</button>
          <button type="button" class="shop-preset-chip" data-preset="20">+₹20</button>
          <button type="button" class="shop-preset-chip" data-preset="50">+₹50</button>
          <button type="button" class="shop-preset-chip" data-preset="100">+₹100</button>
          <button type="button" class="shop-preset-chip" data-preset="200">+₹200</button>
          <button type="button" class="shop-preset-chip" data-preset="500">+₹500</button>
        </div>
        <div class="shop-numpad-keys">
          <button type="button" class="shop-key" data-key="1">1</button>
          <button type="button" class="shop-key" data-key="2">2</button>
          <button type="button" class="shop-key" data-key="3">3</button>
          <button type="button" class="shop-key" data-key="4">4</button>
          <button type="button" class="shop-key" data-key="5">5</button>
          <button type="button" class="shop-key" data-key="6">6</button>
          <button type="button" class="shop-key" data-key="7">7</button>
          <button type="button" class="shop-key" data-key="8">8</button>
          <button type="button" class="shop-key" data-key="9">9</button>
          <button type="button" class="shop-key shop-key-clear" data-key="C">C</button>
          <button type="button" class="shop-key" data-key="0">0</button>
          <button type="button" class="shop-key shop-key-backspace" data-key="back">⌫</button>
        </div>
        <div style="margin-top:16px;display:flex;flex-direction:column;gap:10px">
          <button type="button" class="btn btn-primary" id="shop-numpad-add-cart" style="width:100%;min-height:48px;font-weight:700">Add to Bill</button>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
            <button type="button" class="btn shop-pay-btn-cash btn-sm" id="shop-numpad-pay-cash" style="min-height:44px;font-weight:700">💵 Pay Cash</button>
            <button type="button" class="btn shop-pay-btn-upi btn-sm" id="shop-numpad-pay-upi" style="min-height:44px;font-weight:700">📱 Pay UPI</button>
            <button type="button" class="btn shop-pay-btn-card btn-sm" id="shop-numpad-pay-card" style="min-height:44px;font-weight:700">💳 Pay Card</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const displayEl = backdrop.querySelector("#shop-numpad-val");
  const labelEl = backdrop.querySelector("#shop-numpad-label");

  function updateDisplay() {
    displayEl.textContent = currentAmountStr || "0";
  }

  backdrop.querySelectorAll(".shop-key").forEach(btn => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.key;
      if (k === "C") {
        currentAmountStr = "";
      } else if (k === "back") {
        currentAmountStr = currentAmountStr.slice(0, -1);
      } else if (k) {
        if (currentAmountStr.length < 7) {
          currentAmountStr += k;
        }
      }
      updateDisplay();
    });
  });

  backdrop.querySelectorAll(".shop-preset-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const add = parseInt(btn.dataset.preset, 10) || 0;
      const current = parseInt(currentAmountStr, 10) || 0;
      currentAmountStr = String(current + add);
      updateDisplay();
    });
  });

  function getCustomItem() {
    const amountRupees = parseFloat(currentAmountStr);
    if (!amountRupees || isNaN(amountRupees) || amountRupees <= 0) {
      toast("Please enter a valid amount.", true);
      return null;
    }
    const label = (labelEl.value || "").trim() || "Custom Item";
    const amountPaise = Math.round(amountRupees * 100);
    return {
      id: null,
      name: label,
      price_paise: amountPaise,
      quantity: 1,
      stock: null,
      isCustom: true
    };
  }

  backdrop.querySelector("#shop-numpad-add-cart").addEventListener("click", () => {
    const item = getCustomItem();
    if (!item) return;
    state.shop.cart.push(item);
    backdrop.remove();
    renderPage();
  });

  ["cash", "upi", "card"].forEach(method => {
    backdrop.querySelector(`#shop-numpad-pay-${method}`).addEventListener("click", async () => {
      const item = getCustomItem();
      if (!item) return;
      state.shop.cart.push(item);
      backdrop.remove();
      await executeShopSale(method);
    });
  });

  backdrop.querySelector("#shop-numpad-close").addEventListener("click", () => backdrop.remove());
  backdrop.addEventListener("click", e => {
    if (e.target === backdrop) backdrop.remove();
  });
}

async function executeShopSale(paymentMethod) {
  if (state.shop.isSubmitting) return;
  const cart = state.shop.cart || [];
  if (cart.length === 0) {
    toast("Bill is empty. Add items or a custom amount first.", true);
    return;
  }

  state.shop.isSubmitting = true;
  document.querySelectorAll(".shop-pay-btn").forEach(b => b.disabled = true);

  const idempotencyKey = "idemp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  const payload = {
    payment_method: paymentMethod,
    member_id: state.shop.selectedMember?.id || null,
    customer_name: state.shop.selectedMember?.fullName || "Walk-in Customer",
    idempotency_key: idempotencyKey,
    items: cart.map(it => ({
      product_id: it.id || null,
      product_name: it.name,
      quantity: it.quantity,
      unit_price_paise: it.price_paise,
      custom_label: it.isCustom ? it.name : null
    }))
  };

  try {
    const res = await api("/api/shop/sales", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    if (res && res.ok) {
      state.shop.lastPaymentMethod = paymentMethod;
      if (!state.shop.billing) state.shop.billing = {};
      state.shop.billing.todayTotalPaise = (state.shop.billing.todayTotalPaise || 0) + res.sale.total_paise;
      state.shop.billing.todaySalesCount = (state.shop.billing.todaySalesCount || 0) + 1;

      for (const item of cart) {
        if (item.id) {
          const p = (state.shop.billing?.allProducts || []).find(x => x.id === item.id);
          if (p && p.stock !== null && p.stock !== undefined) {
            p.stock = Math.max(0, p.stock - item.quantity);
          }
          const q = (state.shop.billing?.quickItems || []).find(x => x.id === item.id);
          if (q && q.stock !== null && q.stock !== undefined) {
            q.stock = Math.max(0, q.stock - item.quantity);
          }
        }
      }

      state.shop.cart = [];
      state.shop.selectedMember = null;
      state.shop.lastSale = res.sale;

      startShopUndoTimer(res.sale);
      renderPage();

      openShopReceiptModal(res.sale, res.items, {
        name: state.user?.gymName || "Gym",
        phone: state.user?.phone || ""
      });
    }
  } catch (err) {
    toast(err.message || "Failed to process sale.", true);
  } finally {
    setTimeout(() => {
      state.shop.isSubmitting = false;
      document.querySelectorAll(".shop-pay-btn").forEach(b => {
        b.disabled = state.shop.cart.length === 0;
      });
    }, 1000);
  }
}

function startShopUndoTimer(sale) {
  if (state.shop.undoTimer) clearInterval(state.shop.undoTimer);
  state.shop.undoSecondsLeft = 10;
  state.shop.lastSale = sale;

  state.shop.undoTimer = setInterval(() => {
    state.shop.undoSecondsLeft--;
    const secEl = document.getElementById("shop-undo-seconds");
    const progEl = document.getElementById("shop-undo-progress");
    if (secEl) secEl.textContent = `${state.shop.undoSecondsLeft}s`;
    if (progEl) progEl.style.width = `${Math.max(0, (state.shop.undoSecondsLeft / 10) * 100)}%`;

    if (state.shop.undoSecondsLeft <= 0) {
      clearInterval(state.shop.undoTimer);
      state.shop.undoTimer = null;
      state.shop.lastSale = null;
      document.getElementById("shop-undo-banner")?.remove();
    }
  }, 1000);
}

function openShopReceiptModal(sale, items, gym) {
  document.getElementById("shop-receipt-modal")?.remove();

  const lines = (items || []).map(it => `
    <tr>
      <td style="padding:6px 0;border-bottom:1px solid #eee;font-size:13px">${esc(it.product_name)}</td>
      <td style="padding:6px 0;border-bottom:1px solid #eee;text-align:center;font-size:13px">${it.quantity}</td>
      <td style="padding:6px 0;border-bottom:1px solid #eee;text-align:right;font-size:13px">${money(it.unit_price_paise)}</td>
      <td style="padding:6px 0;border-bottom:1px solid #eee;text-align:right;font-weight:700;font-size:13px">${money(it.total_paise)}</td>
    </tr>
  `).join("");

  const formattedDate = new Date(sale.created_at).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short"
  });

  const waText = encodeURIComponent(
    `*${gym?.name || "Gym"} — Shop Receipt*\n` +
    `Receipt: ${sale.receipt_number}\n` +
    `Date: ${formattedDate}\n` +
    `Customer: ${sale.customer_name}\n` +
    `--------------------------\n` +
    (items || []).map(it => `${it.product_name} x${it.quantity} = ₹${(it.total_paise / 100).toFixed(2)}`).join("\n") +
    `\n--------------------------\n` +
    `*Total Paid: ₹${(sale.total_paise / 100).toFixed(2)}* (${sale.payment_method.toUpperCase()})\n` +
    `Thank you for your purchase!`
  );

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop shop-receipt-backdrop";
  backdrop.id = "shop-receipt-modal";
  backdrop.innerHTML = `
    <div class="modal modal-md shop-receipt-dialog" role="dialog" aria-modal="true" aria-label="Shop Receipt">
      <div class="modal-head" style="border-bottom:none;padding-bottom:0">
        <h3>🧾 Receipt ${esc(sale.receipt_number)}</h3>
        <button type="button" class="btn btn-ghost btn-sm" id="shop-receipt-close">✕</button>
      </div>
      <div class="modal-body" style="padding:16px 20px">
        <div class="shop-printable-receipt" id="shop-printable-receipt" style="background:#fff;color:#111;padding:20px;border-radius:10px;font-family:'Courier New', monospace;box-shadow:0 2px 10px rgba(0,0,0,0.1)">
          <div style="text-align:center;border-bottom:2px dashed #bbb;padding-bottom:12px;margin-bottom:12px">
            <h3 style="margin:0 0 4px;font-size:18px;color:#000;font-family:sans-serif">${esc(gym?.name || "GYM SHOP")}</h3>
            <div style="font-size:11px;color:#555">${esc(gym?.address || "")} ${gym?.phone ? `· Ph: ${esc(gym.phone)}` : ""}</div>
            <div style="font-size:13px;font-weight:700;margin-top:6px;color:#000">TAX INVOICE / RECEIPT</div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
            <span>Receipt: <strong>${esc(sale.receipt_number)}</strong></span>
            <span>Date: ${formattedDate}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:12px">
            <span>Customer: <strong>${esc(sale.customer_name)}</strong></span>
            <span>Mode: <strong>${esc(sale.payment_method.toUpperCase())}</strong></span>
          </div>
          <table style="width:100%;border-collapse:collapse;margin-bottom:14px">
            <thead>
              <tr style="border-bottom:2px solid #000;font-size:12px">
                <th style="text-align:left;padding-bottom:4px">Item</th>
                <th style="text-align:center;padding-bottom:4px">Qty</th>
                <th style="text-align:right;padding-bottom:4px">Rate</th>
                <th style="text-align:right;padding-bottom:4px">Total</th>
              </tr>
            </thead>
            <tbody>
              ${lines}
            </tbody>
          </table>
          <div style="border-top:2px dashed #000;padding-top:10px;display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:15px;font-weight:700">GRAND TOTAL</span>
            <span style="font-size:18px;font-weight:900;color:#000">${money(sale.total_paise)}</span>
          </div>
          <div style="text-align:center;margin-top:14px;font-size:11px;color:#666">
            Thank you for working out with us!
          </div>
        </div>

        <div class="shop-receipt-controls" style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
          <button type="button" class="btn btn-primary" id="shop-receipt-print" style="flex:1;min-height:44px;font-weight:700">
            🖨️ Print Receipt
          </button>
          <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-green" style="flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;font-weight:700;text-decoration:none">
            💬 WhatsApp
          </a>
          <button type="button" class="btn btn-ghost" id="shop-receipt-skip" style="width:100%;min-height:44px">
            Skip Receipt · Next Customer
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  backdrop.querySelector("#shop-receipt-print").addEventListener("click", () => {
    const printContent = backdrop.querySelector("#shop-printable-receipt").innerHTML;
    const printWindow = window.open("", "_blank", "width=450,height=600");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt ${sale.receipt_number}</title>
            <style>
              body { font-family: 'Courier New', monospace; padding: 20px; color: #000; margin: 0; }
              table { width: 100%; border-collapse: collapse; }
              @media print { body { padding: 0; } }
            </style>
          </head>
          <body>
            ${printContent}
            <script>
              window.onload = function() { window.print(); setTimeout(function() { window.close(); }, 500); };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } else {
      window.print();
    }
  });

  const closeReceipt = () => backdrop.remove();
  backdrop.querySelector("#shop-receipt-close").addEventListener("click", closeReceipt);
  backdrop.querySelector("#shop-receipt-skip").addEventListener("click", closeReceipt);
  backdrop.addEventListener("click", e => {
    if (e.target === backdrop) closeReceipt();
  });
}

function initShopHandlers() {
  initShopScanner();

  const searchInput = document.getElementById("shop-product-filter");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.shop.filterQuery = searchInput.value;
      renderPage();
      const newInp = document.getElementById("shop-product-filter");
      if (newInp) {
        newInp.focus();
        newInp.setSelectionRange(newInp.value.length, newInp.value.length);
      }
    });
  }

  const clearFilterBtn = document.getElementById("shop-clear-filter");
  if (clearFilterBtn) {
    clearFilterBtn.addEventListener("click", () => {
      state.shop.filterQuery = "";
      renderPage();
    });
  }

  const memberSearchInput = document.getElementById("shop-member-search-input");
  const memberDropdown = document.getElementById("shop-member-search-dropdown");
  if (memberSearchInput && memberDropdown) {
    let shopSearchTimer = null;
    memberSearchInput.addEventListener("input", () => {
      clearTimeout(shopSearchTimer);
      const q = memberSearchInput.value.trim();
      if (!q) {
        memberDropdown.innerHTML = "";
        return;
      }
      shopSearchTimer = setTimeout(async () => {
        try {
          const res = await api(`/api/members/quick-search?q=${encodeURIComponent(q)}`);
          const matches = res.items || [];
          if (matches.length > 0) {
            memberDropdown.innerHTML = matches.map(m => `
              <div class="shop-member-option" data-select-member-id="${esc(m.id)}">
                <strong>${esc(m.name)}</strong>
                <span class="muted" style="font-size:11px">(${esc(m.phoneMasked || m.phone)}) · ID: ${esc(m.memberId)} · ${esc(m.planStatusLabel || m.planStatus)}</span>
              </div>
            `).join("");
          } else {
            memberDropdown.innerHTML = `<div class="muted" style="padding:8px 10px;font-size:12px">${esc(t("quick_search.no_results", "No members found"))}</div>`;
          }
        } catch (err) {
          console.warn("Shop quick search error:", err);
        }
      }, 200);
    });
  }
}

function initShopScanner() {
  if (_shopScannerBound) return;
  _shopScannerBound = true;

  window.addEventListener("keydown", e => {
    if (state.page !== "shop" || state.shop.activeTab !== "billing") return;

    if (document.activeElement && document.activeElement.tagName === "INPUT" && document.activeElement.id !== "shop-product-filter") {
      return;
    }

    const now = Date.now();
    if (now - _shopScannerLastTime > 100) {
      _shopScannerBuffer = "";
    }
    _shopScannerLastTime = now;

    if (e.key === "Enter") {
      const scannedCode = _shopScannerBuffer.trim();
      if (scannedCode.length >= 2) {
        e.preventDefault();
        const p = (state.shop.billing?.allProducts || []).find(x =>
          (x.sku && x.sku.toLowerCase() === scannedCode.toLowerCase()) ||
          (x.id && x.id.toLowerCase() === scannedCode.toLowerCase())
        );
        if (p) {
          addShopItemToCart(p);
          toast(`⚡ Scanned: ${p.name}`);
        } else {
          toast(`SKU "${scannedCode}" not found in shop.`, true);
        }
        _shopScannerBuffer = "";
      }
    } else if (e.key.length === 1) {
      _shopScannerBuffer += e.key;
    }
  });
}

function addShopItemToCart(product) {
  const cart = state.shop.cart || [];
  const existing = cart.find(c => c.id === product.id);

  if (product.stock !== null && product.stock !== undefined) {
    const curQty = existing ? existing.quantity : 0;
    if (curQty + 1 > product.stock) {
      toast(`⚠️ Only ${product.stock} units available in stock for ${product.name}.`, true);
      return;
    }
  }

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price_paise: product.price_paise,
      quantity: 1,
      stock: product.stock,
      sku: product.sku
    });
  }
  state.shop.cart = cart;
  renderPage();
}

function decrementShopItem(productId) {
  const cart = state.shop.cart || [];
  const idx = cart.findIndex(c => c.id === productId);
  if (idx >= 0) {
    if (cart[idx].quantity > 1) {
      cart[idx].quantity--;
    } else {
      cart.splice(idx, 1);
    }
    state.shop.cart = cart;
    renderPage();
  }
}

async function undoShopSale(saleId) {
  try {
    const res = await api(`/api/shop/sales/${saleId}/undo`, { method: "POST" });
    if (res && res.ok) {
      if (state.shop.undoTimer) clearInterval(state.shop.undoTimer);
      state.shop.undoTimer = null;
      if (state.shop.lastSale && state.shop.lastSale.id === saleId) {
        if (state.shop.billing) {
          state.shop.billing.todayTotalPaise = Math.max(0, (state.shop.billing.todayTotalPaise || 0) - state.shop.lastSale.total_paise);
          state.shop.billing.todaySalesCount = Math.max(0, (state.shop.billing.todaySalesCount || 0) - 1);
        }
      }
      state.shop.lastSale = null;
      state.shop.undoSecondsLeft = 0;
      toast(`Sale ${res.receiptNumber || ""} undone. Stock restored.`);
      const freshBilling = await api("/api/shop/billing").catch(() => null);
      if (freshBilling && freshBilling.ok) state.shop.billing = freshBilling;
      renderPage();
    }
  } catch (err) {
    toast(err.message || "Failed to undo sale.", true);
  }
}

function openShopProductModal(product = null) {
  const isEdit = !!product;
  const modal = openModal(
    isEdit ? "Edit Shop Product" : "Add New Shop Product",
    [
      { name: "name", label: "PRODUCT NAME", value: product?.name || "", required: true, span: true, placeholder: "e.g. Optimum Nutrition Whey 1kg, Water Bottle" },
      { name: "sku", label: "SKU / BARCODE (OPTIONAL)", value: product?.sku || "", required: false, placeholder: "e.g. 8901234567890" },
      { name: "price_rupees", label: "PRICE (₹)", type: "number", min: 1, step: 0.01, value: product ? (product.price_paise / 100) : "", required: true },
      { name: "stock", label: "INITIAL STOCK (EMPTY FOR UNTRACKED)", type: "number", min: 0, step: 1, value: (product && product.stock !== null && product.stock !== undefined) ? product.stock : "", required: false },
      { name: "is_quick_item", label: "SHOW IN QUICK ITEM BUTTONS ON FRONT DESK", type: "checkbox", checked: product ? !!product.is_quick_item : true, span: true }
    ],
    isEdit ? "Save Changes" : "Create Product"
  );

  modal.form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const fd = new FormData(modal.form);
    const priceRupees = parseFloat(fd.get("price_rupees"));
    if (isNaN(priceRupees) || priceRupees <= 0) {
      toast("Please enter a valid price.", true);
      return;
    }
    const stockVal = fd.get("stock");
    const payload = {
      id: product?.id || undefined,
      name: fd.get("name"),
      sku: fd.get("sku") || null,
      price_paise: Math.round(priceRupees * 100),
      stock: (stockVal !== "" && stockVal !== null && stockVal !== undefined) ? parseInt(stockVal, 10) : null,
      is_quick_item: fd.get("is_quick_item") === "on" ? 1 : 0
    };

    try {
      const res = await api("/api/shop/products", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      if (res && res.ok) {
        modal.root.remove();
        toast(isEdit ? "Product updated." : "Product added to catalog.");
        const [prodRes, billRes] = await Promise.all([
          api("/api/shop/products").catch(() => null),
          api("/api/shop/billing").catch(() => null)
        ]);
        if (prodRes && prodRes.ok) state.shop.products = prodRes.products;
        if (billRes && billRes.ok) state.shop.billing = billRes;
        renderPage();
      }
    } catch (err) {
      toast(err.message || "Failed to save product.", true);
    }
  });
}

async function toggleShopQuickItem(productId) {
  const p = (state.shop.products || []).find(x => x.id === productId);
  if (!p) return;
  const newQuick = p.is_quick_item ? 0 : 1;
  try {
    await api("/api/shop/products", {
      method: "POST",
      body: JSON.stringify({
        id: p.id,
        name: p.name,
        sku: p.sku,
        price_paise: p.price_paise,
        stock: p.stock,
        is_quick_item: newQuick
      })
    });
    p.is_quick_item = newQuick;
    const billRes = await api("/api/shop/billing").catch(() => null);
    if (billRes && billRes.ok) state.shop.billing = billRes;
    renderPage();
    toast(newQuick ? "Pinned to Quick Billing." : "Unpinned from Quick Billing.");
  } catch (err) {
    toast(err.message || "Failed to update product.", true);
  }
}

async function reorderShopProduct(productId, direction) {
  const prods = [...(state.shop.products || [])];
  const idx = prods.findIndex(x => x.id === productId);
  if (idx < 0) return;
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= prods.length) return;

  const temp = prods[idx];
  prods[idx] = prods[targetIdx];
  prods[targetIdx] = temp;

  state.shop.products = prods;
  renderPage();

  try {
    await api("/api/shop/products/reorder", {
      method: "POST",
      body: JSON.stringify({
        items: prods.map(p => ({ id: p.id, is_quick_item: p.is_quick_item }))
      })
    });
    const billRes = await api("/api/shop/billing").catch(() => null);
    if (billRes && billRes.ok) state.shop.billing = billRes;
  } catch (err) {
    toast(err.message || "Failed to save order.", true);
  }
}

async function deleteShopProduct(productId) {
  const p = (state.shop.products || []).find(x => x.id === productId);
  if (!confirm(`Are you sure you want to delete "${p?.name || 'this product'}"?`)) return;
  try {
    await api("/api/shop/products/delete", {
      method: "POST",
      body: JSON.stringify({ id: productId })
    });
    toast("Product deleted.");
    const [prodRes, billRes] = await Promise.all([
      api("/api/shop/products").catch(() => null),
      api("/api/shop/billing").catch(() => null)
    ]);
    if (prodRes && prodRes.ok) state.shop.products = prodRes.products;
    if (billRes && billRes.ok) state.shop.billing = billRes;
    renderPage();
  } catch (err) {
    toast(err.message || "Failed to delete product.", true);
  }
}

function memberHistoryPage() {
  const items = state.historyResults;
  return `
    ${pageHead("Member history lookup","Find prior GymLedger membership records by exact phone number. Results are shown only where the member opted in to history sharing.")}
    <section class="panel">
      <div class="section-title"><div><h3>Search across participating gyms</h3><p class="muted">Enter a phone number to find shareable prior memberships. Searches are logged and rate-limited.</p></div></div>
      <form id="history-search-form" class="form-grid">
        <div class="field span-2"><label>MEMBER PHONE NUMBER</label><input name="phone" type="tel" inputmode="tel" autocomplete="off" required minlength="10" maxlength="24" placeholder="e.g. 9876543210"></div>
        <div class="actions span-2"><button class="btn btn-primary" type="submit">Search history ↗</button></div>
      </form>
      <p class="muted" style="font-size:11px;margin-top:12px">Privacy: only exact phone matches from other gyms with recorded sharing consent are returned. If no results appear, the member may not exist in participating gyms or may not have opted in.</p>
    </section>
    ${items===null?"":items.length?`
      <section class="panel">
        <div class="section-title"><h3>Shareable membership records</h3><span class="muted">${items.length} found</span></div>
        <div class="table-wrap"><table><thead><tr><th>Member</th><th>Previous gym</th><th>Plan</th><th>Membership dates</th><th>Status</th><th>Recorded fees</th><th>Visits</th></tr></thead><tbody>${items.map(m=>`<tr><td><strong>${esc(m.full_name)}</strong></td><td>${esc(m.old_gym_name)}</td><td>${esc(m.plan_name||"—")}</td><td>${esc(m.start_date)} – ${esc(m.end_date)}</td><td><span class="badge ${m.status==="expired"?"expired":""}">${esc(m.status)}</span></td><td>${money(m.total_paid_paise)}</td><td>${Number(m.attendance_count)||0}</td></tr>`).join("")}</tbody></table></div>
      </section>
    `:`<section class="panel"><div class="empty">No shareable history found for that number. No private or non-consenting records are disclosed.</div></section>`}
  `;
}

/**
 * Shared PricingPlans component (Single Source of Truth from public/pricing-plans.js).
 * Used on:
 * - Logged-in owner Subscription page (subscriptionPage)
 * - Public landing page #pricing section
 * - Public /pricing route (publicPricingPage)
 */
function renderPricingPlans(opts = {}) {
  const plans = Array.isArray(window.GYMLEDGER_PLANS) ? window.GYMLEDGER_PLANS : [];
  const isLoggedIn = Boolean(opts.isLoggedIn);
  const activePlanId = opts.activePlanId || null;
  const isActiveSubscription = Boolean(opts.isActiveSubscription);

  return `
    <div class="gl-c3-grid">
      ${plans.map((plan) => {
        const isCurrent = isLoggedIn && isActiveSubscription && activePlanId === plan.id;
        const btnLabel = isLoggedIn
          ? (isCurrent ? "Current plan" : "Upgrade")
          : "Start free trial";
        const btnAttrs = isLoggedIn
          ? (isCurrent
            ? `disabled aria-current="true"`
            : `data-action="subscribe-plan" data-gl-plan="${esc(plan.id)}"`)
          : `data-gl-plan="${esc(plan.id)}"`;

        return `
          <div class="gl-c3-card${plan.featured ? " pro" : ""}">
            <div class="gl-c3-card-tier">
              <span class="gl-c3-tier-name">${esc(plan.name)}</span>
              <span class="gl-c3-tier-badge ${esc(plan.badgeClass)}">${esc(plan.badgeText)}</span>
            </div>
            <div class="gl-c3-price-line${plan.featured ? " highlight" : ""}">
              ${esc(plan.price)} <span>${esc(plan.interval)}</span>
            </div>
            <p class="gl-c3-desc">${esc(plan.description)}</p>
            <button type="button" class="gl-c3-btn-select" ${btnAttrs}>
              ${esc(btnLabel)}
            </button>
            <div class="gl-c3-features-title">${esc(plan.featuresTitle)}</div>
            <ul class="gl-c3-features-list">
              ${plan.features.map((f) => `
                <li><span class="gl-c3-check">✓</span> ${f.strong ? `<strong>${esc(f.text)}</strong>` : `<span>${esc(f.text)}</span>`}</li>
              `).join("")}
            </ul>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function publicPricingPage() {
  return `
    <div class="site-shell">
      <header class="site-header" id="site-header" role="banner">
        <div class="site-header-inner">
          <a href="/" id="gl-slot" data-action="home" aria-label="GymLedger home" style="display:block;width:136px">
            <span class="gl-logo gl-live" role="img" aria-label="GymLedger logo">
              <i class="gl-layer gl-l"></i><i class="gl-layer gl-r"></i><i class="gl-layer gl-c"></i><i class="gl-layer gl-w"></i>
            </span>
          </a>
          <div class="site-header-right">
            <nav class="site-nav" aria-label="Main">
              <a href="/#how-it-works" class="site-nav-link">How It Works</a>
              <a href="/#qr-attendance" class="site-nav-link">QR Attendance</a>
              <a href="/#tv-checkin" class="site-nav-link">TV Kiosk</a>
              <a href="/pricing" class="site-nav-link active">Pricing</a>
              <a href="/#faq" class="site-nav-link">FAQ</a>
            </nav>
            <div class="site-header-actions">
              <a href="/login" class="btn btn-outline site-login-btn" data-action="login">Owner Login ↗</a>
              <button class="btn btn-primary site-trial-btn" data-action="request-account" data-gl-trial>Start Free Trial ↗</button>
            </div>
          </div>
        </div>
      </header>
      <main id="main-content">
        <section id="pricing" class="gl-public-pricing-section" aria-labelledby="public-pricing-heading" style="padding-top:48px">
          <div class="gl-sub-page-container">
            <div class="section-head" style="text-align:center;margin-bottom:28px">
              <h1 id="public-pricing-heading" style="font-size:clamp(28px,4vw,42px);margin:0 0 10px">Simple Pricing. 30-Day Free Trial.</h1>
              <p class="muted" style="max-width:620px;margin:0 auto">Start with 30 days free with every feature unlocked. No credit card required. Choose a plan when you're ready.</p>
            </div>
            ${renderPricingPlans({ isLoggedIn: false })}
            <div class="gl-c3-trust-bar">
              <div class="gl-c3-trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <span>256-bit SSL secured payments via Cashfree (UPI, Cards, NetBanking)</span>
              </div>
              <div class="gl-c3-trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                <span>Instant workspace activation upon payment</span>
              </div>
            </div>
          </div>
        </section>
      </main>
      ${siteFooter()}
    </div>
  `;
}

function subscriptionPage() {
  const sub = state.subscription || {};
  const status = sub.status || state.user?.subscriptionStatus || "trial";
  const daysLeft = Math.min(30, sub.daysLeft ?? state.user?.subscriptionDaysLeft ?? 30);
  const graceDaysLeft = sub.graceDaysLeft ?? state.user?.subscriptionGraceDaysLeft ?? 0;
  const isExpired = status === "expired";
  const isPastDue = status === "past_due";
  const isActive = status === "active";

  let statusTitle = "Active Free Trial";
  let statusColorClass = "green";
  let daysCountText = `${daysLeft} days remaining`;

  if (isActive) {
    statusTitle = "Pro Plan Active";
    statusColorClass = "green";
    daysCountText = `${daysLeft} days remaining`;
  } else if (isPastDue) {
    statusTitle = "Payment Past Due";
    statusColorClass = "orange";
    daysCountText = `${graceDaysLeft} days grace period`;
  } else if (isExpired) {
    statusTitle = "Subscription Expired";
    statusColorClass = "red";
    daysCountText = "Write access paused";
  } else {
    if (daysLeft <= 3) {
      statusColorClass = "red";
    } else if (daysLeft <= 7) {
      statusColorClass = "orange";
    } else {
      statusColorClass = "green";
    }
  }

  const validTillDate = new Date(Date.now() + daysLeft * 86400000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return `
    ${pageHead(t("subscription.page_title", "Subscription & Plan"), t("subscription.page_subtitle", "Manage your workspace license, active tier, and gym validity."))}

    <div class="gl-sub-page-container">

      <!-- 1. Apple Executive Frosted KPI Overview Bar -->
      <section class="gl-c3-kpi-bar" aria-label="Subscription summary">
        <div class="gl-c3-kpi-item">
          <div class="gl-c3-kpi-label">License Status</div>
          <div class="gl-c3-kpi-val ${statusColorClass}">
            <span>${isActive ? '★' : '🟢'}</span> ${esc(statusTitle)}
          </div>
          <div class="gl-c3-kpi-sub">${isExpired ? 'Please choose a plan to restore write access' : `Valid till ${validTillDate} (${esc(daysCountText)})`}</div>
        </div>

        <div class="gl-c3-kpi-item">
          <div class="gl-c3-kpi-label">Member Capacity</div>
          <div class="gl-c3-kpi-val green">Unlimited</div>
          <div class="gl-c3-kpi-sub">0 cap on active gym members</div>
        </div>

        <div class="gl-c3-kpi-item">
          <div class="gl-c3-kpi-label">Payment Security</div>
          <div class="gl-c3-kpi-val">Encrypted</div>
          <div class="gl-c3-kpi-sub">Cashfree 256-bit PCI-DSS (UPI & Cards)</div>
        </div>

        <div class="gl-c3-kpi-item">
          <div class="gl-c3-kpi-label">Promotional Voucher</div>
          <button type="button" class="gl-c3-promo-btn" data-action="open-claim-coupon">
            🎟️ Claim Coupon Code
          </button>
          <div class="gl-c3-kpi-sub">Apply partner or referral voucher</div>
        </div>
      </section>

      <!-- 2. Three Apple Executive Glass Cards Grid (Shared Component) -->
      ${renderPricingPlans({
        isLoggedIn: true,
        activePlanId: sub.plan || state.user?.subscriptionPlan || null,
        isActiveSubscription: isActive
      })}

      <!-- 3. Security & Trust Bar -->
      <div class="gl-c3-trust-bar">
        <div class="gl-c3-trust-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>256-bit SSL secured payments via Cashfree (UPI, Cards, NetBanking)</span>
        </div>
        <div class="gl-c3-trust-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          <span>Instant workspace activation upon payment</span>
        </div>
      </div>

      <!-- 4. FAQ Accordion -->
      <div class="gl-sub-faq-section" aria-label="Frequently Asked Questions">
        <details class="gl-sub-faq-item">
          <summary>What happens when my free trial period ends?</summary>
          <p>Your gym data remains 100% safe and accessible. You can view all member records and past receipts anytime. Adding new members and taking attendance will be paused until you choose a subscription plan.</p>
        </details>
        <details class="gl-sub-faq-item">
          <summary>Can I upgrade or change my plan later?</summary>
          <p>Yes, you can upgrade from Basic to Pro Annual or Premium Plus at any time. Any remaining days are automatically prorated towards your new plan.</p>
        </details>
        <details class="gl-sub-faq-item">
          <summary>Which payment methods are supported?</summary>
          <p>All major Indian payment methods are supported via Cashfree: Google Pay, PhonePe, Paytm, BHIM UPI, RuPay/Visa/Mastercard credit & debit cards, and Net Banking across all major banks.</p>
        </details>
      </div>

      <!-- 5. WhatsApp Concierge Help -->
      <div class="gl-sub-help-footer">
        <a href="https://wa.me/919999999999?text=Hello%20GymLedger%2C%20I%20need%20help%20with%20plans" target="_blank" rel="noopener noreferrer" class="gl-sub-whatsapp-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.52 3.48A11.93 11.93 0 0012.04 0C5.46 0 .11 5.35.11 11.93c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.9 11.9 0 005.74 1.47h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.46-8.41zM12.05 21.8c-1.8 0-3.56-.48-5.11-1.4l-.37-.22-3.74.98 1-3.65-.24-.38a9.92 9.92 0 01-1.52-5.2c0-5.48 4.46-9.94 9.95-9.94 2.65 0 5.15 1.03 7.03 2.91a9.88 9.88 0 012.91 7.03c0 5.48-4.46 9.94-9.91 9.94zm5.46-7.44c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.08-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.64-.93-2.25-.25-.6-.5-.51-.68-.52h-.58c-.2 0-.52.08-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.12-.27-.2-.57-.35z"/></svg>
          <span>Need help or custom pricing? Chat with us on WhatsApp</span>
        </a>
      </div>

    </div>
  `;
}

function openClaimCouponModal() {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-sm" role="dialog" aria-modal="true" aria-label="Claim Coupon">
      <div class="modal-head">
        <h3 style="color:var(--accent)">🎟️ Claim Subscription Coupon</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <p class="muted" style="margin:0 0 16px;font-size:12.5px;line-height:1.4">
          Enter your coupon or promo code below. Valid coupons immediately activate your plan with full access.
        </p>

        <div id="claim-coupon-error" style="display:none;margin-bottom:14px"></div>

        <form id="claim-coupon-form">
          <div class="field" style="margin-bottom:18px">
            <label for="claim-coupon-input">COUPON CODE *</label>
            <input 
              id="claim-coupon-input" 
              name="code" 
              type="text" 
              required 
              maxlength="32" 
              placeholder="e.g. GYM-PRO-30" 
              style="text-transform:uppercase;font-family:monospace;letter-spacing:1.5px;font-weight:700;font-size:15px;text-align:center" 
              autocomplete="off"
              autofocus
            >
          </div>

          <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-claim-coupon">Redeem Coupon</button>
          </div>
        </form>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  const form = $("#claim-coupon-form", back);
  const input = $("#claim-coupon-input", back);
  const errBox = $("#claim-coupon-error", back);
  const submitBtn = $("#btn-submit-claim-coupon", back);

  if (input) input.focus();

  form?.addEventListener("submit", async ev => {
    ev.preventDefault();
    const code = String(input?.value || "").trim().toUpperCase();
    if (!code) {
      if (errBox) {
        errBox.className = "alert alert-error";
        errBox.textContent = "Please enter a coupon code.";
        errBox.style.display = "block";
      }
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Redeeming...";
    if (errBox) errBox.style.display = "none";

    try {
      const res = await api("/api/coupons/claim", {
        method: "POST",
        body: JSON.stringify({ code })
      });

      back.remove();
      toast(res.message || "Coupon claimed successfully!");

      // Refresh user session & subscription status
      try {
        const me = await api("/api/auth/me");
        if (me?.user) state.user = me.user;
        const sub = await api("/api/subscription/status");
        if (sub?.ok) {
          state.subscription = sub;
          if (state.user) {
            state.user.subscriptionStatus = sub.status;
            state.user.subscriptionDaysLeft = sub.daysLeft;
            state.user.subscriptionGraceDaysLeft = sub.graceDaysLeft;
          }
        }
      } catch (refreshErr) {
        console.warn("Failed to refresh state after coupon claim:", refreshErr);
      }
      render();
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Redeem Coupon";
      const msg = err.message || "Failed to redeem coupon.";
      if (errBox) {
        errBox.className = "alert alert-error";
        errBox.textContent = msg;
        errBox.style.display = "block";
      }
      toast(msg, true);
    }
  });
}

function downloadImportTemplate() {
  const headers = "Full Name,Phone,Email,Status,Start Date,End Date,Gym Number,City\n";
  const rows = [
    "Rahul Sharma,9876543210,rahul@example.com,Active,2026-01-01,2026-12-31,0001,Jammu",
    "Priya Verma,9812345678,,Active,2026-02-15,2026-05-15,0002,Delhi",
    "Amit Singh,9765432109,,Expired,2025-10-01,2026-01-01,,Chandigarh"
  ].join("\n");
  const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gymledger_members_import_template.csv";
  a.click();
  URL.revokeObjectURL(url);
  toast("Sample import template downloaded.");
}

function openImportModal() {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal" role="dialog" aria-modal="true" aria-label="Import Data" style="width:min(100%,720px)">
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:20px">📥</span>
          <div>
            <h3 style="margin:0">Import Members &amp; Data Migration</h3>
            <p class="muted" style="margin:2px 0 0;font-size:11px">Transfer members from Excel, Google Sheets, or other gym management apps.</p>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>

      <div class="modal-scroll-body" style="padding:20px 24px">
        <!-- Quick Guidance / Template Bar -->
        <div style="display:flex;justify-content:space-between;align-items:center;background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:12px 16px;margin-bottom:18px;flex-wrap:wrap;gap:10px">
          <div>
            <strong style="font-size:13px;display:block">Need the standard spreadsheet format?</strong>
            <span class="muted" style="font-size:11px">Supports Name, Phone, Email, Dates, and Gym Numbers.</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-dl-template" style="display:inline-flex;align-items:center;gap:6px">
              📄 Download Sample CSV
            </button>
            <a href="https://wa.me/919999999999?text=Hi%20GymLedger%2C%20I%20want%20to%20migrate%20my%20data%20from%20another%20gym%20app.%20Please%20help." target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm" style="color:#25d366;border-color:rgba(37,211,102,0.3);text-decoration:none">
              💬 Free WhatsApp Help
            </a>
          </div>
        </div>

        <!-- Drag & Drop Upload Zone -->
        <div id="import-dropzone" style="border:2px dashed var(--border-strong, #2c4433);background:var(--surface);border-radius:16px;padding:32px 20px;text-align:center;cursor:pointer;transition:all 0.2s ease;margin-bottom:18px">
          <input type="file" id="import-file-input" accept=".csv,.tsv,.txt,.json" style="display:none">
          <div style="font-size:36px;margin-bottom:8px">📂</div>
          <strong style="font-size:15px;color:var(--text);display:block;margin-bottom:4px">Click to browse or drag &amp; drop your file</strong>
          <p class="muted" style="font-size:12px;margin:0">Supports CSV, Excel-exported CSV, TSV, or GymLedger JSON backup</p>
          <div style="margin-top:14px">
            <button type="button" class="btn btn-primary btn-sm" id="btn-browse-file">Browse File</button>
          </div>
        </div>

        <div id="import-status-msg" style="display:none;margin-bottom:16px"></div>

        <!-- Preview Container (Hidden initially until file parsed) -->
        <div id="import-preview-section" style="display:none">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="badge" id="preview-valid-count" style="background:rgba(61,220,132,0.15);color:#3ddc84;border-color:rgba(61,220,132,0.3)">0 ready to import</span>
              <span class="badge" id="preview-invalid-count" style="display:none;background:rgba(239,68,68,0.15);color:#ef4444;border-color:rgba(239,68,68,0.3)">0 skipped/invalid</span>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer;color:var(--text)">
              <input type="checkbox" id="chk-skip-duplicates" checked style="accent-color:#3ddc84">
              <span>Skip duplicate phone numbers</span>
            </label>
          </div>

          <!-- Preview Table -->
          <div class="table-wrap" style="max-height:220px;overflow-y:auto;border:1px solid var(--border);border-radius:12px;margin-bottom:18px">
            <table style="width:100%;font-size:12px;white-space:nowrap">
              <thead style="position:sticky;top:0;background:var(--surface-2);z-index:2">
                <tr>
                  <th style="padding:10px">#</th>
                  <th style="padding:10px">Name</th>
                  <th style="padding:10px">Phone</th>
                  <th style="padding:10px">Start Date</th>
                  <th style="padding:10px">Expiry Date</th>
                  <th style="padding:10px">Status</th>
                  <th style="padding:10px">Gym ID</th>
                </tr>
              </thead>
              <tbody id="import-preview-rows"></tbody>
            </table>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="modal-actions" style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:16px;margin-top:10px">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
          <button type="button" class="btn btn-primary" id="btn-start-import" disabled style="min-width:160px">
            Select a file first
          </button>
        </div>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });
  $("#btn-dl-template", back)?.addEventListener("click", downloadImportTemplate);

  const fileInput = $("#import-file-input", back);
  const dropzone = $("#import-dropzone", back);
  const browseBtn = $("#btn-browse-file", back);
  const previewSection = $("#import-preview-section", back);
  const previewRows = $("#import-preview-rows", back);
  const validBadge = $("#preview-valid-count", back);
  const invalidBadge = $("#preview-invalid-count", back);
  const statusMsg = $("#import-status-msg", back);
  const importBtn = $("#btn-start-import", back);
  const skipDuplicatesChk = $("#chk-skip-duplicates", back);

  browseBtn?.addEventListener("click", (e) => { e.stopPropagation(); fileInput?.click(); });
  dropzone?.addEventListener("click", () => fileInput?.click());

  dropzone?.addEventListener("dragover", e => {
    e.preventDefault();
    dropzone.style.borderColor = "#3ddc84";
    dropzone.style.background = "rgba(61,220,132,0.05)";
  });
  dropzone?.addEventListener("dragleave", e => {
    e.preventDefault();
    dropzone.style.borderColor = "";
    dropzone.style.background = "";
  });
  dropzone?.addEventListener("drop", e => {
    e.preventDefault();
    dropzone.style.borderColor = "";
    dropzone.style.background = "";
    if (e.dataTransfer?.files?.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  fileInput?.addEventListener("change", () => {
    if (fileInput.files?.length) {
      handleFile(fileInput.files[0]);
    }
  });

  let parsedMembers = [];

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      parseData(text, file.name);
    };
    reader.onerror = () => {
      showError("Failed to read file.");
    };
    reader.readAsText(file);
  }

  function showError(msg) {
    if (!statusMsg) return;
    statusMsg.className = "alert alert-error";
    statusMsg.textContent = msg;
    statusMsg.style.display = "block";
  }

  function parseData(text, filename) {
    statusMsg.style.display = "none";
    parsedMembers = [];

    // JSON file support
    if (filename.toLowerCase().endsWith(".json") || text.trim().startsWith("{") || text.trim().startsWith("[")) {
      try {
        const json = JSON.parse(text);
        const list = Array.isArray(json) ? json : (Array.isArray(json.members) ? json.members : []);
        if (!list.length) {
          showError("No members array found in this JSON file.");
          return;
        }
        for (const item of list) {
          parsedMembers.push({
            full_name: item.full_name || item.name || "",
            phone: item.phone || item.mobile || "",
            email: item.email || "",
            start_date: item.start_date || "",
            end_date: item.end_date || "",
            status: item.status || "active",
            gym_number: item.gym_number || item.member_number || item.member_code || "",
            city: item.city || item.address || "",
            notes: item.notes || ""
          });
        }
      } catch (err) {
        showError("Invalid JSON file: " + err.message);
        return;
      }
    } else {
      // CSV / TSV support
      parsedMembers = parseCsvText(text);
    }

    if (!parsedMembers.length) {
      showError("No member rows could be recognized in this file. Please check column headers.");
      return;
    }

    renderPreview();
  }

  function parseCsvText(csvText) {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) return [];

    // Detect delimiter: comma, semicolon, tab
    const firstLine = lines[0];
    let delimiter = ",";
    if ((firstLine.match(/\t/g) || []).length > (firstLine.match(/,/g) || []).length) delimiter = "\t";
    else if ((firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length) delimiter = ";";

    function splitRow(row) {
      const result = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < row.length; i++) {
        const char = row[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          result.push(current.trim().replace(/^["']|["']$/g, ""));
          current = "";
        } else {
          current += char;
        }
      }
      result.push(current.trim().replace(/^["']|["']$/g, ""));
      return result;
    }

    const headers = splitRow(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
    
    // Map headers
    const colMap = {};
    headers.forEach((h, idx) => {
      if (h.includes("name") || h.includes("member") || h === "naam" || h === "client") colMap.name = idx;
      else if (h.includes("phone") || h.includes("mobile") || h.includes("contact") || h.includes("cell") || h.includes("whatsapp") || h === "tel") colMap.phone = idx;
      else if (h.includes("email") || h.includes("mail")) colMap.email = idx;
      else if (h.includes("start") || h.includes("join") || h.includes("doj") || h === "from") colMap.startDate = idx;
      else if (h.includes("end") || h.includes("expiry") || h.includes("valid") || h === "to") colMap.endDate = idx;
      else if (h.includes("gymnum") || h.includes("memberid") || h.includes("membernum") || h.includes("rollno") || h === "id" || h === "code") colMap.gymNumber = idx;
      else if (h.includes("status")) colMap.status = idx;
      else if (h.includes("city") || h.includes("address") || h.includes("locality")) colMap.city = idx;
    });

    const parsed = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = splitRow(lines[i]);
      if (!cols || cols.length === 0 || (cols.length === 1 && !cols[0])) continue;

      const name = colMap.name !== undefined ? cols[colMap.name] : (cols[0] || "");
      const phone = colMap.phone !== undefined ? cols[colMap.phone] : (cols[1] || "");
      if (!name && !phone) continue;

      let startDate = colMap.startDate !== undefined ? cols[colMap.startDate] : "";
      let endDate = colMap.endDate !== undefined ? cols[colMap.endDate] : "";

      // Format Indian dates DD/MM/YYYY or DD-MM-YYYY to YYYY-MM-DD
      startDate = normalizeDateStr(startDate);
      endDate = normalizeDateStr(endDate);

      parsed.push({
        full_name: name,
        phone: phone,
        email: colMap.email !== undefined ? cols[colMap.email] : "",
        start_date: startDate,
        end_date: endDate,
        status: colMap.status !== undefined ? cols[colMap.status] : "active",
        gym_number: colMap.gymNumber !== undefined ? cols[colMap.gymNumber] : "",
        city: colMap.city !== undefined ? cols[colMap.city] : ""
      });
    }

    return parsed;
  }

  function normalizeDateStr(str) {
    if (!str) return "";
    str = String(str).trim();
    // Already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    // DD/MM/YYYY or DD-MM-YYYY
    const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      const day = dmy[1].padStart(2, "0");
      const month = dmy[2].padStart(2, "0");
      const year = dmy[3];
      return `${year}-${month}-${day}`;
    }
    return "";
  }

  function renderPreview() {
    let valid = 0;
    let invalid = 0;
    previewRows.innerHTML = "";

    parsedMembers.forEach((m, idx) => {
      const rawDigits = String(m.phone || "").replace(/\D/g, "");
      const isValid = (m.full_name && m.full_name.trim().length >= 2) && (rawDigits.length >= 10);
      if (isValid) valid++; else invalid++;

      if (idx < 15) {
        const tr = document.createElement("tr");
        tr.style.opacity = isValid ? "1" : "0.5";
        tr.innerHTML = `
          <td style="padding:8px 10px;color:var(--muted)">${idx + 1}</td>
          <td style="padding:8px 10px;font-weight:600;color:var(--text)">${esc(m.full_name || "—")}</td>
          <td style="padding:8px 10px;font-family:monospace">${esc(m.phone || "—")}</td>
          <td style="padding:8px 10px;color:var(--muted)">${esc(m.start_date || "Today")}</td>
          <td style="padding:8px 10px;color:var(--muted)">${esc(m.end_date || "+30 days")}</td>
          <td style="padding:8px 10px"><span class="badge ${m.status==='expired'?'expired':''}">${esc(m.status||"active")}</span></td>
          <td style="padding:8px 10px;font-family:monospace">${esc(m.gym_number || "Auto")}</td>
        `;
        previewRows.appendChild(tr);
      }
    });

    if (parsedMembers.length > 15) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="7" style="padding:10px;text-align:center;color:var(--muted);font-style:italic">… and ${parsedMembers.length - 15} more members</td>`;
      previewRows.appendChild(tr);
    }

    validBadge.textContent = `${valid} ready to import`;
    if (invalid > 0) {
      invalidBadge.textContent = `${invalid} invalid/skipped`;
      invalidBadge.style.display = "inline-flex";
    } else {
      invalidBadge.style.display = "none";
    }

    previewSection.style.display = "block";

    if (valid > 0) {
      importBtn.disabled = false;
      importBtn.textContent = `Import ${valid} Member${valid === 1 ? "" : "s"} Now 🚀`;
    } else {
      importBtn.disabled = true;
      importBtn.textContent = "No valid records to import";
    }
  }

  importBtn?.addEventListener("click", async () => {
    if (!parsedMembers.length) return;
    importBtn.disabled = true;
    importBtn.textContent = "Importing members...";

    try {
      const res = await api("/api/members/import", {
        method: "POST",
        body: JSON.stringify({
          members: parsedMembers,
          options: {
            skipDuplicates: !!skipDuplicatesChk?.checked
          }
        })
      });

      back.remove();
      toast(res.message || `Successfully imported ${res.importedCount || 0} members!`);

      // Refresh members directory & dashboard
      state.page = "members";
      await refreshPage();
    } catch (err) {
      importBtn.disabled = false;
      importBtn.textContent = "Try Again";
      showError(err.message || "Failed to import members.");
    }
  });
}

// ==========================================
// SCANNER SETUP & HARDWARE GUIDE
// ==========================================

function scannerSetupSection() {
  const isQrAuto = state.user?.checkinMode === "qr_auto";
  const chosenDevice = localStorage.getItem("gl_scanner_chosen_device") || "phone";
  const hasTestedScan = localStorage.getItem("gl_scanner_test_succeeded") === "true";
  const isReady = isQrAuto && !!chosenDevice && hasTestedScan;

  return `
    <section class="panel scanner-setup-panel" id="scanner-setup-panel" style="${isQrAuto ? '' : 'display:none;'}">
      <div class="section-title">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <h3 style="margin:0">${t("scanner_setup.title", "Scanner Setup & Hardware Guide")}</h3>
            <span class="badge" style="background:rgba(134,240,28,0.15);color:var(--accent,#86f01c);border-color:var(--accent,#86f01c)">QR Auto Mode</span>
          </div>
          <p class="muted" style="margin:4px 0 0">${t("scanner_setup.subtitle", "Step-by-step instructions, live hardware tests, and troubleshooting for entrance scanning.")}</p>
        </div>
      </div>

      <!-- Device Tabs Navigation -->
      <div style="margin-top:16px">
        <label style="font-size:11px;font-weight:700;display:block;margin-bottom:8px;letter-spacing:0.04em;text-transform:uppercase;color:var(--muted)">Select Entrance Device</label>
        <div class="scanner-tabs-bar" role="tablist">
          <button type="button" class="scanner-tab-btn ${chosenDevice === 'phone' ? 'active' : ''}" data-device-tab="phone" role="tab">
            <span>📱</span> Phone or Tablet (Camera)
          </button>
          <button type="button" class="scanner-tab-btn ${chosenDevice === 'laptop' ? 'active' : ''}" data-device-tab="laptop" role="tab">
            <span>💻</span> Laptop / PC Webcam
          </button>
          <button type="button" class="scanner-tab-btn ${chosenDevice === 'usb' ? 'active' : ''}" data-device-tab="usb" role="tab">
            <span>🔌</span> USB QR Scanner
          </button>
          <button type="button" class="scanner-tab-btn ${chosenDevice === 'kiosk' ? 'active' : ''}" data-device-tab="kiosk" role="tab">
            <span>🏛️</span> Entrance Kiosk Tablet
          </button>
        </div>
      </div>

      <!-- Tab Content: Phone / Tablet -->
      <div class="scanner-tab-pane ${chosenDevice === 'phone' ? 'active' : ''}" id="scanner-pane-phone">
        <ol class="scanner-step-list">
          <li class="scanner-step-item">
            <span class="scanner-step-num">1</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Open GymLedger in Chrome or Safari</div>
              <div class="scanner-step-desc">Open your gym dashboard on the phone or tablet via Google Chrome (Android) or Safari (iOS/iPadOS).</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">2</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Go to Scan Pass & Allow Camera</div>
              <div class="scanner-step-desc">Tap <strong>Scan Pass</strong> in the navigation menu. When prompted, tap <strong>Allow</strong> for camera access.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">3</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Add to Home Screen (Kiosk Mode)</div>
              <div class="scanner-step-desc">Tap browser menu (⋮ or Share) and select <strong>Add to Home Screen</strong> or <strong>Install App</strong> for full-screen view without browser address bars.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">4</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Mount at Reception Entrance</div>
              <div class="scanner-step-desc">Mount the phone/tablet securely on a stand or turnstile bracket at chest height (15–30 cm scan distance).</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">5</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Keep Plugged into Charger & Screen Awake</div>
              <div class="scanner-step-desc">Connect a continuous charger cable and set device auto-lock / sleep to <strong>Never</strong> in phone display settings.</div>
            </div>
          </li>
        </ol>
      </div>

      <!-- Tab Content: Laptop / PC Webcam -->
      <div class="scanner-tab-pane ${chosenDevice === 'laptop' ? 'active' : ''}" id="scanner-pane-laptop">
        <ol class="scanner-step-list">
          <li class="scanner-step-item">
            <span class="scanner-step-num">1</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Open Dashboard over HTTPS</div>
              <div class="scanner-step-desc">Open GymLedger on your reception desktop or laptop in Chrome, Edge, or Firefox. Secure HTTPS connection is required for webcam access.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">2</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Open Scan Pass & Allow Webcam</div>
              <div class="scanner-step-desc">Click <strong>Scan Pass</strong> in the left sidebar and click <strong>Allow</strong> when your browser prompts to use your camera.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">3</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Position Webcam Facing Members</div>
              <div class="scanner-step-desc">Angle your external USB webcam or laptop camera towards arriving members. Press <code>F11</code> for distraction-free full screen.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">4</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Keep Browser Tab Open</div>
              <div class="scanner-step-desc">Leave the Scan Pass tab open during peak arrival hours so member check-ins and check-outs are recorded hands-free.</div>
            </div>
          </li>
        </ol>
      </div>

      <!-- Tab Content: USB QR Scanner -->
      <div class="scanner-tab-pane ${chosenDevice === 'usb' ? 'active' : ''}" id="scanner-pane-usb">
        <ol class="scanner-step-list">
          <li class="scanner-step-item">
            <span class="scanner-step-num">1</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Get a 2D / QR Barcode Scanner (₹1,500 – ₹4,000)</div>
              <div class="scanner-step-desc">Ensure the hardware scanner explicitly supports <strong>2D QR codes</strong> (standard 1D laser barcode readers cannot read smartphone QR codes). Available on Amazon or local computer markets for ₹1,500 to ₹4,000.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">2</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Plug into USB Port (Acts as Keyboard)</div>
              <div class="scanner-step-desc">Connect the scanner via USB. It works plug-and-play as an automatic keyboard input without installing any drivers.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">3</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Configure Suffix Enter</div>
              <div class="scanner-step-desc">From the scanner's printed manual, scan the <strong>"Add Enter (CR/LF) Suffix"</strong> barcode so the scanner automatically presses Enter after each barcode.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">4</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Keep Search / Scan Input Box Focused</div>
              <div class="scanner-step-desc">Click inside the scan box on the Scan Pass screen. Since the scanner types into whatever has focus, keep this box active.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">5</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Use English Keyboard Layout</div>
              <div class="scanner-step-desc">Ensure your computer's OS language is set to English (US / India) so scanned alphanumeric codes match accurately.</div>
            </div>
          </li>
        </ol>
      </div>

      <!-- Tab Content: Entrance Kiosk Tablet -->
      <div class="scanner-tab-pane ${chosenDevice === 'kiosk' ? 'active' : ''}" id="scanner-pane-kiosk">
        <ol class="scanner-step-list">
          <li class="scanner-step-item">
            <span class="scanner-step-num">1</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Mount Tablet at Entrance</div>
              <div class="scanner-step-desc">Mount an iPad or Android tablet at the entrance on a locked stand or wall enclosure at eye/chest level.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">2</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Log in with Receptionist Account (Never Owner)</div>
              <div class="scanner-step-desc">Always sign in with a dedicated <strong>receptionist / kiosk staff account</strong>. Never use the gym owner master account on an unattended kiosk tablet.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">3</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">Enable Guided Access / Screen Pinning</div>
              <div class="scanner-step-desc">Lock the tablet to GymLedger: Use <strong>Guided Access</strong> on iPad (Triple-click power button) or <strong>App Pinning</strong> on Android to prevent members from exiting the scanner.</div>
            </div>
          </li>
          <li class="scanner-step-item">
            <span class="scanner-step-num">4</span>
            <div class="scanner-step-body">
              <div class="scanner-step-title">High Brightness & Continuous Power</div>
              <div class="scanner-step-desc">Keep screen brightness set to 80%+ for rapid QR camera autofocus and maintain constant AC charging.</div>
            </div>
          </li>
        </ol>
      </div>

      <!-- Two-Column Hardware Checks (Camera Permission & USB Scanner Check) -->
      <div class="scanner-grid-two">
        <!-- Check 1: Camera Permission -->
        <div class="scanner-card">
          <div class="scanner-card-header">
            <span class="scanner-card-title">📹 Camera Permission Check</span>
            <span id="camera-perm-badge" class="badge">Checking...</span>
          </div>
          <p class="muted" style="font-size:12px;margin:0 0 12px">Verifies that this browser is permitted to access the camera hardware for pass scanning.</p>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button type="button" class="btn btn-ghost btn-sm" id="btn-check-camera-perm">Check Camera Access 🔄</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-camera-help">How to allow camera ▾</button>
          </div>
          <div id="camera-perm-help" style="display:none;margin-top:12px;padding:12px;background:var(--surface-1);border-radius:8px;font-size:12px;line-height:1.5;color:var(--muted)">
            <strong style="color:var(--text);display:block;margin-bottom:6px">How to unblock camera access:</strong>
            • <strong>Chrome / Edge:</strong> Click the padlock / settings icon next to <code>https://...</code> in the address bar → <em>Camera</em> → Select <em>Allow</em> → Reload page.<br>
            • <strong>Safari (iOS):</strong> Settings → Safari → Camera → Set to <em>Allow</em>.<br>
            • <strong>Permissions Blocked:</strong> If you previously clicked "Block", click the crossed camera icon in the URL bar to reset permission.
          </div>
        </div>

        <!-- Check 2: USB Scanner Live Check -->
        <div class="scanner-card">
          <div class="scanner-card-header">
            <span class="scanner-card-title">🔌 USB Scanner Live Check</span>
            <span id="usb-scanner-format-badge" class="badge">Awaiting scan</span>
          </div>
          <p class="muted" style="font-size:12px;margin:0 0 10px">Click into the box below and scan any member QR or barcode to verify keystrokes & formatting.</p>
          <input type="text" id="usb-scanner-live-input" class="input" placeholder="Scan anything now (click here to focus)..." style="width:100%;font-family:'DM Mono',monospace;font-size:13px;padding:8px 12px" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
          <div style="margin-top:10px;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px">
              <span class="muted">Raw received:</span> <strong id="usb-scanner-raw-text" class="mono-code" style="color:var(--accent,#86f01c)">—</strong>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-test-usb-scanned-code" style="display:none">Test in Dry Run ↗</button>
          </div>
        </div>
      </div>

      <!-- Test Scan Tool (Dry Run) -->
      <div class="test-scan-box" id="scanner-test-scan-container">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div>
            <div style="display:flex;align-items:center;gap:8px">
              <h4 style="margin:0;font-size:15px;color:var(--text)">🧪 Test Scan Tool</h4>
              <span class="test-scan-badge">⚠️ Dry Run (Non-mutating)</span>
            </div>
            <p class="muted" style="font-size:12px;margin:2px 0 0">Simulates pass resolution with live gym rules. <strong>Does NOT create attendance rows, change visit states, or alert members.</strong></p>
          </div>
        </div>

        <form id="scanner-test-scan-form" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px">
          <input type="text" id="scanner-test-code-input" class="input" placeholder="Enter member number e.g. 1001, token, or full /c/ URL..." style="flex:1 1 280px;font-family:'DM Mono',monospace;font-size:13px" required>
          <button type="submit" class="btn btn-primary" id="btn-run-test-scan" style="background:#f59e0b;color:#000;border:none;font-weight:700">Run Test Scan</button>
        </form>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
          <span class="muted" style="font-size:11px;align-self:center">Quick test codes:</span>
          <button type="button" class="btn btn-ghost btn-sm quick-test-chip" data-test-code="1001" style="font-size:11px;padding:3px 8px">Member #1001</button>
          <button type="button" class="btn btn-ghost btn-sm quick-test-chip" data-test-code="9999" style="font-size:11px;padding:3px 8px">Member #9999</button>
          <button type="button" class="btn btn-ghost btn-sm quick-test-chip" data-test-code="invalid_sample_code" style="font-size:11px;padding:3px 8px">Invalid Code</button>
        </div>

        <!-- Result Box -->
        <div id="scanner-test-result-box" style="display:none"></div>
      </div>

      <!-- Setup Checklist -->
      <div class="scanner-checklist-box">
        <h4 style="margin:0 0 12px;font-size:14px;color:var(--text)">📋 Setup Checklist</h4>
        <div class="scanner-checklist-item">
          <span>1. Hardware Entrance Device Chosen (<strong id="checklist-device-name">${chosenDevice ? chosenDevice.toUpperCase() : 'None'}</strong>)</span>
          <span class="scanner-status-pill ${chosenDevice ? 'done' : 'pending'}" id="checklist-device-pill">${chosenDevice ? 'Selected ✓' : 'Pending'}</span>
        </div>
        <div class="scanner-checklist-item">
          <span>2. Live Pass Dry-Run Test Succeeded</span>
          <span class="scanner-status-pill ${hasTestedScan ? 'done' : 'pending'}" id="checklist-test-pill">${hasTestedScan ? 'Verified ✓' : 'Pending'}</span>
        </div>
        <div class="scanner-checklist-item">
          <span>3. QR Auto Check-In Mode ON</span>
          <span class="scanner-status-pill ${isQrAuto ? 'done' : 'pending'}" id="checklist-mode-pill">${isQrAuto ? 'Active ✓' : 'Manual'}</span>
        </div>
        <div id="scanner-ready-status-container">
          ${isReady ? `
            <div class="scanner-ready-banner">
              <span style="font-size:24px">🎉</span>
              <div>
                <strong style="color:var(--accent,#86f01c);display:block;font-size:14px">Ready for Live Check-Ins!</strong>
                <span style="font-size:12px;color:var(--muted)">Your scanner setup is complete and passes are ready for arriving members.</span>
              </div>
            </div>
          ` : `
            <div style="margin-top:10px;font-size:12px;color:var(--muted)">
              Complete the checklist above to verify your gym entrance setup.
            </div>
          `}
        </div>
      </div>

      <!-- Troubleshooting Accordion -->
      <div class="scanner-troubleshoot-accordion">
        <div style="padding:12px 16px;background:rgba(255,255,255,0.02);border-bottom:1px solid var(--border);font-size:13px;font-weight:700;color:var(--text)">
          🔧 Troubleshooting & Common Issues
        </div>

        <details class="troubleshoot-item">
          <summary class="troubleshoot-summary">Camera not opening or shows black screen ▾</summary>
          <div class="troubleshoot-body">
            • <strong>HTTPS Required:</strong> Web browsers strictly restrict camera access to secure HTTPS origins (e.g. <code>https://gymledger.online</code>).<br>
            • <strong>Site Permissions:</strong> Click the padlock icon in the browser address bar → Permissions → Camera → Set to Allow.<br>
            • <strong>Hardware Lock:</strong> If another application (Zoom, Google Meet, Teams) is currently running and using the webcam, close it completely.
          </div>
        </details>

        <details class="troubleshoot-item">
          <summary class="troubleshoot-summary">QR pass not detected or slow to scan ▾</summary>
          <div class="troubleshoot-body">
            • <strong>Phone Screen Brightness:</strong> Request the member increase their phone screen brightness (≥ 70%). Dimmed mobile screens reflect light and prevent optical recognition.<br>
            • <strong>Optimal Distance:</strong> Hold the QR code approximately <strong>15–30 cm (6–12 inches)</strong> directly in front of the lens.<br>
            • <strong>Clean Camera Lens:</strong> Smudges or dust on the tablet/phone lens cause optical blur.<br>
            • <strong>Fees Due (Dimmed QR):</strong> If the member's portal QR pass looks greyed-out with a warning notice, their subscription fees are overdue. The pass will show "Subscription Due" upon scan.
          </div>
        </details>

        <details class="troubleshoot-item">
          <summary class="troubleshoot-summary">USB scanner types nothing ▾</summary>
          <div class="troubleshoot-body">
            • <strong>Focus the Input Box:</strong> USB barcode scanners act as a keyboard. Click into the scan/search input box on the Scan Pass screen so the cursor is actively blinking before scanning.<br>
            • <strong>Cable & Port Check:</strong> Verify the USB scanner cable is firmly inserted into a working USB 2.0/3.0 port and emits a beep when connected.
          </div>
        </details>

        <details class="troubleshoot-item">
          <summary class="troubleshoot-summary">USB scanner types strange symbols or doesn't submit ▾</summary>
          <div class="troubleshoot-body">
            • <strong>Keyboard Layout:</strong> Ensure your computer operating system's keyboard input language is set to <strong>English (US or India)</strong>.<br>
            • <strong>Configure Enter Suffix:</strong> Scan the "Add Enter (CR/LF)" barcode in your scanner's printed quick-start manual. Without this suffix, the scanner types the code but never triggers submission.
          </div>
        </details>

        <details class="troubleshoot-item">
          <summary class="troubleshoot-summary">Duplicate scan within 60 seconds ▾</summary>
          <div class="troubleshoot-body">
            • <strong>Protection Feature:</strong> GymLedger automatically ignores repeated scans within 60 seconds of a successful check-in. This protects against double-counting if a member taps twice or holds their pass in front of the scanner too long. This is normal and expected.
          </div>
        </details>

        <details class="troubleshoot-item">
          <summary class="troubleshoot-summary">Wrong check-in time or early auto check-out ▾</summary>
          <div class="troubleshoot-body">
            • <strong>Time Zone Check:</strong> Ensure your device's system clock is synchronized with <strong>Indian Standard Time (IST, GMT+5:30)</strong>. An incorrect system clock will cause misleading check-in timestamps.
          </div>
        </details>
      </div>
    </section>
  `;
}

function updateCameraPermBadge(permState) {
  const badge = document.getElementById("camera-perm-badge");
  const help = document.getElementById("camera-perm-help");
  if (!badge) return;

  if (permState === "granted") {
    badge.className = "badge";
    badge.style.background = "rgba(16,185,129,0.2)";
    badge.style.color = "#10b981";
    badge.style.borderColor = "#10b981";
    badge.textContent = "Allowed ✓";
    if (help) help.style.display = "none";
  } else if (permState === "denied") {
    badge.className = "badge";
    badge.style.background = "rgba(239,68,68,0.2)";
    badge.style.color = "#ef4444";
    badge.style.borderColor = "#ef4444";
    badge.textContent = "Blocked ✕";
    if (help) help.style.display = "block";
  } else {
    badge.className = "badge";
    badge.style.background = "rgba(245,158,11,0.2)";
    badge.style.color = "#f59e0b";
    badge.style.borderColor = "#f59e0b";
    badge.textContent = "Ask on First Use";
  }
}

async function checkScannerCameraPermission() {
  const badge = document.getElementById("camera-perm-badge");
  if (!badge) return;

  if (navigator.permissions && navigator.permissions.query) {
    try {
      const res = await navigator.permissions.query({ name: "camera" });
      updateCameraPermBadge(res.state);
      res.onchange = () => updateCameraPermBadge(res.state);
      return;
    } catch (e) {
      // Fallback below
    }
  }

  if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    badge.className = "badge";
    badge.style.background = "rgba(239,68,68,0.2)";
    badge.style.color = "#ef4444";
    badge.style.borderColor = "#ef4444";
    badge.textContent = "HTTPS Required ✕";
  } else {
    badge.className = "badge";
    badge.style.background = "rgba(245,158,11,0.2)";
    badge.style.color = "#f59e0b";
    badge.style.borderColor = "#f59e0b";
    badge.textContent = "Ask on First Use";
  }
}

function initScannerDeviceTabs() {
  const tabs = document.querySelectorAll(".scanner-tab-btn");
  tabs.forEach(tab => {
    tab.onclick = () => {
      const tabId = tab.getAttribute("data-device-tab");
      if (!tabId) return;

      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      document.querySelectorAll(".scanner-tab-pane").forEach(pane => {
        pane.classList.remove("active");
      });
      const activePane = document.getElementById(`scanner-pane-${tabId}`);
      if (activePane) activePane.classList.add("active");

      localStorage.setItem("gl_scanner_chosen_device", tabId);
      updateScannerChecklist();
    };
  });
}

function initUsbScannerCheck() {
  const input = document.getElementById("usb-scanner-live-input");
  const rawOutput = document.getElementById("usb-scanner-raw-text");
  const formatBadge = document.getElementById("usb-scanner-format-badge");
  const testBtn = document.getElementById("btn-test-usb-scanned-code");
  if (!input) return;

  const handleInput = () => {
    const raw = input.value;
    if (!raw) {
      if (rawOutput) rawOutput.textContent = "—";
      if (formatBadge) {
        formatBadge.textContent = "Awaiting scan";
        formatBadge.style.background = "";
        formatBadge.style.color = "";
        formatBadge.style.borderColor = "";
      }
      if (testBtn) testBtn.style.display = "none";
      return;
    }

    if (rawOutput) rawOutput.textContent = raw;

    let formatDesc = "Unrecognized Code";
    let badgeColor = "#f59e0b";
    let badgeBg = "rgba(245,158,11,0.2)";

    if (/^https?:\/\/[^\/]+\/c\/[a-f0-9]{32}/i.test(raw) || /^\/c\/[a-f0-9]{32}/i.test(raw)) {
      formatDesc = "Valid /c/ Pass URL ✓";
      badgeColor = "#10b981";
      badgeBg = "rgba(16,185,129,0.2)";
    } else if (/^[a-f0-9]{32}$/i.test(raw)) {
      formatDesc = "Valid 32-char Token ✓";
      badgeColor = "#10b981";
      badgeBg = "rgba(16,185,129,0.2)";
    } else if (/^\d{3,6}$/.test(raw)) {
      formatDesc = "Member ID #" + raw + " ✓";
      badgeColor = "#86f01c";
      badgeBg = "rgba(134,240,28,0.2)";
    }

    if (formatBadge) {
      formatBadge.textContent = formatDesc;
      formatBadge.style.background = badgeBg;
      formatBadge.style.color = badgeColor;
      formatBadge.style.borderColor = badgeColor;
    }

    if (testBtn) {
      testBtn.style.display = "inline-flex";
      testBtn.onclick = () => {
        const testInp = document.getElementById("scanner-test-code-input");
        const form = document.getElementById("scanner-test-scan-form");
        if (testInp && form) {
          testInp.value = raw;
          form.dispatchEvent(new Event("submit", { cancelable: true }));
          document.getElementById("scanner-test-scan-container")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };
    }
  };

  input.addEventListener("input", handleInput);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleInput();
      const testInp = document.getElementById("scanner-test-code-input");
      const form = document.getElementById("scanner-test-scan-form");
      if (testInp && form && input.value.trim()) {
        testInp.value = input.value.trim();
        form.dispatchEvent(new Event("submit", { cancelable: true }));
        document.getElementById("scanner-test-scan-container")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  });
}

function initScannerTestScanForm() {
  const form = document.getElementById("scanner-test-scan-form");
  const resultBox = document.getElementById("scanner-test-result-box");
  const testInput = document.getElementById("scanner-test-code-input");
  if (!form || !resultBox) return;

  document.querySelectorAll(".quick-test-chip").forEach(chip => {
    chip.onclick = () => {
      const code = chip.getAttribute("data-test-code");
      if (code && testInput) {
        testInput.value = code;
        form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    };
  });

  form.onsubmit = async (e) => {
    e.preventDefault();
    const rawVal = testInput?.value.trim();
    if (!rawVal) return;

    const btn = document.getElementById("btn-run-test-scan");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Simulating...";
    }

    resultBox.style.display = "block";
    resultBox.innerHTML = `
      <div style="padding:14px;background:var(--surface-1);border-radius:10px;text-align:center;color:var(--muted)">
        <span style="display:inline-block;animation:spin 1s linear infinite;font-size:20px;margin-bottom:6px">⏳</span>
        <div>Resolving pass with live rules (dry run)...</div>
      </div>
    `;

    try {
      let data;
      try {
        data = await api("/api/attendance/scan", {
          method: "POST",
          body: JSON.stringify({ code: rawVal, dry_run: true })
        });
      } catch (apiErr) {
        if (apiErr.data && (apiErr.data.dryRun || apiErr.data.test || apiErr.data.action)) {
          data = apiErr.data;
        } else {
          throw apiErr;
        }
      }

      const action = data.predictedAction || data.action || "unknown";
      let actionTitle = "WOULD CHECK IN";
      let actionColor = "#10b981";
      let actionBg = "rgba(16, 185, 129, 0.15)";
      let actionIcon = "✓";

      if (action === "would_check_out") {
        actionTitle = "WOULD CHECK OUT";
        actionColor = "#00d2ff";
        actionBg = "rgba(0, 210, 255, 0.15)";
        actionIcon = "↗";
      } else if (action === "due") {
        actionTitle = "SUBSCRIPTION DUE";
        actionColor = "#f59e0b";
        actionBg = "rgba(245, 158, 11, 0.15)";
        actionIcon = "⚠";
      } else if (action === "paused") {
        actionTitle = "MEMBERSHIP PAUSED";
        actionColor = "#f59e0b";
        actionBg = "rgba(245, 158, 11, 0.15)";
        actionIcon = "⏸";
      } else if (action === "duplicate") {
        actionTitle = "DUPLICATE SCAN (<60s)";
        actionColor = "#94a3b8";
        actionBg = "rgba(148, 163, 184, 0.15)";
        actionIcon = "ℹ";
      } else if (action === "completed") {
        actionTitle = "VISIT COMPLETED TODAY";
        actionColor = "#94a3b8";
        actionBg = "rgba(148, 163, 184, 0.15)";
        actionIcon = "✓";
      } else if (!data.ok) {
        actionTitle = "INVALID PASS / BLOCKED";
        actionColor = "#ef4444";
        actionBg = "rgba(239, 68, 68, 0.15)";
        actionIcon = "✕";
      }

      resultBox.innerHTML = `
        <div style="background:var(--surface-1);border:1px solid ${actionColor};border-radius:12px;padding:16px;margin-top:12px">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:${actionColor};background:${actionBg};border:1px solid ${actionColor};padding:4px 10px;border-radius:6px;text-transform:uppercase">
              ${actionIcon} ${actionTitle}
            </span>
            <span class="test-scan-badge">⚠️ TEST, nothing was recorded</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:10px;margin-bottom:10px">
            <div>
              <span class="muted" style="font-size:11px;display:block">Member Name</span>
              <strong style="font-size:14px;color:var(--text)">${esc(data.memberName || 'N/A')}</strong>
            </div>
            <div>
              <span class="muted" style="font-size:11px;display:block">Member ID / Code</span>
              <span class="mono-code" style="font-size:13px">${esc(data.memberCode ? '#' + data.memberCode : '—')}</span>
            </div>
            ${data.plan ? `
            <div>
              <span class="muted" style="font-size:11px;display:block">Membership Plan</span>
              <span style="font-size:13px;color:var(--accent,#86f01c);font-weight:600">${esc(data.plan)}</span>
            </div>` : ''}
          </div>

          <p style="margin:8px 0 0;font-size:12px;color:${actionColor};font-weight:600">
            ${esc(data.message || data.error || data.details || 'Test scan simulated.')}
          </p>
        </div>
      `;

      localStorage.setItem("gl_scanner_test_succeeded", "true");
      updateScannerChecklist();
    } catch (err) {
      resultBox.innerHTML = `
        <div style="background:var(--surface-1);border:1px solid #ef4444;border-radius:12px;padding:16px;margin-top:12px">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#ef4444;background:rgba(239,68,68,0.15);border:1px solid #ef4444;padding:4px 10px;border-radius:6px">
              ✕ INVALID PASS / NOT FOUND
            </span>
            <span class="test-scan-badge">⚠️ TEST, nothing was recorded</span>
          </div>
          <p style="margin:4px 0 0;font-size:12px;color:#ef4444">${esc(err.message || 'Pass not recognized or from another gym.')}</p>
        </div>
      `;
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Run Test Scan";
      }
    }
  };
}

function updateScannerChecklist() {
  const chosenDevice = localStorage.getItem("gl_scanner_chosen_device") || "phone";
  const hasTestedScan = localStorage.getItem("gl_scanner_test_succeeded") === "true";
  const isQrAuto = state.user?.checkinMode === "qr_auto";
  const isReady = isQrAuto && !!chosenDevice && hasTestedScan;

  const deviceNameEl = document.getElementById("checklist-device-name");
  if (deviceNameEl) deviceNameEl.textContent = chosenDevice ? chosenDevice.toUpperCase() : "None";

  const devicePill = document.getElementById("checklist-device-pill");
  if (devicePill) {
    devicePill.className = "scanner-status-pill " + (chosenDevice ? "done" : "pending");
    devicePill.textContent = chosenDevice ? "Selected ✓" : "Pending";
  }

  const testPill = document.getElementById("checklist-test-pill");
  if (testPill) {
    testPill.className = "scanner-status-pill " + (hasTestedScan ? "done" : "pending");
    testPill.textContent = hasTestedScan ? "Verified ✓" : "Pending";
  }

  const modePill = document.getElementById("checklist-mode-pill");
  if (modePill) {
    modePill.className = "scanner-status-pill " + (isQrAuto ? "done" : "pending");
    modePill.textContent = isQrAuto ? "Active ✓" : "Manual";
  }

  const statusContainer = document.getElementById("scanner-ready-status-container");
  if (statusContainer) {
    if (isReady) {
      statusContainer.innerHTML = `
        <div class="scanner-ready-banner">
          <span style="font-size:24px">🎉</span>
          <div>
            <strong style="color:var(--accent,#86f01c);display:block;font-size:14px">Ready for Live Check-Ins!</strong>
            <span style="font-size:12px;color:var(--muted)">Your scanner setup is complete and passes are ready for arriving members.</span>
          </div>
        </div>
      `;
    } else {
      statusContainer.innerHTML = `
        <div style="margin-top:10px;font-size:12px;color:var(--muted)">
          Complete the checklist above to verify your gym entrance setup.
        </div>
      `;
    }
  }
}

function initScannerSetupUI() {
  initScannerDeviceTabs();
  checkScannerCameraPermission();
  initUsbScannerCheck();
  initScannerTestScanForm();
  updateScannerChecklist();

  const toggleHelpBtn = document.getElementById("btn-toggle-camera-help");
  const helpEl = document.getElementById("camera-perm-help");
  if (toggleHelpBtn && helpEl) {
    toggleHelpBtn.onclick = () => {
      const isVisible = helpEl.style.display !== "none";
      helpEl.style.display = isVisible ? "none" : "block";
      toggleHelpBtn.textContent = isVisible ? "How to allow camera ▾" : "Hide help ▴";
    };
  }

  const checkCamBtn = document.getElementById("btn-check-camera-perm");
  if (checkCamBtn) {
    checkCamBtn.onclick = async () => {
      checkCamBtn.disabled = true;
      checkCamBtn.textContent = "Checking...";
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Camera API not supported or insecure origin.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach(t => t.stop());
        updateCameraPermBadge("granted");
        toast("Camera access verified successfully! ✓");
      } catch (err) {
        updateCameraPermBadge("denied");
        toast("Camera access blocked: " + err.message, true);
      } finally {
        checkCamBtn.disabled = false;
        checkCamBtn.textContent = "Check Camera Access 🔄";
      }
    };
  }
}

function tvCheckinSettingsSection() {
  const isEnabled = Number(state.user?.tvSelfCheckinEnabled) === 1;
  const verifyMethod = state.user?.tvVerifyMethod || "gym_id_and_phone4";
  const expiry = Number(state.user?.tvQrExpirySeconds || 60);
  const oncePerDay = state.user?.tvOncePerDay !== undefined ? Number(state.user.tvOncePerDay) === 1 : true;
  const rememberMember = state.user?.tvRememberMember !== undefined ? Number(state.user.tvRememberMember) === 1 : true;
  const tvSecret = state.user?.tvDisplaySecret || "";
  const origin = window.location.origin;
  const tvUrl = tvSecret ? `${origin}/tv/checkin?key=${tvSecret}` : "";

  // Trigger background fetch if TV secret not populated in current session
  if (state.user && state.user.role !== "super_admin" && !state.user.tvDisplaySecret) {
    api("/api/settings/tv-checkin").then(res => {
      if (res?.settings) {
        Object.assign(state.user, res.settings);
        const urlInput = document.getElementById("tv-display-url-input");
        if (urlInput && res.settings.tvDisplayUrl) urlInput.value = res.settings.tvDisplayUrl;
        const openBtn = document.getElementById("btn-open-tv-display");
        if (openBtn && res.settings.tvDisplayUrl) openBtn.href = res.settings.tvDisplayUrl;
      }
    }).catch(() => {});
  }

  return `
    <section class="panel" id="tv-checkin-settings-panel">
      <div class="section-title">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <h3 style="display:flex;align-items:center;gap:8px">
              <span style="font-size:18px">📺</span> ${t("tv.settings_title", "QR Self Check-in (TV Mode)")}
            </h3>
            <span class="badge ${isEnabled ? 'badge-active' : ''}" id="tv-checkin-badge">
              ${isEnabled ? t("tv.badge_enabled", "Status: Enabled") : t("tv.badge_disabled", "Status: Disabled (Default Off)")}
            </span>
          </div>
          <p class="muted">${t("tv.settings_desc", "Display a dynamic QR code on an Android TV or tablet at reception. Members scan with their phones to check in instantly without staff typing.")}</p>
        </div>
      </div>

      <form id="tv-checkin-settings-form" class="form-grid">
        <!-- Main Toggle: Enable / Disable -->
        <div class="field span-2">
          <label class="settings-choice-card ${isEnabled ? 'is-selected' : ''}" id="card-tv-enable-toggle" style="margin-bottom:12px;cursor:pointer">
            <input type="checkbox" name="tvSelfCheckinEnabled" id="tv-self-checkin-enabled" ${isEnabled ? 'checked' : ''} ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
            <div class="settings-choice-content">
              <strong class="settings-choice-title">${t("tv.enable_toggle_title", "Enable QR Self Check-in (TV Mode)")}</strong>
              <span class="settings-choice-desc">${t("tv.enable_toggle_desc", "When enabled, your TV display link is active and displays a refreshing QR code. When off, all TV and phone check-in endpoints are blocked.")}</span>
            </div>
          </label>
        </div>

        <!-- Options Container (hidden when toggle is off) -->
        <div id="tv-options-container" class="span-2" style="${isEnabled ? '' : 'display:none;'}">
          <div class="form-grid" style="gap:16px">

            <!-- 1. Verification Method -->
            <div class="field span-2">
              <label for="tv-verify-method" style="font-size:12px;font-weight:700;letter-spacing:.05em;color:var(--muted);text-transform:uppercase">
                ${t("tv.verify_method_label", "Member Verification Method")}
              </label>
              <select name="tvVerifyMethod" id="tv-verify-method" class="input" style="width:100%;max-width:440px" ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
                <option value="gym_id_and_phone4" ${verifyMethod === 'gym_id_and_phone4' ? 'selected' : ''}>
                  ${t("tv.verify_method_id_phone4", "Gym ID + Last 4 digits of phone (Recommended)")}
                </option>
                <option value="gym_id_only" ${verifyMethod === 'gym_id_only' ? 'selected' : ''}>
                  ${t("tv.verify_method_id_only", "Gym ID only")}
                </option>
                <option value="phone_only" ${verifyMethod === 'phone_only' ? 'selected' : ''}>
                  ${t("tv.verify_method_phone_only", "Phone number only")}
                </option>
              </select>
              <span class="muted" style="font-size:12px;margin-top:4px;display:block">
                ${t("tv.verify_method_hint", "How members verify their identity on their phone after scanning the TV QR code.")}
              </span>
            </div>

            <!-- 2. QR Token Expiry -->
            <div class="field">
              <label for="tv-qr-expiry" style="font-size:12px;font-weight:700;letter-spacing:.05em;color:var(--muted);text-transform:uppercase">
                ${t("tv.qr_expiry_label", "QR Token Expiry / Refresh Rate")}
              </label>
              <select name="tvQrExpirySeconds" id="tv-qr-expiry" class="input" style="width:100%;max-width:260px" ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
                <option value="30" ${expiry === 30 ? 'selected' : ''}>30 seconds (High Security)</option>
                <option value="60" ${expiry === 60 ? 'selected' : ''}>60 seconds (Recommended Default)</option>
                <option value="120" ${expiry === 120 ? 'selected' : ''}>120 seconds (2 minutes)</option>
              </select>
              <span class="muted" style="font-size:12px;margin-top:4px;display:block">
                ${t("tv.qr_expiry_hint", "Each QR code is cryptographically single-use and auto-refreshes on the TV.")}
              </span>
            </div>

            <!-- 3. Policy Checkboxes -->
            <div class="field span-2" style="display:flex;flex-direction:column;gap:10px;margin-top:4px">
              <label class="settings-choice-card ${oncePerDay ? 'is-selected' : ''}" style="cursor:pointer">
                <input type="checkbox" name="tvOncePerDay" id="tv-once-per-day" ${oncePerDay ? 'checked' : ''} ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
                <div class="settings-choice-content">
                  <strong class="settings-choice-title">${t("tv.once_per_day_title", "Allow check-in only once per day")}</strong>
                  <span class="settings-choice-desc">${t("tv.once_per_day_desc", "Restricts members from checking in multiple times on the same calendar day.")}</span>
                </div>
              </label>

              <label class="settings-choice-card ${rememberMember ? 'is-selected' : ''}" style="cursor:pointer">
                <input type="checkbox" name="tvRememberMember" id="tv-remember-member" ${rememberMember ? 'checked' : ''} ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
                <div class="settings-choice-content">
                  <strong class="settings-choice-title">${t("tv.remember_member_title", "Remember member on this phone (1-tap check-in)")}</strong>
                  <span class="settings-choice-desc">${t("tv.remember_member_desc", "Stores an HMAC-signed cryptographic identity token in the member's mobile browser for rapid 1-tap check-ins on future visits.")}</span>
                </div>
              </label>
            </div>

            <!-- 4. TV Display Link & Pairing -->
            <div class="field span-2" style="background:var(--surface,#121815);border:1px solid var(--border,#1f2924);border-radius:12px;padding:16px;margin-top:8px">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
                <label style="font-size:12px;font-weight:700;letter-spacing:.05em;color:var(--accent,#86f01c);text-transform:uppercase">
                  ${t("tv.display_link_title", "TV Display Link")}
                </label>
                ${state.user?.role !== 'receptionist' ? `
                <button type="button" class="btn btn-sm btn-ghost" id="btn-regenerate-tv-key" style="font-size:11px;color:#f87171">
                  🔄 ${t("tv.btn_regenerate_key", "Revoke & Regenerate Link")}
                </button>
                ` : ''}
              </div>
              <p class="muted" style="font-size:12px;margin:0 0 10px">
                ${t("tv.display_link_desc", "Open this URL on your Android TV browser (or Fully Kiosk Browser) at the front desk. No login credentials are required on the TV.")}
              </p>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <input type="text" id="tv-display-url-input" class="input" readonly value="${tvUrl}" style="flex:1;min-width:240px;font-family:monospace;font-size:12px;background:#080b0a">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-tv-link" style="white-space:nowrap">
                  📋 ${t("common.copy", "Copy Link")}
                </button>
                <a href="${tvUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" id="btn-open-tv-display" style="white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;gap:4px">
                  📺 ${t("tv.btn_preview", "Open TV Screen")}
                </a>
              </div>
            </div>

          </div>
        </div>

        ${state.user?.role !== 'receptionist' ? `
        <div class="actions span-2" style="display:flex;gap:12px;align-items:center;margin-top:8px;flex-wrap:wrap">
          <button class="btn btn-primary" type="submit" id="btn-save-tv-settings">${t("tv.btn_save_settings", "Save TV Check-in Settings")}</button>
          <span id="tv-settings-unsaved" style="display:none;color:var(--accent,#86f01c);font-size:12px;font-weight:600;align-items:center;gap:6px">
            <span style="font-size:9px">●</span> ${t("settings.unsaved_changes", "Unsaved changes")}
          </span>
        </div>
        ` : `
        <div class="span-2"><p class="muted" style="font-size:12px;margin:0">${t("settings.staff_view_only", "Only gym owners can update the check-in mode. Staff members have view-only access.")}</p></div>
        `}
        <div id="tv-settings-feedback" class="span-2"></div>
      </form>
    </section>
  `;
}

function ownerControlsPage() {
  const rawPlan = state.subscription?.planCode || state.user?.subscription_plan_code || (state.user?.plan === "free" ? "basic" : "legacy");
  const planCode = String(rawPlan || "basic").toLowerCase();
  const isPremiumPlus = planCode === "premium_plus";

  return `
    ${pageHead("Data & ownership","Manage your gym profile and keep a copy of your records.")}
    <section class="panel">
      <div class="section-title">
        <div><h3>Your unique Owner ID</h3><p class="muted">Use this ID with your password to sign in. It identifies your account but is not a secret.</p></div>
        <strong style="font:700 16px 'DM Mono',monospace">${esc(state.user.ownerLoginId||"Assigned after migration")}</strong>
      </div>
      <p class="muted" style="font-size:11px">Keep your password private. Never use another gym owner’s ID to access their account.</p>
    </section>

    <section class="panel">
      <div class="section-title"><div><h3>Workspace profile</h3><p class="muted">These changes affect only your gym workspace.</p></div></div>
      <form id="owner-profile-form" class="form-grid">
        <div class="field"><label>GYM NAME *</label><input name="gymName" required minlength="2" maxlength="60" value="${esc(state.user.gymName || '')}"></div>
        <div class="field"><label>OWNER NAME *</label><input name="ownerName" required minlength="2" maxlength="50" value="${esc(state.user.ownerName || '')}"></div>
        <div class="field"><label>CONTACT PHONE</label><input name="phone" type="tel" maxlength="20" placeholder="e.g. 9876543210" value="${esc(state.user.gymPhone || '')}"></div>
        <div class="field"><label>CITY</label><input name="city" maxlength="60" placeholder="e.g. Jammu" value="${esc(state.user.gymCity || '')}"></div>
        <div class="field"><label>STATE</label><input name="state" maxlength="80" placeholder="e.g. Jammu and Kashmir" value="${esc(state.user.gymState || '')}"></div>
        <div class="field"><label>PIN CODE</label><input name="pin" maxlength="10" placeholder="e.g. 181102" value="${esc(state.user.gymPin || '')}"></div>
        <div class="field span-2"><label>COUNTRY</label><input name="country" maxlength="60" value="${esc(state.user.gymCountry || 'India')}"></div>
        <div class="actions span-2"><button class="btn btn-primary" type="submit">Save profile</button></div>
        <div id="owner-profile-error" class="span-2"></div>
      </form>
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <h3>${t("settings.checkin_mode_title", "Attendance Check-In Mode")}</h3>
            <span class="badge" id="checkin-mode-badge">${(state.user?.checkinMode === 'qr_auto') ? t("settings.badge_current_qr", "Current: QR Auto") : t("settings.badge_current_manual", "Current: Manual")}</span>
          </div>
          <p class="muted">${t("settings.checkin_mode_desc", "Control how gym members check in and check out each day.")}</p>
        </div>
      </div>
      <form id="checkin-mode-settings-form" class="form-grid">
        <div class="field span-2">
          <div class="settings-choice-group">
            <label class="settings-choice-card ${state.user?.checkinMode !== 'qr_auto' ? 'is-selected' : ''}">
              <input type="radio" name="checkinMode" value="manual" ${state.user?.checkinMode !== 'qr_auto' ? 'checked' : ''} ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
              <div class="settings-choice-content">
                <strong class="settings-choice-title">${t("settings.manual_title", "Manual Check-In (Default)")}</strong>
                <span class="settings-choice-desc">${t("settings.manual_desc", "Front desk and receptionists search for members or type/scan member numbers at reception. Staff confirms check-ins manually.")}</span>
              </div>
            </label>
            <label class="settings-choice-card ${state.user?.checkinMode === 'qr_auto' ? 'is-selected' : ''}">
              <input type="radio" name="checkinMode" value="qr_auto" ${state.user?.checkinMode === 'qr_auto' ? 'checked' : ''} ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
              <div class="settings-choice-content">
                <strong class="settings-choice-title">${t("settings.qr_title", "QR Auto Check-In")}</strong>
                <span class="settings-choice-desc">${t("settings.qr_desc", "Members scan their personal QR pass or the gym kiosk QR code using their phones. Attendance is validated and recorded automatically without receptionist intervention.")}</span>
              </div>
            </label>
          </div>
        </div>

        <div class="field span-2">
          <label class="settings-choice-card ${state.user?.allowSelfCheckin === 1 ? 'is-selected' : ''}">
            <input type="checkbox" name="allowSelfCheckin" value="1" ${state.user?.allowSelfCheckin === 1 ? 'checked' : ''} ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
            <div class="settings-choice-content">
              <strong class="settings-choice-title">${t("settings.self_checkin_title", "Allow Self Check-In via /c/:token (Default: Off)")}</strong>
              <span class="settings-choice-desc">${t("settings.self_checkin_desc", "When disabled, public pass links show \"Show this QR at reception\" to prevent members from checking in remotely. Enable only if you want members to confirm check-in on their own devices.")}</span>
            </div>
          </label>
        </div>

        <div class="field span-2">
          <label for="settings-auto-checkout-hours" style="font-size:11px;font-weight:700;display:block;margin-bottom:6px;letter-spacing:0.04em">${t("settings.auto_checkout_title", "AUTO CHECK-OUT OPEN VISITS")}</label>
          <select id="settings-auto-checkout-hours" name="autoCheckoutHours" class="input" style="max-width:320px;width:100%" ${state.user?.role === 'receptionist' ? 'disabled' : ''}>
            <option value="2" ${Number(state.user?.autoCheckoutHours) === 2 ? 'selected' : ''}>${t("settings.hours_2", "After 2 hours")}</option>
            <option value="4" ${(!state.user?.autoCheckoutHours || Number(state.user?.autoCheckoutHours) === 4) ? 'selected' : ''}>${t("settings.hours_4", "After 4 hours (Default)")}</option>
            <option value="6" ${Number(state.user?.autoCheckoutHours) === 6 ? 'selected' : ''}>${t("settings.hours_6", "After 6 hours")}</option>
            <option value="8" ${Number(state.user?.autoCheckoutHours) === 8 ? 'selected' : ''}>${t("settings.hours_8", "After 8 hours")}</option>
            <option value="12" ${Number(state.user?.autoCheckoutHours) === 12 ? 'selected' : ''}>${t("settings.hours_12", "After 12 hours")}</option>
          </select>
          <span class="muted" style="font-size:11px;display:block;margin-top:6px">${t("settings.auto_checkout_desc", "Automatically closes unclosed visits to maintain accurate live member headcounts.")}</span>
        </div>
        ${state.user?.role !== 'receptionist' ? `
        <div class="actions span-2" style="display:flex;gap:12px;align-items:center;margin-top:4px;flex-wrap:wrap">
          <button class="btn btn-primary" type="submit" id="btn-save-checkin-mode">${t("settings.btn_save_checkin", "Save Check-In Mode")}</button>
          <span id="checkin-mode-unsaved" style="display:none;color:var(--accent,#86f01c);font-size:12px;font-weight:600;align-items:center;gap:6px">
            <span style="font-size:9px">●</span> ${t("settings.unsaved_changes", "Unsaved changes")}
          </span>
        </div>
        ` : `
        <div class="span-2"><p class="muted" style="font-size:12px;margin:0">${t("settings.staff_view_only", "Only gym owners can update the check-in mode. Staff members have view-only access.")}</p></div>
        `}
        <div id="checkin-mode-feedback" class="span-2"></div>
      </form>
    </section>

    ${scannerSetupSection()}

    ${tvCheckinSettingsSection()}

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Digital Receipt Language Preference</h3>
          <p class="muted">Choose the default language for digital receipts issued to your gym members.</p>
        </div>
      </div>
      <form id="receipt-language-form" class="form-grid">
        <div class="field span-2">
          <label>DEFAULT RECEIPT LANGUAGE</label>
          <select name="receiptLanguage" id="receipt-language-select">
            <option value="en" ${state.user.receiptLanguage === "en" || !state.user.receiptLanguage ? "selected" : ""}>English (Default)</option>
            <option value="hi" ${state.user.receiptLanguage === "hi" ? "selected" : ""}>हिन्दी (Hindi)</option>
            <option value="both" ${state.user.receiptLanguage === "both" ? "selected" : ""}>English &amp; हिन्दी (Bilingual)</option>
          </select>
        </div>
        <div class="actions span-2"><button class="btn btn-primary" type="submit">Save Receipt Preference</button></div>
        <div id="receipt-language-feedback" class="span-2"></div>
      </form>
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <div style="display:flex;align-items:center;gap:8px">
            <h3>WhatsApp OTP Verification</h3>
            ${isPremiumPlus ? `<span class="badge" style="background:rgba(37,211,102,0.15);color:#25D366;border-color:rgba(37,211,102,0.3)">✓ Available</span>` : `<span class="badge" style="background:rgba(0,210,255,0.15);color:#00d2ff;border-color:rgba(0,210,255,0.3)">👑 Premium Plus Only</span>`}
          </div>
          <p class="muted">Send one-time password (OTP) codes to members via WhatsApp for self-service lookups, digital ID access, and verification.</p>
        </div>
      </div>
      ${isPremiumPlus ? `
        <form id="whatsapp-otp-settings-form" class="form-grid">
          <div class="field span-2">
            <label style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;font-weight:normal;text-transform:none">
              <input type="checkbox" name="whatsappOtpEnabled" id="whatsappOtpCheckbox" ${state.whatsappOtpEnabled ? "checked" : ""} style="margin-top:3px;width:18px;height:18px;accent-color:#25D366">
              <span>
                <strong style="color:var(--text);display:block;margin-bottom:2px">Enable WhatsApp OTP verification</strong>
                <span class="muted" style="font-size:12px;line-height:1.5">When active, member verification codes are automatically sent via official WhatsApp delivery.</span>
              </span>
            </label>
          </div>
          <div class="actions span-2" style="display:flex;gap:10px;align-items:center">
            <button class="btn btn-primary" type="submit" id="btn-save-whatsapp-otp">Save WhatsApp OTP Setting</button>
            <span id="whatsapp-otp-status-badge" class="muted" style="font-size:12px">${state.whatsappOtpEnabled ? "✓ Currently Active" : "Disabled"}</span>
          </div>
          <div id="whatsapp-otp-feedback" class="span-2"></div>
        </form>
      ` : `
        <div style="padding:16px 20px;background:var(--surface);border:1px dashed rgba(0,210,255,0.35);border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
          <div>
            <strong style="display:block;color:var(--text);font-size:13.5px;margin-bottom:4px">Upgrade to Premium Plus to unlock WhatsApp OTP</strong>
            <p class="muted" style="margin:0;font-size:12px;line-height:1.5">WhatsApp OTP verification and automated messaging are available exclusively on the <strong>Premium Plus</strong> plan (₹2,999/month).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="state.page='subscription';refreshPage()">
            Upgrade to Premium Plus 🚀
          </button>
        </div>
      `}
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Public Directory Listing</h3>
          <p class="muted">Opt in to showcase your gym and verified trainers on the public GymLedger directory.</p>
        </div>
      </div>
      <form id="public-listing-form" class="form-grid">
        <div class="field span-2">
          <label style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;font-weight:normal;text-transform:none">
            <input type="checkbox" name="publicListing" id="publicListingCheckbox" ${state.publicProfile?.publicListing ? "checked" : ""} style="margin-top:3px;width:18px;height:18px;accent-color:var(--accent)">
            <span>
              <strong style="color:var(--text);display:block;margin-bottom:2px">List my gym publicly</strong>
              <span class="muted" style="font-size:12px;line-height:1.5">Your gym name and the trainer names you choose will be shown publicly. Only list trainers who have agreed.</span>
            </span>
          </label>
        </div>
        <div class="field span-2">
          <label for="gymInstagram">GYM INSTAGRAM HANDLE (OPTIONAL)</label>
          <div style="display:flex;align-items:center;position:relative">
            <span style="position:absolute;left:12px;color:var(--muted);font-weight:600">@</span>
            <input id="gymInstagram" name="instagram" type="text" maxlength="30" placeholder="yourgymhandle" value="${esc(state.publicProfile?.instagram || "")}" style="padding-left:28px">
          </div>
          <small class="muted" style="display:block;margin-top:4px;font-size:11px">Enter username only without URL (e.g. 'gym_fit'). Rendered as https://instagram.com/handle.</small>
        </div>
        <div class="actions span-2" style="display:flex;gap:10px;align-items:center">
          <button class="btn btn-primary" type="submit">Save directory settings</button>
          <a href="/gyms" target="_blank" class="btn btn-ghost">Preview Directory ↗</a>
        </div>
        <div id="public-listing-error" class="span-2"></div>
      </form>
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Gym Trainers</h3>
          <p class="muted">Add trainers and choose whether they appear in your public gym listing.</p>
        </div>
      </div>

      <!-- Add Trainer Form -->
      <form id="trainer-add-form" class="form-grid" style="margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid var(--line)">
        <div class="field">
          <label for="trainerName">TRAINER NAME *</label>
          <input id="trainerName" name="name" required minlength="2" maxlength="50" placeholder="e.g. John Doe">
        </div>
        <div class="field">
          <label for="trainerInstagram">INSTAGRAM HANDLE (OPTIONAL)</label>
          <div style="display:flex;align-items:center;position:relative">
            <span style="position:absolute;left:12px;color:var(--muted);font-weight:600">@</span>
            <input id="trainerInstagram" name="instagram" type="text" maxlength="30" placeholder="trainer_handle" style="padding-left:28px">
          </div>
        </div>
        <div class="field span-2">
          <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:normal;text-transform:none">
            <input type="checkbox" name="showPublicly" id="trainerShowPublicly" style="width:18px;height:18px;accent-color:var(--accent)">
            <span>Show this trainer publicly</span>
          </label>
          <small class="muted" style="display:block;margin-top:4px;font-size:11px">Off by default. Trainers appear in the public directory only if your gym is also listed publicly.</small>
        </div>
        <div class="actions span-2">
          <button class="btn btn-primary" type="submit">＋ Add Trainer</button>
        </div>
        <div id="trainer-add-error" class="span-2"></div>
      </form>

      <!-- Trainers List -->
      <div id="trainers-list">
        ${(!state.trainers || state.trainers.length === 0) ? `
          <div class="empty">No trainers added yet. Add your first trainer above.</div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:10px">
            ${state.trainers.map(t => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:var(--surface);border:1px solid var(--line);border-radius:12px;flex-wrap:wrap;gap:10px">
                <div>
                  <strong style="font-size:14px;color:var(--text)">${esc(t.name)}</strong>
                  ${t.instagram ? `
                    <div style="font-size:12px;color:var(--muted);margin-top:2px">
                      <a href="https://instagram.com/${encodeURIComponent(t.instagram)}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:none">@${esc(t.instagram)} ↗</a>
                    </div>
                  ` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:10px">
                  <span class="badge ${t.showPublicly ? "" : "expired"}">${t.showPublicly ? "✓ Public" : "Hidden"}</span>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-trainer-visibility" data-id="${t.id}" data-current="${t.showPublicly ? "1" : "0"}">
                    ${t.showPublicly ? "Hide" : "Show publicly"}
                  </button>
                  <button type="button" class="btn btn-danger btn-sm" data-action="delete-trainer" data-id="${t.id}" data-name="${esc(t.name)}">
                    Delete
                  </button>
                </div>
              </div>
            `).join("")}
          </div>
        `}
      </div>
    </section>

    <section class="panel">
      <div class="section-title">
        <div><h3>Security, MFA & Sessions</h3><p class="muted">Account protection, Two-Factor Authentication (TOTP), and device session management.</p></div>
        <button class="btn btn-primary btn-sm" onclick="state.page='account-security';refreshPage()">Open Account &amp; Security ↗</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:14px">
        <div style="border:1px solid var(--line);border-radius:14px;padding:18px;background:var(--surface)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <strong style="font-size:14px">Two-Factor Authentication</strong>
            <span class="badge ${state.user.mfaEnabled?"":"expired"}">${state.user.mfaEnabled?"✓ Active":"Disabled"}</span>
          </div>
          <p class="muted" style="font-size:12px;margin-bottom:14px">
            ${state.user.mfaEnabled ? "Your account requires an authenticator app (TOTP) code on every sign in." : "Protect your account with Google Authenticator, Authy, or 1Password."}
          </p>
          ${state.user.mfaEnabled ? `<button class="btn btn-ghost btn-sm" data-action="disable-mfa" style="color:var(--danger)">Disable 2FA</button>` : `<button class="btn btn-primary btn-sm" data-action="setup-mfa">Enable 2FA ↗</button>`}
        </div>
        <div style="border:1px solid var(--line);border-radius:14px;padding:18px;background:var(--surface)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <strong style="font-size:14px">Active Sessions</strong>
            <span class="badge">Protected</span>
          </div>
          <p class="muted" style="font-size:12px;margin-bottom:14px">
            Manage your authenticated browser sessions. Invalidate any other active devices immediately.
          </p>
          <button class="btn btn-ghost btn-sm" data-action="terminate-sessions">Terminate all other sessions</button>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Sample Demonstration Data</h3>
          <p class="muted">Load realistic test members, plans, trainers, and check-ins to explore GymLedger workflows. You can clear sample records anytime without affecting real members.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" data-action="load-sample-data">⚡ Load sample data</button>
          <button class="btn btn-ghost btn-sm" data-action="clear-sample-data" style="color:var(--danger)">Clear sample data</button>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>📥 Import &amp; Migrate from Other Apps</h3>
          <p class="muted">Switching to GymLedger from another software (OkFit, GymPlex, Fitternity, Excel, or Google Sheets)? Import your existing members in seconds.</p>
        </div>
        <button class="btn btn-primary" data-action="open-import-modal">Import Data ↗</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:14px">
        <div style="border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--surface)">
          <div style="font-size:24px;margin-bottom:8px">📄</div>
          <strong style="font-size:14px;color:var(--text);display:block;margin-bottom:4px">Upload CSV or Excel</strong>
          <p class="muted" style="font-size:12px;line-height:1.45;margin-bottom:12px">Upload your exported member list (.csv). Our smart column matcher handles Name, Phone, Join Date, Expiry &amp; IDs automatically.</p>
          <button class="btn btn-secondary btn-sm" data-action="open-import-modal">Choose File (.csv)</button>
        </div>
        <div style="border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--surface)">
          <div style="font-size:24px;margin-bottom:8px">📋</div>
          <strong style="font-size:14px;color:var(--text);display:block;margin-bottom:4px">Download Excel Template</strong>
          <p class="muted" style="font-size:12px;line-height:1.45;margin-bottom:12px">Get our pre-formatted Excel / CSV template with sample rows. Fill in your members and upload directly.</p>
          <button class="btn btn-ghost btn-sm" data-action="download-import-template">📥 Download Template (.csv)</button>
        </div>
        <div style="border:1px solid rgba(37,211,102,0.3);border-radius:14px;padding:16px;background:rgba(37,211,102,0.05)">
          <div style="font-size:24px;margin-bottom:8px">💬</div>
          <strong style="font-size:14px;color:var(--text);display:block;margin-bottom:4px">Free Migration Assistant</strong>
          <p class="muted" style="font-size:12px;line-height:1.45;margin-bottom:12px">Prefer our team to do it for free? Send your Excel, PDF or old app screenshots on WhatsApp. We'll import it within 1 hour.</p>
          <a href="https://wa.me/919999999999?text=Hi%20GymLedger%2C%20I%20want%20to%20migrate%20my%20gym%20data%20from%20my%20previous%20software.%20Please%20help." target="_blank" rel="noopener noreferrer" class="btn btn-sm" style="background:#25D366;color:#06120b;font-weight:700">Chat on WhatsApp ↗</a>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="section-title"><div><h3>Export your data</h3><p class="muted">Download your gym profile, members, plans, payments and attendance as a JSON file.</p></div><button class="btn btn-primary" data-action="export-data">Export my data ↗</button></div>
      <p class="muted" style="font-size:11px">Export is limited on the server to this authenticated gym only. Store downloaded files securely.</p>
    </section>

    <section class="panel">
      <div class="section-title"><div><h3>Super Admin setup</h3><p class="muted">Only use this if you are the platform operator and have configured the one-time Cloudflare secret.</p></div></div>
      ${state.user.role==="super_admin"?`<div class="badge">Super Admin enabled</div><p class="muted">You can open the Super Admin panel from the sidebar. Remove the bootstrap secret from Cloudflare after setup.</p>`:`<form id="bootstrap-form" class="form-grid"><div class="field span-2"><label>ONE-TIME BOOTSTRAP TOKEN</label><input name="token" type="password" required autocomplete="off" maxlength="256" placeholder="Enter your configured Cloudflare secret"></div><div class="actions span-2"><button class="btn btn-ghost" type="submit">Enable Super Admin</button></div><div id="bootstrap-error" class="span-2"></div></form>`}
    </section>

    <section class="panel" style="border-color:var(--border)">
      <div class="section-title"><div><h3>Delete gym workspace</h3><p class="muted">Permanently deletes this gym and its members, plans, payments, attendance, and sessions. This cannot be undone.</p></div></div>
      <button class="btn btn-danger" data-action="delete-workspace">Permanently delete my gym</button>
    </section>
  `;
}

function evaluatePasswordStrength(pw) {
  if (!pw) return { score: 0, label: "Enter password", color: "var(--muted)", percent: 0 };
  let score = 0;
  if (pw.length >= 10) score += 1;
  if (pw.length >= 14) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak (needs ≥10 chars, mixed case/numbers)", color: "#fb7185", percent: 25 };
  if (score === 2) return { score: 2, label: "Fair", color: "#f59e0b", percent: 50 };
  if (score === 3 || score === 4) return { score: 3, label: "Good", color: "#84cc16", percent: 75 };
  return { score: 4, label: "Strong", color: "var(--green)", percent: 100 };
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return "Never";
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - d) / 1000);
    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}

function parseDeviceFromUserAgent(ua) {
  if (!ua) return { browser: "Unknown Browser", os: "Unknown Device", icon: "💻" };
  const s = ua.toLowerCase();
  let os = "Desktop";
  let icon = "💻";
  if (s.includes("iphone") || s.includes("ipad") || s.includes("ios")) {
    os = s.includes("ipad") ? "iPad" : "iPhone";
    icon = "📱";
  } else if (s.includes("android")) {
    os = "Android Device";
    icon = "📱";
  } else if (s.includes("windows")) {
    os = "Windows PC";
  } else if (s.includes("macintosh") || s.includes("mac os")) {
    os = "macOS";
  } else if (s.includes("linux")) {
    os = "Linux";
  }

  let browser = "Web Browser";
  if (s.includes("edg/")) browser = "Microsoft Edge";
  else if (s.includes("chrome/")) browser = "Chrome";
  else if (s.includes("safari/") && !s.includes("chrome")) browser = "Safari";
  else if (s.includes("firefox/")) browser = "Firefox";

  return { browser, os, icon };
}

function accountSecurityPage() {
  if (!state.user) return `<div class="panel"><p class="muted">Please log in to manage account security.</p></div>`;
  if (state.user.role === "receptionist") {
    return `<div class="panel"><div class="alert alert-danger">Access restricted. Receptionists do not have permission to access Account &amp; Security.</div></div>`;
  }

  const mfaEnabled = Boolean(state.user.mfaEnabled || (state.accountSummary && state.accountSummary.mfaEnabled));
  const sessions = state.accountSessions || [];
  const activity = state.accountLoginActivity || [];
  const staff = state.accountStaff || [];

  const sessionsListHtml = sessions.length ? sessions.map(s => {
    const dev = parseDeviceFromUserAgent(s.user_agent);
    const timeAgo = formatRelativeTime(s.last_active_at || s.created_at);
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:var(--surface);border:1px solid var(--line);border-radius:12px;gap:12px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:14px">
          <span style="font-size:24px;line-height:1">${dev.icon}</span>
          <div>
            <div style="display:flex;align-items:center;gap:8px">
              <strong style="font-size:14px">${esc(dev.browser)} on ${esc(dev.os)}</strong>
              ${s.isCurrent ? `<span class="badge" style="background:rgba(141,250,4,0.15);color:var(--green);border-color:rgba(141,250,4,0.3);font-size:11px">This device</span>` : ''}
            </div>
            <p class="muted" style="margin:2px 0 0;font-size:12px">
              ${esc(s.city || 'Unknown City')}${s.ip_address ? ` · ${esc(s.ip_address)}` : ''} · Active ${timeAgo}
            </p>
          </div>
        </div>
        <div>
          ${s.isCurrent
            ? `<span class="muted" style="font-size:12px">Current Active Session</span>`
            : `<button class="btn btn-ghost btn-sm btn-revoke-session" data-session-id="${esc(s.id)}" style="color:var(--danger)">Log out</button>`}
        </div>
      </div>
    `;
  }).join("") : `<p class="muted" style="font-size:13px">No other active sessions detected.</p>`;

  const activityListHtml = activity.length ? activity.map(a => {
    const dev = parseDeviceFromUserAgent(a.user_agent);
    const dateStr = a.created_at ? new Date(a.created_at).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    }) : "—";
    const isSuccess = a.status === "success";
    return `
      <tr>
        <td style="white-space:nowrap">${esc(dateStr)}</td>
        <td>${dev.icon} ${esc(dev.browser)} on ${esc(dev.os)}</td>
        <td>${esc(a.city || 'Unknown')}${a.ip_address ? ` <span class="muted" style="font-size:11px">(${esc(a.ip_address)})</span>` : ''}</td>
        <td>
          <span class="badge" style="${isSuccess ? 'background:rgba(141,250,4,0.15);color:var(--green);border-color:rgba(141,250,4,0.3)' : 'background:rgba(251,113,133,0.15);color:var(--danger);border-color:rgba(251,113,133,0.3)'}">
            ${isSuccess ? 'Success' : `Failed${a.failure_reason ? `: ${esc(a.failure_reason)}` : ''}`}
          </span>
        </td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="4" class="muted" style="text-align:center;padding:24px">No recent login records found.</td></tr>`;

  const staffListHtml = staff.length ? staff.map(st => {
    const isOwner = st.role === "gym_owner";
    const lastLoginStr = st.last_login_at ? new Date(st.last_login_at).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    }) : "Never";
    const isDisabled = Boolean(st.is_disabled);
    return `
      <tr>
        <td>
          <strong style="display:block">${esc(st.full_name || st.name || 'Staff')}</strong>
          <span class="muted" style="font-size:12px">${esc(st.email)}${st.phone ? ` · ${esc(st.phone)}` : ''}</span>
        </td>
        <td>
          <span class="badge" style="${isOwner ? 'background:rgba(141,250,4,0.12);color:var(--green)' : 'background:rgba(255,255,255,0.06);color:var(--text)'}">
            ${isOwner ? 'Owner' : 'Receptionist'}
          </span>
        </td>
        <td style="font-size:12px;color:var(--muted)">${lastLoginStr}</td>
        <td>
          <span class="badge" style="${isDisabled ? 'background:rgba(251,113,133,0.15);color:var(--danger)' : 'background:rgba(141,250,4,0.15);color:var(--green)'}">
            ${isDisabled ? 'Disabled' : 'Active'}
          </span>
        </td>
        <td style="text-align:right">
          ${isOwner ? `<span class="muted" style="font-size:12px">Primary Account</span>` : `
            <div style="display:inline-flex;gap:6px">
              <button class="btn btn-ghost btn-sm btn-staff-reset-pw" data-staff-id="${esc(st.id)}" data-staff-email="${esc(st.email)}">Reset password</button>
              <button class="btn btn-ghost btn-sm btn-staff-toggle-disable" data-staff-id="${esc(st.id)}" data-disabled="${isDisabled ? '1' : '0'}" style="color:${isDisabled ? 'var(--green)' : 'var(--danger)'}">
                ${isDisabled ? 'Enable' : 'Disable'}
              </button>
            </div>
          `}
        </td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="5" class="muted" style="text-align:center;padding:24px">No staff accounts registered yet.</td></tr>`;

  const deletionScheduledAt = state.user.deletionScheduledAt || (state.accountSummary && state.accountSummary.deletionScheduledAt);

  return `
    <div class="section-title" style="margin-bottom:24px">
      <div>
        <h2>Account &amp; Security</h2>
        <p class="muted">Manage your login credentials, two-step verification, active sessions, staff accounts, and workspace danger zone.</p>
      </div>
    </div>

    ${deletionScheduledAt ? `
      <div class="alert alert-danger" style="margin-bottom:24px;border:1px solid #fb7185;background:rgba(251,113,133,0.1);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
        <div>
          <strong style="color:#fb7185;font-size:15px">⚠️ Workspace Deletion Scheduled</strong>
          <p style="margin:4px 0 0;font-size:13px;color:var(--text)">This gym workspace is scheduled for permanent deletion on <strong>${new Date(deletionScheduledAt).toLocaleString()}</strong> (7-day grace period). You can cancel this deletion at any time before that date.</p>
        </div>
        <button class="btn btn-ghost" id="btn-cancel-scheduled-deletion" style="border-color:#fb7185;color:#fb7185">Cancel Deletion</button>
      </div>
    ` : ''}

    <!-- Pillar 1: Change Password -->
    <section class="panel" style="margin-bottom:24px">
      <div class="section-title">
        <div>
          <h3>Change Password</h3>
          <p class="muted">Must be at least 10 characters, not equal to your current password, and not on common password lists.</p>
        </div>
      </div>
      <form id="account-change-password-form" class="form-grid" style="max-width:560px">
        <div class="field span-2">
          <label for="acc-cur-pw">CURRENT PASSWORD</label>
          <div style="position:relative;display:flex;align-items:center">
            <input id="acc-cur-pw" name="currentPassword" type="password" required autocomplete="current-password" placeholder="Enter your current password" style="padding-right:42px;width:100%">
            <button type="button" class="btn-toggle-pw" data-target="acc-cur-pw" style="position:absolute;right:8px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;padding:4px" aria-label="Show password">👁</button>
          </div>
        </div>
        <div class="field span-2">
          <label for="acc-new-pw">NEW PASSWORD</label>
          <div style="position:relative;display:flex;align-items:center">
            <input id="acc-new-pw" name="newPassword" type="password" required minlength="10" autocomplete="new-password" placeholder="At least 10 characters" style="padding-right:42px;width:100%">
            <button type="button" class="btn-toggle-pw" data-target="acc-new-pw" style="position:absolute;right:8px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;padding:4px" aria-label="Show password">👁</button>
          </div>
          <div id="pw-strength-container" style="margin-top:8px">
            <div style="height:4px;width:100%;background:var(--line);border-radius:2px;overflow:hidden">
              <div id="pw-strength-bar" style="height:100%;width:0%;background:var(--danger);transition:width 0.3s, background 0.3s"></div>
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:4px">
              <small id="pw-strength-label" class="muted" style="font-size:11px">Password strength</small>
              <small class="muted" style="font-size:11px">Min. 10 chars</small>
            </div>
          </div>
        </div>
        <div class="field span-2">
          <label for="acc-confirm-pw">CONFIRM NEW PASSWORD</label>
          <div style="position:relative;display:flex;align-items:center">
            <input id="acc-confirm-pw" name="confirmPassword" type="password" required minlength="10" autocomplete="new-password" placeholder="Re-enter your new password" style="padding-right:42px;width:100%">
            <button type="button" class="btn-toggle-pw" data-target="acc-confirm-pw" style="position:absolute;right:8px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;padding:4px" aria-label="Show password">👁</button>
          </div>
        </div>
        <div class="span-2" id="change-pw-error"></div>
        <div class="actions span-2" style="margin-top:8px">
          <button class="btn btn-primary" type="submit" id="btn-save-password">Update Password</button>
        </div>
        <p class="muted span-2" style="font-size:11px;margin-top:8px;line-height:1.5">
          🔒 <strong>Security guarantee:</strong> Updating your password will sign out all other devices and send a confirmation email. Accounts are temporarily locked for 15 minutes after 5 consecutive incorrect attempts.
        </p>
      </form>
    </section>

    <!-- Pillar 3: Two-Step Verification (2FA) -->
    <section class="panel" style="margin-bottom:24px">
      <div class="section-title">
        <div>
          <h3>Two-Step Verification (2FA)</h3>
          <p class="muted">Add an extra layer of defense using a standard TOTP authenticator app (Google Authenticator, Microsoft Authenticator, Authy, or 1Password).</p>
        </div>
        <span class="badge" style="${mfaEnabled ? 'background:rgba(141,250,4,0.15);color:var(--green);border-color:rgba(141,250,4,0.3)' : 'background:rgba(255,255,255,0.05);color:var(--muted)'}">
          ${mfaEnabled ? '✓ Active &amp; Protected' : 'Disabled'}
        </span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:20px">
        <div>
          <strong style="font-size:15px;display:block;margin-bottom:4px">
            ${mfaEnabled ? 'Authenticator App Verification Active' : 'Protect your gym account with 2FA'}
          </strong>
          <p class="muted" style="font-size:13px;margin:0;max-width:540px;line-height:1.5">
            ${mfaEnabled
              ? 'Your account requires entering a dynamic 6-digit TOTP code from your authenticator app each time you sign in.'
              : 'When enabled, signing in requires your password and a dynamic 6-digit code from your authenticator app.'}
          </p>
        </div>
        <div>
          ${mfaEnabled
            ? `<button class="btn btn-ghost" id="btn-disable-2fa" style="color:var(--danger);border-color:var(--line)">Disable 2FA</button>`
            : `<button class="btn btn-primary" id="btn-setup-2fa">Set Up 2FA ↗</button>`}
        </div>
      </div>
    </section>

    <!-- Pillar 4: Active Sessions / Devices -->
    <section class="panel" style="margin-bottom:24px">
      <div class="section-title">
        <div>
          <h3>Active Sessions &amp; Devices</h3>
          <p class="muted">Devices currently authenticated to your account. Sessions expire automatically after 30 days of inactivity.</p>
        </div>
        <button class="btn btn-ghost btn-sm" id="btn-revoke-other-sessions" style="color:var(--danger)">Log out all other devices</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${sessionsListHtml}
      </div>
    </section>

    <!-- Pillar 5: Login Activity -->
    <section class="panel" style="margin-bottom:24px">
      <div class="section-title">
        <div>
          <h3>Recent Sign-in Activity</h3>
          <p class="muted">Last 20 sign-ins to your account. GymLedger automatically notifies the gym owner if a login occurs from an unrecognized device.</p>
        </div>
      </div>
      <div style="overflow-x:auto">
        <table class="table" style="width:100%;font-size:13px">
          <thead>
            <tr>
              <th>Time</th>
              <th>Device &amp; Browser</th>
              <th>Location / City</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${activityListHtml}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Pillar 6: Change Email and Phone -->
    <section class="panel" style="margin-bottom:24px">
      <div class="section-title">
        <div>
          <h3>Email &amp; Phone Verification</h3>
          <p class="muted">Changing your registered contact requires verifying your current password and confirming with a 6-digit code sent to the new address.</p>
        </div>
      </div>
      <div class="form-grid" style="max-width:640px">
        <div class="field">
          <label>PRIMARY EMAIL ADDRESS</label>
          <div style="display:flex;gap:10px;align-items:center">
            <input type="email" value="${esc(state.user.email || '')}" readonly style="background:var(--surface-2);color:var(--muted)">
            <button class="btn btn-ghost btn-sm" id="btn-change-email-modal" type="button">Change</button>
          </div>
        </div>
        <div class="field">
          <label>MOBILE PHONE</label>
          <div style="display:flex;gap:10px;align-items:center">
            <input type="text" value="${esc(state.user.phone || 'Not set')}" readonly style="background:var(--surface-2);color:var(--muted)">
            <button class="btn btn-ghost btn-sm" id="btn-change-phone-modal" type="button">Change</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Pillar 7: Staff Access (Gym Owners Only) -->
    ${state.user.role === 'gym_owner' ? `
      <section class="panel" style="margin-bottom:24px">
        <div class="section-title">
          <div>
            <h3>Staff &amp; Receptionist Access</h3>
            <p class="muted">Receptionists can check-in members and record fee payments. They cannot delete records, export data, or access security settings.</p>
          </div>
          <button class="btn btn-primary btn-sm" id="btn-add-staff-modal">+ Add Receptionist</button>
        </div>
        <div style="overflow-x:auto">
          <table class="table" style="width:100%;font-size:13px">
            <thead>
              <tr>
                <th>Staff Member</th>
                <th>Role</th>
                <th>Last Login</th>
                <th>Status</th>
                <th style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${staffListHtml}
            </tbody>
          </table>
        </div>
      </section>
    ` : ''}

    <!-- Pillar 8: Data & Danger Zone -->
    <section class="panel" style="border-color:var(--line);margin-bottom:24px">
      <div class="section-title">
        <div>
          <h3>Gym Data Ownership</h3>
          <p class="muted">Export complete gym data records (members, payment history, attendance logs) as a portable JSON backup.</p>
        </div>
        <button class="btn btn-ghost" id="btn-nav-data-ownership">Open Data &amp; Ownership ↗</button>
      </div>
    </section>

    <section class="panel" style="border-color:rgba(251,113,133,0.4);background:rgba(251,113,133,0.03)">
      <div class="section-title">
        <div>
          <h3 style="color:var(--danger)">Danger Zone — Delete Gym Workspace</h3>
          <p class="muted">Request permanent deletion of this gym workspace and all members, attendance, plans, and payment records. A 7-day grace period is provided with an email to cancel.</p>
        </div>
        <button class="btn btn-danger" id="btn-request-workspace-deletion">Request Account Deletion</button>
      </div>
    </section>
  `;
}

function initAccountSecurityHandlers() {
  // Password Show / Hide Toggles
  document.querySelectorAll(".btn-toggle-pw").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;
      if (input.type === "password") {
        input.type = "text";
        btn.textContent = "🙈";
      } else {
        input.type = "password";
        btn.textContent = "👁";
      }
    });
  });

  // Password Strength Meter
  const newPwInput = document.getElementById("acc-new-pw");
  if (newPwInput) {
    newPwInput.addEventListener("input", () => {
      const res = evaluatePasswordStrength(newPwInput.value);
      const bar = document.getElementById("pw-strength-bar");
      const label = document.getElementById("pw-strength-label");
      if (bar) {
        bar.style.width = res.percent + "%";
        bar.style.background = res.color;
      }
      if (label) {
        label.textContent = res.label;
        label.style.color = res.color;
      }
    });
  }

  // Change Password Form Submission
  const pwForm = document.getElementById("account-change-password-form");
  if (pwForm) {
    pwForm.addEventListener("submit", async e => {
      e.preventDefault();
      const curPw = document.getElementById("acc-cur-pw").value;
      const newPw = document.getElementById("acc-new-pw").value;
      const confPw = document.getElementById("acc-confirm-pw").value;
      const errBox = document.getElementById("change-pw-error");
      if (errBox) errBox.innerHTML = "";

      if (newPw !== confPw) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger" style="margin-top:8px">Passwords do not match. Please verify.</div>`;
        return;
      }
      if (newPw.length < 10) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger" style="margin-top:8px">New password must be at least 10 characters long.</div>`;
        return;
      }

      const submitBtn = document.getElementById("btn-save-password");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Updating password…";
      }

      try {
        const res = await api("/api/account/change-password", {
          method: "POST",
          body: JSON.stringify({ currentPassword: curPw, newPassword: newPw, confirmPassword: confPw })
        });
        pwForm.reset();
        const bar = document.getElementById("pw-strength-bar");
        const label = document.getElementById("pw-strength-label");
        if (bar) bar.style.width = "0%";
        if (label) { label.textContent = "Password strength"; label.style.color = "var(--muted)"; }
        toast("Password updated successfully. Other devices have been logged out.");
        if (errBox) errBox.innerHTML = `<div class="alert alert-success" style="margin-top:8px">✓ ${esc(res.message || "Password updated successfully.")}</div>`;
        await refreshPage();
      } catch (err) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger" style="margin-top:8px">${esc(err.message)}</div>`;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Update Password";
        }
      }
    });
  }

  // 2FA Setup Flow
  const btnSetup2fa = document.getElementById("btn-setup-2fa");
  if (btnSetup2fa) {
    btnSetup2fa.addEventListener("click", async () => {
      try {
        const setupRes = await api("/api/account/2fa/setup", { method: "POST" });
        const modal = openModal("Set Up Two-Step Verification (2FA)", [], "Confirm & Activate");
        modal.form.innerHTML = `
          <div class="modal-scroll-body">
            <p class="muted" style="font-size:13px;line-height:1.5;margin-top:0">
              1. Scan this QR code using Google Authenticator, Microsoft Authenticator, Authy, or 1Password:
            </p>
            <div id="mfa-qr-canvas-holder" style="display:flex;justify-content:center;margin:16px 0;background:#ffffff;padding:12px;border-radius:12px;max-width:220px;margin-left:auto;margin-right:auto"></div>
            <div style="margin-bottom:16px;text-align:center">
              <small class="muted" style="display:block;margin-bottom:4px">Can't scan? Enter this secret manually in your app:</small>
              <div style="display:inline-flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:6px 12px">
                <code style="font-family:'DM Mono',monospace;color:var(--green);font-size:13px">${esc(setupRes.secret)}</code>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-mfa-secret" style="padding:2px 8px;font-size:11px">Copy</button>
              </div>
            </div>
            <div id="mfa-modal-error"></div>
            <div class="field span-2">
              ${renderSplitOtpField({ id: "mfa-verify-code", name: "token", label: "2. Enter 6 digit verification code" })}
            </div>
          </div>
          <div class="actions modal-actions" style="margin-top:16px">
            <button type="button" class="btn btn-ghost" id="btn-cancel-mfa-setup">Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-confirm-mfa-setup">Confirm &amp; Activate 2FA</button>
          </div>
        `;
        initSplitOtpField(modal.form, { autoFocus: true });

        const qrHolder = document.getElementById("mfa-qr-canvas-holder");
        if (qrHolder && window.GymLedgerQRCode) {
          try {
            const qr = new window.GymLedgerQRCode(-1, 1);
            qr.addData(setupRes.otpauthUrl);
            qr.make();
            const n = qr.getModuleCount(), scale = 4, pad = 4, canvas = document.createElement("canvas");
            canvas.width = canvas.height = (n + pad * 2) * scale;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "#000000";
            for (let y = 0; y < n; y++) {
              for (let x = 0; x < n; x++) {
                if (qr.isDark(y, x)) ctx.fillRect((x + pad) * scale, (y + pad) * scale, scale, scale);
              }
            }
            qrHolder.appendChild(canvas);
          } catch {
            qrHolder.textContent = "QR render unavailable. Please enter the secret manually.";
          }
        }

        document.getElementById("btn-copy-mfa-secret")?.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(setupRes.secret);
            toast("Secret copied to clipboard.");
          } catch {
            toast("Could not copy secret.", true);
          }
        });

        document.getElementById("btn-cancel-mfa-setup")?.addEventListener("click", () => modal.root.remove());

        modal.form.addEventListener("submit", async ev => {
          ev.preventDefault();
          const token = (document.getElementById("mfa-verify-code")?.value || "").trim();
          const errBox = document.getElementById("mfa-modal-error");
          if (!/^\d{6}$/.test(token)) {
            if (errBox) errBox.innerHTML = `<div class="alert alert-danger">Please enter the 6-digit numeric verification code.</div>`;
            return;
          }
          const confBtn = document.getElementById("btn-confirm-mfa-setup");
          if (confBtn) { confBtn.disabled = true; confBtn.textContent = "Verifying…"; }

          try {
            const confRes = await api("/api/account/2fa/confirm", {
              method: "POST",
              body: JSON.stringify({ token })
            });
            state.user.mfaEnabled = 1;

            const backupCodes = confRes.backupCodes || setupRes.backupCodes || [];
            const codesFormatted = backupCodes.join("\n");

            modal.form.innerHTML = `
              <div class="modal-scroll-body">
                <div class="alert alert-success" style="margin-top:0;margin-bottom:14px">
                  <strong>✓ Two-Step Verification (2FA) is now active!</strong>
                </div>
                <h4 style="margin:0 0 8px;font-size:15px">Save Your Emergency Backup Codes</h4>
                <p class="muted" style="font-size:12px;line-height:1.5;margin-bottom:12px">
                  ⚠️ <strong>Save these 8 one-time backup codes immediately.</strong> If you lose access to your authenticator app, these codes are the only way to recover access. They will never be displayed again.
                </p>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:14px">
                  ${backupCodes.map(c => `<code style="font-family:'DM Mono',monospace;font-size:13px;color:var(--green);padding:4px 8px;background:var(--surface-2);border-radius:4px;text-align:center">${esc(c)}</code>`).join("")}
                </div>
                <div style="display:flex;gap:10px;justify-content:center;margin-bottom:12px">
                  <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-backup-codes">Copy All Codes</button>
                  <button type="button" class="btn btn-ghost btn-sm" id="btn-download-backup-codes">Download (.txt)</button>
                </div>
              </div>
              <div class="actions modal-actions">
                <button type="button" class="btn btn-primary" id="btn-finish-2fa" style="width:100%">I Have Stored My Backup Codes</button>
              </div>
            `;

            document.getElementById("btn-copy-backup-codes")?.addEventListener("click", async () => {
              try {
                await navigator.clipboard.writeText(codesFormatted);
                toast("Backup codes copied to clipboard.");
              } catch {
                toast("Copy failed. Select and copy manually.", true);
              }
            });

            document.getElementById("btn-download-backup-codes")?.addEventListener("click", () => {
              const blob = new Blob([`GymLedger 2FA Emergency Backup Codes:\n\n${codesFormatted}\n\nKeep these codes in a secure location. Each code can be used once.`], { type: "text/plain" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "gymledger-backup-codes.txt";
              a.click();
              URL.revokeObjectURL(url);
              toast("Backup codes downloaded.");
            });

            document.getElementById("btn-finish-2fa")?.addEventListener("click", async () => {
              modal.root.remove();
              await refreshPage();
              toast("2FA enabled successfully.");
            });
          } catch (verifyErr) {
            if (errBox) errBox.innerHTML = `<div class="alert alert-danger">${esc(verifyErr.message)}</div>`;
            if (confBtn) { confBtn.disabled = false; confBtn.textContent = "Confirm & Activate 2FA"; }
          }
        });
      } catch (setupErr) {
        toast(setupErr.message, true);
      }
    });
  }

  // 2FA Disable Flow
  const btnDisable2fa = document.getElementById("btn-disable-2fa");
  if (btnDisable2fa) {
    btnDisable2fa.addEventListener("click", () => {
      const modal = openModal("Disable Two-Step Verification", [
        { name: "currentPassword", label: "CURRENT PASSWORD FOR VERIFICATION", type: "password", required: true, span: true, placeholder: "Enter current password" }
      ], "Disable 2FA");

      modal.form.addEventListener("submit", async ev => {
        ev.preventDefault();
        const b = Object.fromEntries(new FormData(modal.form));
        const errBox = document.getElementById("modal-error", modal.form);
        try {
          await api("/api/account/2fa/disable", {
            method: "POST",
            body: JSON.stringify({ currentPassword: b.currentPassword })
          });
          state.user.mfaEnabled = 0;
          modal.root.remove();
          await refreshPage();
          toast("Two-Step Verification (2FA) has been disabled.");
        } catch (err) {
          if (errBox) errBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
        }
      });
    });
  }

  // Revoke Individual Session
  document.querySelectorAll(".btn-revoke-session").forEach(btn => {
    btn.addEventListener("click", async () => {
      const sessId = btn.getAttribute("data-session-id");
      if (!confirm("Are you sure you want to log out this session?")) return;
      try {
        await api(`/api/account/sessions/${encodeURIComponent(sessId)}`, { method: "DELETE" });
        toast("Session logged out.");
        await refreshPage();
      } catch (err) {
        toast(err.message, true);
      }
    });
  });

  // Revoke Other Sessions
  const btnRevokeOthers = document.getElementById("btn-revoke-other-sessions");
  if (btnRevokeOthers) {
    btnRevokeOthers.addEventListener("click", async () => {
      if (!confirm("Log out all other devices? You will remain signed in on this current browser session.")) return;
      try {
        const res = await api("/api/account/sessions/revoke-others", { method: "POST" });
        toast(res.message || "All other sessions have been logged out.");
        await refreshPage();
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  // Change Contact (Email / Phone)
  function openChangeContactModal(type) {
    const isEmail = type === "email";
    const title = isEmail ? "Change Registered Email Address" : "Change Mobile Phone Number";
    const modal = openModal(title, [
      { name: "currentPassword", label: "CURRENT PASSWORD", type: "password", required: true, span: true, placeholder: "Enter your current password" },
      { name: "newValue", label: isEmail ? "NEW EMAIL ADDRESS" : "NEW PHONE NUMBER", type: isEmail ? "email" : "tel", required: true, span: true, placeholder: isEmail ? "owner@example.com" : "9876543210" }
    ], "Send Verification Code ↗");

    modal.form.addEventListener("submit", async ev => {
      ev.preventDefault();
      const b = Object.fromEntries(new FormData(modal.form));
      const errBox = document.getElementById("modal-error", modal.form);
      const submitBtn = modal.form.querySelector("button[type=submit]");
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Verifying & Sending Code…"; }

      try {
        await api("/api/account/change-contact/request", {
          method: "POST",
          body: JSON.stringify({ type, newValue: b.newValue, currentPassword: b.currentPassword })
        });

        modal.form.innerHTML = `
          <div class="modal-scroll-body">
            <div class="alert alert-success" style="margin-top:0;margin-bottom:14px">
              <strong>Verification Code Sent!</strong><br>
              A 6-digit confirmation code was sent to <strong>${esc(b.newValue)}</strong>.
            </div>
            <div id="modal-error"></div>
            <div class="field span-2">
              <label for="contact-confirm-code">6-DIGIT VERIFICATION CODE</label>
              <input type="text" id="contact-confirm-code" required maxlength="6" pattern="[0-9]{6}" inputmode="numeric" placeholder="123456" autocomplete="one-time-code" style="letter-spacing:8px;font-size:22px;font-weight:700;text-align:center;font-family:'DM Mono',monospace;height:48px;background:var(--surface);border:2px solid var(--green);color:var(--green)" autofocus>
              <small class="muted" style="margin-top:4px;display:block">Code expires in 15 minutes. Check your inbox/phone.</small>
            </div>
          </div>
          <div class="actions modal-actions" style="margin-top:16px">
            <button type="button" class="btn btn-ghost" id="btn-cancel-contact-step2">Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-confirm-contact-step2">Confirm &amp; Update ${isEmail ? 'Email' : 'Phone'}</button>
          </div>
        `;

        document.getElementById("btn-cancel-contact-step2")?.addEventListener("click", () => modal.root.remove());

        modal.form.addEventListener("submit", async ev2 => {
          ev2.preventDefault();
          const code = (document.getElementById("contact-confirm-code")?.value || "").trim();
          const step2Err = document.getElementById("modal-error");
          const step2Btn = document.getElementById("btn-confirm-contact-step2");
          if (!/^\d{6}$/.test(code)) {
            if (step2Err) step2Err.innerHTML = `<div class="alert alert-danger">Please enter the 6-digit numeric verification code.</div>`;
            return;
          }
          if (step2Btn) { step2Btn.disabled = true; step2Btn.textContent = "Updating…"; }

          try {
            const confRes = await api("/api/account/change-contact/confirm", {
              method: "POST",
              body: JSON.stringify({ code })
            });
            if (isEmail) state.user.email = b.newValue;
            else state.user.phone = b.newValue;
            modal.root.remove();
            await refreshPage();
            toast(confRes.message || `${isEmail ? 'Email' : 'Phone'} updated successfully.`);
          } catch (confErr) {
            if (step2Err) step2Err.innerHTML = `<div class="alert alert-danger">${esc(confErr.message)}</div>`;
            if (step2Btn) { step2Btn.disabled = false; step2Btn.textContent = `Confirm & Update ${isEmail ? 'Email' : 'Phone'}`; }
          }
        });
      } catch (err) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send Verification Code ↗"; }
      }
    });
  }

  document.getElementById("btn-change-email-modal")?.addEventListener("click", () => openChangeContactModal("email"));
  document.getElementById("btn-change-phone-modal")?.addEventListener("click", () => openChangeContactModal("phone"));

  // Add Receptionist
  document.getElementById("btn-add-staff-modal")?.addEventListener("click", () => {
    const modal = openModal("Add Receptionist Account", [
      { name: "fullName", label: "FULL NAME", required: true, span: true, placeholder: "e.g. Rahul Sharma" },
      { name: "email", label: "LOGIN EMAIL ADDRESS", type: "email", required: true, span: true, placeholder: "receptionist@example.com" },
      { name: "phone", label: "CONTACT PHONE", type: "tel", placeholder: "10-digit mobile number" },
      { name: "password", label: "INITIAL PASSWORD (MIN 10 CHARS)", type: "password", required: true, placeholder: "At least 10 characters" }
    ], "Create Receptionist Account");

    modal.form.addEventListener("submit", async ev => {
      ev.preventDefault();
      const b = Object.fromEntries(new FormData(modal.form));
      const errBox = document.getElementById("modal-error", modal.form);
      const submitBtn = modal.form.querySelector("button[type=submit]");
      if (b.password.length < 10) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger">Initial password must be at least 10 characters.</div>`;
        return;
      }
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Creating account…"; }

      try {
        await api("/api/account/staff", {
          method: "POST",
          body: JSON.stringify({ fullName: b.fullName, email: b.email, phone: b.phone, password: b.password })
        });
        modal.root.remove();
        await refreshPage();
        toast("Receptionist account created successfully.");
      } catch (err) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Create Receptionist Account"; }
      }
    });
  });

  // Staff Toggle Disable & Reset Password
  document.querySelectorAll(".btn-staff-toggle-disable").forEach(btn => {
    btn.addEventListener("click", async () => {
      const staffId = btn.getAttribute("data-staff-id");
      const isCurrentlyDisabled = btn.getAttribute("data-disabled") === "1";
      const actionName = isCurrentlyDisabled ? "enable" : "disable";
      if (!confirm(`Are you sure you want to ${actionName} this staff member's account access?`)) return;

      try {
        const res = await api(`/api/account/staff/${encodeURIComponent(staffId)}/toggle-disable`, { method: "POST" });
        toast(res.message || `Account ${res.isDisabled ? "disabled" : "enabled"}.`);
        await refreshPage();
      } catch (err) {
        toast(err.message, true);
      }
    });
  });

  document.querySelectorAll(".btn-staff-reset-pw").forEach(btn => {
    btn.addEventListener("click", async () => {
      const staffId = btn.getAttribute("data-staff-id");
      const staffEmail = btn.getAttribute("data-staff-email");
      if (!confirm(`Force password reset for ${staffEmail}? A single-use reset link will be emailed.`)) return;

      try {
        const res = await api(`/api/account/staff/${encodeURIComponent(staffId)}/force-reset-password`, { method: "POST" });
        toast(res.message || "Password reset link sent to staff email.");
      } catch (err) {
        toast(err.message, true);
      }
    });
  });

  // Data & Ownership Link
  document.getElementById("btn-nav-data-ownership")?.addEventListener("click", () => {
    state.page = "owner-controls";
    refreshPage();
  });

  // Cancel Scheduled Deletion
  document.getElementById("btn-cancel-scheduled-deletion")?.addEventListener("click", async () => {
    if (!confirm("Cancel the scheduled deletion of your gym workspace? Your account will remain fully active.")) return;
    try {
      const res = await api("/api/account/delete/cancel", { method: "POST" });
      state.user.deletionScheduledAt = null;
      toast(res.message || "Workspace deletion cancelled.");
      await refreshPage();
    } catch (err) {
      toast(err.message, true);
    }
  });

  // Request Workspace Deletion
  document.getElementById("btn-request-workspace-deletion")?.addEventListener("click", () => {
    const gymName = (state.user.gymName || state.user.gym_name || "").trim();
    const modal = openModal("Delete Gym Workspace (7-Day Grace Period)", [
      { name: "currentPassword", label: "ENTER YOUR CURRENT PASSWORD", type: "password", required: true, span: true, placeholder: "Your password" },
      { name: "confirmName", label: `TYPE "${gymName.toUpperCase()}" TO CONFIRM`, type: "text", required: true, span: true, placeholder: gymName.toUpperCase() }
    ], "Schedule Account Deletion");

    modal.form.addEventListener("submit", async ev => {
      ev.preventDefault();
      const b = Object.fromEntries(new FormData(modal.form));
      const errBox = document.getElementById("modal-error", modal.form);
      if (b.confirmName.trim().toUpperCase() !== gymName.toUpperCase()) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger">Gym name confirmation does not match. Please type "${esc(gymName.toUpperCase())}".</div>`;
        return;
      }

      const submitBtn = modal.form.querySelector("button[type=submit]");
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Scheduling deletion…"; }

      try {
        const res = await api("/api/account/delete/request", {
          method: "POST",
          body: JSON.stringify({ currentPassword: b.currentPassword, gymNameConfirm: b.confirmName })
        });
        state.user.deletionScheduledAt = res.scheduledAt;
        modal.root.remove();
        await refreshPage();
        toast("Account deletion scheduled. A cancellation link was sent to your email.");
      } catch (err) {
        if (errBox) errBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Schedule Account Deletion"; }
      }
    });
  });
}

function superAdminPage() {
  const allRows = state.adminGyms || [];
  const allRequests = state.adminAccountRequests || [];
  const pendingRequests = allRequests.filter(r => r.status === "pending");
  const activeTab = state.adminActiveTab || "gyms";
  const selectedIds = new Set(state.adminSelectedGymIds || []);

  // Filter rows
  const query = (state.adminGymSearch || "").toLowerCase().trim();
  const filterStatus = state.adminGymFilterStatus || "all";
  const filtered = allRows.filter(g => {
    if (filterStatus !== "all" && g.status !== filterStatus) return false;
    if (query) {
      const matchName = (g.name || "").toLowerCase().includes(query);
      const matchId = (g.id || "").toLowerCase().includes(query);
      const matchOwner = (g.owner_name || "").toLowerCase().includes(query);
      const matchEmail = (g.owner_email || "").toLowerCase().includes(query);
      if (!matchName && !matchId && !matchOwner && !matchEmail) return false;
    }
    return true;
  });

  const pageSize = Number(state.adminGymPageSize || 15);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(Math.max(1, Number(state.adminGymPage || 1)), totalPages);
  state.adminGymPage = currentPage;

  const startIndex = (currentPage - 1) * pageSize;
  const pagedRows = filtered.slice(startIndex, startIndex + pageSize);

  // Check selectable items on current page (exclude gym_platform_system)
  const selectableOnPage = pagedRows.filter(g => g.id !== "gym_platform_system" && !g.is_system);
  const allPageSelected = selectableOnPage.length > 0 && selectableOnPage.every(g => selectedIds.has(g.id));
  const totalSelectedCount = selectedIds.size;

  return `
    ${pageHead("Super Admin", "Platform-level gym workspace controls, tenant management, and audit logs.", `
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" data-action="admin-create-coupon">＋ Create Coupon</button>
        <button class="btn btn-primary" data-action="admin-create-workspace">＋ Create Gym Space</button>
        <button class="btn btn-ghost" data-action="refresh-admin">↻ Refresh</button>
        <button class="btn btn-ghost" data-action="reset-admin-2fa">⚡ Re-enroll 2FA</button>
        <button class="btn btn-danger" data-action="logout-admin">Log Out</button>
      </div>
    `)}

    <section class="metrics">
      <div class="metric">
        <label>Total workspaces</label>
        <strong>${allRows.length}</strong>
        <small>Registered platforms & gyms</small>
      </div>
      <div class="metric">
        <label>Active workspaces</label>
        <strong>${allRows.filter(g => g.status === "active").length}</strong>
        <small>Currently operational</small>
      </div>
      <div class="metric">
        <label>Suspended workspaces</label>
        <strong>${allRows.filter(g => g.status === "suspended").length}</strong>
        <small>Restricted access</small>
      </div>
      <div class="metric">
        <label>Account Requests</label>
        <strong style="color:${pendingRequests.length > 0 ? '#4ef27a' : 'inherit'}">${pendingRequests.length}</strong>
        <small>${pendingRequests.length > 0 ? `${pendingRequests.length} pending approval` : "All reviewed"}</small>
      </div>
      <div class="metric">
        <label>Active Coupons</label>
        <strong style="color:${(state.adminCoupons || []).filter(c => c.isActive || c.is_active === 1).length > 0 ? '#4ef27a' : 'inherit'}">${(state.adminCoupons || []).filter(c => c.isActive || c.is_active === 1).length}</strong>
        <small>${(state.adminCoupons || []).length} total coupons</small>
      </div>
    </section>

    <!-- Top Admin Navigation Tabs -->
    <div style="display:flex;gap:10px;margin-bottom:20px;border-bottom:1px solid var(--border);padding-bottom:12px;flex-wrap:wrap">
      <button class="btn ${activeTab === 'gyms' ? 'btn-primary' : 'btn-ghost'}" data-action="admin-switch-tab" data-tab="gyms" style="font-weight:700">
        🏢 Gym Workspaces (${allRows.length})
      </button>
      <button class="btn ${activeTab === 'requests' ? 'btn-primary' : 'btn-ghost'}" data-action="admin-switch-tab" data-tab="requests" style="font-weight:700;display:inline-flex;align-items:center;gap:8px">
        📝 Account Requests
        ${pendingRequests.length > 0 ? `
          <span style="background:${activeTab === 'requests' ? '#030504' : '#4ef27a'};color:${activeTab === 'requests' ? '#4ef27a' : '#030504'};font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px">${pendingRequests.length}</span>
        ` : `
          <span style="background:var(--surface-2);color:var(--text-muted);font-size:11px;padding:2px 7px;border-radius:999px">${allRequests.length}</span>
        `}
      </button>
      <button class="btn ${activeTab === 'coupons' ? 'btn-primary' : 'btn-ghost'}" data-action="admin-switch-tab" data-tab="coupons" style="font-weight:700;display:inline-flex;align-items:center;gap:8px">
        🎟️ Coupons (${(state.adminCoupons || []).length})
      </button>
    </div>

    ${activeTab === "gyms" ? `
    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Gym Workspaces</h3>
          <p class="muted" style="font-size:12px;margin:2px 0 0">
            Showing ${filtered.length ? `${startIndex + 1}–${Math.min(startIndex + pageSize, filtered.length)} of ${filtered.length}` : "0"} workspaces
            ${filtered.length !== allRows.length ? `(filtered from ${allRows.length} total)` : ""}
          </p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" data-action="admin-create-workspace">＋ Create Gym Space</button>
          ${totalSelectedCount > 0 ? `
            <button class="btn btn-ghost btn-sm" data-action="admin-deselect-all">Deselect All (${totalSelectedCount})</button>
            <button class="btn btn-danger btn-sm" data-action="admin-bulk-delete-prompt" id="admin-btn-bulk-delete">
              🗑 Delete Selected (${totalSelectedCount})
            </button>
          ` : `
            <button class="btn btn-danger btn-sm" disabled style="opacity:0.4;cursor:not-allowed">
              🗑 Delete Selected (0)
            </button>
          `}
        </div>
      </div>

      <!-- Search, Filter & Page Size Bar -->
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px;background:var(--surface);padding:12px;border-radius:10px;border:1px solid var(--line)">
        <div style="flex:1;min-width:220px">
          <input type="text" id="admin-gym-search-input" class="search" style="width:100%" placeholder="Search gym, owner, email, or ID..." value="${esc(state.adminGymSearch || "")}">
        </div>
        <div>
          <select id="admin-gym-filter-select" style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:9px 12px;color:var(--text);font-size:12px">
            <option value="all" ${filterStatus === "all" ? "selected" : ""}>All Statuses</option>
            <option value="active" ${filterStatus === "active" ? "selected" : ""}>Active Only</option>
            <option value="suspended" ${filterStatus === "suspended" ? "selected" : ""}>Suspended Only</option>
          </select>
        </div>
        <div>
          <select id="admin-gym-pagesize-select" style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:9px 12px;color:var(--text);font-size:12px">
            <option value="15" ${pageSize === 15 ? "selected" : ""}>15 per page</option>
            <option value="30" ${pageSize === 30 ? "selected" : ""}>30 per page</option>
            <option value="50" ${pageSize === 50 ? "selected" : ""}>50 per page</option>
          </select>
        </div>
      </div>

      ${totalSelectedCount > 0 && totalPages > 1 ? `
        <div class="alert" style="background:var(--surface);border-color:var(--border);color:var(--text);font-size:11px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center">
          <span>✓ <strong>${totalSelectedCount}</strong> workspace(s) selected across all pages. Selections are preserved when navigating or filtering.</span>
          <button class="btn btn-ghost btn-sm" data-action="admin-deselect-all" style="font-size:11px;padding:2px 8px">Clear Selection</button>
        </div>
      ` : ""}

      ${pagedRows.length ? `
        <div class="table-wrap">
          <table id="admin-gyms-table">
            <thead>
              <tr>
                <th style="width:40px;text-align:center">
                  <input type="checkbox" id="admin-select-all-checkbox" ${allPageSelected ? "checked" : ""} ${selectableOnPage.length === 0 ? "disabled" : ""} title="Select all on this page">
                </th>
                <th>Gym Workspace</th>
                <th>Owner / Login ID</th>
                <th>Members</th>
                <th>Payments</th>
                <th>Created</th>
                <th>Status</th>
                <th style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${pagedRows.map(g => {
                const isSystem = g.id === "gym_platform_system" || Boolean(g.is_system);
                const isChecked = selectedIds.has(g.id);
                const isSetupPending = !isSystem && (Number(g.onboarding_complete) === 0 || !g.name || !g.name.trim());
                return `
                  <tr id="admin-gym-row-${esc(g.id)}" style="${isChecked ? "background:rgba(16,185,129,0.06)" : ""}">
                    <td style="text-align:center">
                      ${isSystem ? `
                        <span title="Protected platform system workspace cannot be selected or deleted" style="opacity:0.6;font-size:13px;cursor:not-allowed">🔒</span>
                      ` : `
                        <input type="checkbox" class="admin-gym-checkbox" data-gym-id="${esc(g.id)}" ${isChecked ? "checked" : ""}>
                      `}
                    </td>
                    <td>
                      ${isSetupPending ? `
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                          <span style="font-weight:700;color:var(--text)">${esc(g.owner_email || "Workspace")}</span>
                          <span class="badge" style="background:rgba(251,191,36,0.15);color:#fbbf24;border-color:rgba(251,191,36,0.3);font-size:10px;font-weight:600">Setup pending</span>
                        </div>
                        <div class="muted" style="font-size:10px;font-family:'DM Mono',monospace">${esc(g.id)}</div>
                      ` : `
                        <div style="font-weight:700;color:var(--text)">${esc(g.name)}</div>
                        <div class="muted" style="font-size:10px;font-family:'DM Mono',monospace">${esc(g.id)}</div>
                        ${g.address ? `<div class="muted" style="font-size:10px">📍 ${esc(g.address)}</div>` : ""}
                      `}
                    </td>
                    <td>
                      <div>${esc(g.owner_name || "—")}</div>
                      <div class="muted" style="font-size:10px">${esc(g.owner_email || "No email")}</div>
                      ${g.owner_login_id ? `<div style="font-size:10px;font-family:'DM Mono',monospace;color:var(--accent);margin-top:2px">${esc(g.owner_login_id)}</div>` : ""}
                    </td>
                    <td>${g.member_count ?? 0}</td>
                    <td>${g.payment_count ?? 0}</td>
                    <td>${esc((g.created_at || "").slice(0, 10))}</td>
                    <td>
                      ${isSystem ? `
                        <span class="badge" style="background:var(--accent);color:var(--accent);border-color:var(--accent)">System</span>
                      ` : `
                        <span class="badge ${g.status === "suspended" ? "expired" : ""}">${esc(g.status)}</span>
                      `}
                    </td>
                    <td style="text-align:right">
                      ${isSystem ? `
                        <span class="muted" style="font-size:11px">Protected</span>
                      ` : `
                        <div style="display:inline-flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">
                          <button class="btn btn-ghost btn-sm"
                            data-action="admin-reissue-invite"
                            data-gym-id="${esc(g.id)}"
                            data-gym-name="${esc(g.name)}"
                            data-owner-email="${esc(g.owner_email || "")}"
                            title="Generate single-use setup link for owner">
                            Setup Link
                          </button>
                          <button class="btn btn-ghost btn-sm"
                            data-action="admin-reset-owner-pass-prompt"
                            data-gym-id="${esc(g.id)}"
                            data-gym-name="${esc(g.name)}"
                            data-owner-email="${esc(g.owner_email || "")}"
                            title="Assign temporary password">
                            Set Temp Pass
                          </button>
                          <button class="btn ${g.status === "suspended" ? "btn-primary" : "btn-ghost"} btn-sm"
                            data-gym-status="${g.status === "suspended" ? "active" : "suspended"}"
                            data-gym-id="${esc(g.id)}">
                            ${g.status === "suspended" ? "Reactivate" : "Suspend"}
                          </button>
                          <button class="btn btn-danger btn-sm"
                            data-action="admin-single-delete-prompt"
                            data-gym-id="${esc(g.id)}"
                            data-gym-name="${esc(g.name)}"
                            data-member-count="${g.member_count ?? 0}"
                            data-payment-count="${g.payment_count ?? 0}">
                            Delete
                          </button>
                        </div>
                      `}
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>

        <!-- Pagination Bar -->
        ${totalPages > 1 ? `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:12px;border-top:1px solid var(--line);flex-wrap:wrap;gap:8px">
            <span class="muted" style="font-size:12px">Page ${currentPage} of ${totalPages}</span>
            <div style="display:flex;gap:6px">
              <button class="btn btn-ghost btn-sm" data-action="admin-page-prev" ${currentPage <= 1 ? "disabled" : ""}>← Previous</button>
              <button class="btn btn-ghost btn-sm" data-action="admin-page-next" ${currentPage >= totalPages ? "disabled" : ""}>Next →</button>
            </div>
          </div>
        ` : ""}
      ` : `
        <div class="empty">No workspaces match the current search or status filter.</div>
      `}
    </section>
    ` : activeTab === "coupons" ? `
      ${renderAdminCouponsTab()}
    ` : `
    <!-- Account Requests & Applications Panel -->
    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Account Applications &amp; Inbound Requests</h3>
          <p class="muted" style="font-size:12px;margin:2px 0 0">
            Review incoming gym account requests, verify applicant contact numbers, and approve workspaces.
          </p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn btn-ghost btn-sm" data-action="refresh-admin">↻ Refresh Requests</button>
        </div>
      </div>

      ${allRequests.length ? `
        <div class="table-wrap">
          <table id="admin-requests-table">
            <thead>
              <tr>
                <th>Gym Workspace &amp; Applicant</th>
                <th>Contact Information</th>
                <th>Submitted Date</th>
                <th>Status</th>
                <th>Admin Notes</th>
                <th style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${allRequests.map(r => {
                const isPending = r.status === "pending";
                const isApproved = r.status === "approved";
                const isRejected = r.status === "rejected";
                const badgeColor = isPending ? "#fbbf24" : isApproved ? "#4ef27a" : isRejected ? "#f87171" : "#60a5fa";
                const badgeBg = isPending ? "rgba(251,191,36,0.15)" : isApproved ? "rgba(78,242,122,0.15)" : isRejected ? "rgba(248,113,113,0.15)" : "rgba(96,165,250,0.15)";
                return `
                  <tr id="admin-req-row-${esc(r.id)}">
                    <td>
                      <div style="font-weight:700;color:#fff;font-size:14px">${esc(r.gym_name)}</div>
                      <div class="muted" style="font-size:11px;display:flex;align-items:center;gap:4px;margin-top:2px">
                        <span>👤</span> <span>${esc(r.real_name)}</span>
                      </div>
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;gap:6px">
                        <a href="tel:${esc(r.contact_number)}" style="color:var(--accent);font-weight:600;font-size:13px;text-decoration:none">
                          📞 ${esc(r.contact_number)}
                        </a>
                      </div>
                      <div style="margin-top:2px">
                        <a href="mailto:${esc(r.email)}" style="color:var(--text-muted);font-size:12px;text-decoration:none">
                          ✉ ${esc(r.email)}
                        </a>
                      </div>
                    </td>
                    <td>
                      <div style="font-size:12px">${esc((r.created_at || "").slice(0, 10))}</div>
                      <div class="muted" style="font-size:10px">${esc((r.created_at || "").slice(11, 16))} UTC</div>
                    </td>
                    <td>
                      <span class="badge" style="background:${badgeBg};color:${badgeColor};border-color:${badgeColor}">
                        ${esc(r.status || "pending")}
                      </span>
                    </td>
                    <td>
                      <span class="muted" style="font-size:11.5px">${esc(r.admin_notes || "—")}</span>
                    </td>
                    <td style="text-align:right">
                      <div style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
                        <button class="btn btn-ghost btn-sm"
                          data-action="admin-review-request"
                          data-request-id="${esc(r.id)}"
                          title="Review full application details">
                          Review
                        </button>
                        ${isPending ? `
                          <button class="btn btn-primary btn-sm"
                            data-action="admin-quick-approve-request"
                            data-request-id="${esc(r.id)}"
                            data-gym-name="${esc(r.gym_name)}"
                            data-real-name="${esc(r.real_name)}"
                            data-email="${esc(r.email)}"
                            data-phone="${esc(r.contact_number)}"
                            title="Approve and create workspace">
                            Approve ↗
                          </button>
                        ` : isApproved ? `
                          <span style="font-size:12px;color:#4ef27a;font-weight:600;padding:4px 8px">✓ Approved</span>
                        ` : `
                          <button class="btn btn-ghost btn-sm"
                            data-action="admin-quick-approve-request"
                            data-request-id="${esc(r.id)}"
                            data-gym-name="${esc(r.gym_name)}"
                            data-real-name="${esc(r.real_name)}"
                            data-email="${esc(r.email)}"
                            data-phone="${esc(r.contact_number)}">
                            Re-approve
                          </button>
                        `}
                        <button class="btn btn-danger btn-sm"
                          data-action="admin-delete-request"
                          data-request-id="${esc(r.id)}"
                          title="Delete this request">
                          🗑
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty" style="text-align:center;padding:40px 20px">
          <div style="font-size:32px;margin-bottom:8px">📬</div>
          <h4>No Account Requests Yet</h4>
          <p class="muted" style="font-size:13px;max-width:440px;margin:4px auto 0">
            When gym owners submit the "Request an Account" form on gymledger.online, their applications will show up here for your approval.
          </p>
        </div>
      `}
    </section>
    `}

    <!-- Platform Security Audit Log Panel -->
    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Platform Security & Administrative Audit Log</h3>
          <p class="muted">Immutable record of Super Admin actions, workspace deletions, 2FA events, and status changes.</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-action="audit-log">↻ Reload Audit Log</button>
      </div>
      <div id="audit-results"></div>
    </section>
  `;
}

function adminReviewAccountRequestModal(requestId) {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const req = (state.adminAccountRequests || []).find(r => r.id === requestId);
  if (!req) {
    toast("Request not found", true);
    return;
  }

  const isPending = req.status === "pending";
  const isApproved = req.status === "approved";
  const isRejected = req.status === "rejected";

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-md" role="dialog" aria-modal="true" aria-label="Review Account Application">
      <div class="modal-head">
        <h3 style="color:var(--accent)">📝 Account Application Review</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border)">
          <div>
            <span style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em">APPLICATION STATUS</span>
            <div style="margin-top:2px">
              <span class="badge" style="font-size:12px;padding:3px 10px;background:${isPending ? 'rgba(251,191,36,0.15)' : isApproved ? 'rgba(78,242,122,0.15)' : 'rgba(248,113,113,0.15)'};color:${isPending ? '#fbbf24' : isApproved ? '#4ef27a' : '#f87171'}">
                ● ${esc(req.status || "pending").toUpperCase()}
              </span>
            </div>
          </div>
          <div style="text-align:right">
            <span style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em">SUBMITTED ON</span>
            <div style="font-size:12px;color:var(--text);font-family:'DM Mono',monospace">${esc((req.created_at || '').slice(0, 19).replace('T', ' '))}</div>
          </div>
        </div>

        <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:18px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
            <div>
              <label style="font-size:11px;color:var(--text-muted);display:block;margin-bottom:2px">GYM NAME</label>
              <strong style="font-size:15px;color:#fff">${esc(req.gym_name)}</strong>
            </div>
            <div>
              <label style="font-size:11px;color:var(--text-muted);display:block;margin-bottom:2px">REAL NAME (APPLICANT)</label>
              <strong style="font-size:15px;color:var(--accent)">${esc(req.real_name)}</strong>
            </div>
            <div>
              <label style="font-size:11px;color:var(--text-muted);display:block;margin-bottom:2px">CONTACT NUMBER</label>
              <div style="display:flex;align-items:center;gap:8px">
                <strong style="font-size:14px;color:#fff">${esc(req.contact_number)}</strong>
                <a href="tel:${esc(req.contact_number)}" class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:11px;color:var(--accent)" title="Call Applicant">📞 Call</a>
              </div>
            </div>
            <div>
              <label style="font-size:11px;color:var(--text-muted);display:block;margin-bottom:2px">EMAIL ADDRESS</label>
              <div style="display:flex;align-items:center;gap:8px">
                <span style="font-size:13px;color:#fff;word-break:break-all">${esc(req.email)}</span>
                <a href="mailto:${esc(req.email)}" class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:11px" title="Email Applicant">✉ Email</a>
              </div>
            </div>
          </div>
          ${req.user_ip ? `
            <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.06);font-size:11px;color:var(--text-dim)">
              User IP: <code>${esc(req.user_ip)}</code>
            </div>
          ` : ""}
        </div>

        <div class="field" style="margin-bottom:18px">
          <label for="review-admin-notes" style="font-size:12px;font-weight:600;margin-bottom:6px">ADMIN NOTES &amp; VERIFICATION REMARKS</label>
          <textarea id="review-admin-notes" style="width:100%;box-sizing:border-box;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:10px;color:#fff;font-size:13px;min-height:70px" placeholder="e.g. Called owner on phone, verified location, approved for onboarding.">${esc(req.admin_notes || "")}</textarea>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-top:12px;border-top:1px solid var(--border)">
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-ghost btn-sm" id="btn-save-notes">Save Notes</button>
            ${req.status !== "contacted" ? `
              <button type="button" class="btn btn-ghost btn-sm" id="btn-mark-contacted" style="color:#60a5fa">Mark Contacted</button>
            ` : ""}
            ${!isRejected ? `
              <button type="button" class="btn btn-danger btn-sm" id="btn-reject-app">Reject</button>
            ` : ""}
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-modal>Close</button>
            <button type="button" class="btn btn-primary" id="btn-approve-and-create">
              Approve &amp; Provision ↗
            </button>
          </div>
        </div>
      </div>
    </section>
  `;

  document.body.appendChild(back);
  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  $("#btn-save-notes", back)?.addEventListener("click", async () => {
    const notes = $("#review-admin-notes", back)?.value || "";
    try {
      await api(`/api/super-admin/account-requests/${requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ admin_notes: notes })
      });
      req.admin_notes = notes;
      toast("Admin notes saved.");
    } catch (err) {
      toast(err.message, true);
    }
  });

  $("#btn-mark-contacted", back)?.addEventListener("click", async () => {
    const notes = $("#review-admin-notes", back)?.value || "";
    try {
      await api(`/api/super-admin/account-requests/${requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "contacted", admin_notes: notes })
      });
      req.status = "contacted";
      req.admin_notes = notes;
      back.remove();
      renderPage();
      toast("Application marked as contacted.");
    } catch (err) {
      toast(err.message, true);
    }
  });

  $("#btn-reject-app", back)?.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to mark this application as rejected?")) return;
    const notes = $("#review-admin-notes", back)?.value || "";
    try {
      await api(`/api/super-admin/account-requests/${requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "rejected", admin_notes: notes })
      });
      req.status = "rejected";
      req.admin_notes = notes;
      back.remove();
      renderPage();
      toast("Application marked as rejected.");
    } catch (err) {
      toast(err.message, true);
    }
  });

  $("#btn-approve-and-create", back)?.addEventListener("click", () => {
    back.remove();
    adminCreateWorkspaceModal({
      email: req.email,
      gymName: req.gym_name,
      realName: req.real_name,
      phone: req.contact_number,
      requestId: req.id
    });
  });
}

function renderAdminCouponsTab() {
  const coupons = state.adminCoupons || [];
  const query = (state.adminCouponSearch || "").toLowerCase().trim();
  const filtered = coupons.filter(c => {
    if (!query) return true;
    return (c.code || "").toLowerCase().includes(query) || (c.planId || c.plan_id || "").toLowerCase().includes(query);
  });

  return `
    <section class="panel">
      <div class="section-title">
        <div>
          <h3>🎟️ Subscription Coupons</h3>
          <p class="muted" style="font-size:12px;margin:2px 0 0">
            ${coupons.length} coupon(s) configured · ${coupons.filter(c => c.isActive || c.is_active === 1).length} active
          </p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" data-action="admin-create-coupon">＋ Create Coupon</button>
          <button class="btn btn-ghost btn-sm" data-action="refresh-admin">↻ Refresh</button>
        </div>
      </div>

      <div style="margin:12px 0 16px;max-width:360px">
        <input type="text" id="admin-coupon-search-input" class="search" style="width:100%" placeholder="Search coupon code or plan..." value="${esc(state.adminCouponSearch || "")}">
      </div>

      ${filtered.length === 0 ? `
        <div class="empty" style="text-align:center;padding:40px 20px">
          <div style="font-size:32px;margin-bottom:8px">🎟️</div>
          <h4 style="margin:0 0 6px">No coupons found</h4>
          <p class="muted" style="margin:0 0 16px;font-size:13px">Create promotional codes for trial extensions, special partnerships, or plan upgrades.</p>
          <button class="btn btn-primary" data-action="admin-create-coupon">＋ Create First Coupon</button>
        </div>
      ` : `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Plan</th>
                <th>Duration (From Claim)</th>
                <th>Uses (Used / Max)</th>
                <th>Status</th>
                <th style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(c => {
                const isActive = (c.isActive === true || c.is_active === 1);
                const used = Number(c.usedCount ?? c.used_count ?? 0);
                const max = Number(c.maxUses ?? c.max_uses ?? 1);
                const isExhausted = used >= max;
                const isExpired = c.expiresAt && (new Date(c.expiresAt).getTime() < Date.now());
                const planCode = c.planId || c.plan_id || "pro";
                const planBadge = planCode === "premium_plus"
                  ? '<span class="badge" style="background:rgba(0,210,255,0.15);color:#00d2ff;border:1px solid rgba(0,210,255,0.3)">Premium Plus</span>'
                  : planCode === "pro"
                  ? '<span class="badge" style="background:rgba(78,242,122,0.15);color:#4ef27a;border:1px solid rgba(78,242,122,0.3)">Pro</span>'
                  : '<span class="badge" style="background:rgba(255,255,255,0.1);color:var(--text)">Basic</span>';

                let statusBadge = '';
                if (!isActive) {
                  statusBadge = '<span class="badge" style="background:rgba(255,85,85,0.15);color:#ff5555;border:1px solid rgba(255,85,85,0.3)">Disabled</span>';
                } else if (isExpired) {
                  statusBadge = '<span class="badge" style="background:rgba(255,165,0,0.15);color:#ffa500;border:1px solid rgba(255,165,0,0.3)">Expired</span>';
                } else if (isExhausted) {
                  statusBadge = '<span class="badge" style="background:rgba(255,165,0,0.15);color:#ffa500;border:1px solid rgba(255,165,0,0.3)">Limit Reached</span>';
                } else {
                  statusBadge = '<span class="badge" style="background:rgba(78,242,122,0.15);color:#4ef27a;border:1px solid rgba(78,242,122,0.3)">Active</span>';
                }

                return `
                  <tr>
                    <td>
                      <span style="font-family:monospace;font-weight:700;letter-spacing:1px;font-size:13.5px;color:var(--accent)">
                        ${esc(c.code)}
                      </span>
                    </td>
                    <td>${planBadge}</td>
                    <td><strong>${Number(c.durationDays ?? c.duration_days ?? 31)} days</strong></td>
                    <td>
                      <span style="font-weight:600">${used}</span> / ${max}
                    </td>
                    <td>${statusBadge}</td>
                    <td style="text-align:right">
                      <div style="display:inline-flex;gap:6px">
                        <button 
                          class="btn btn-ghost btn-sm" 
                          data-action="admin-toggle-coupon" 
                          data-id="${esc(c.id)}" 
                          data-active="${isActive ? 0 : 1}"
                          title="${isActive ? 'Disable coupon' : 'Enable coupon'}"
                        >
                          ${isActive ? "Disable" : "Enable"}
                        </button>
                        <button 
                          class="btn btn-danger btn-sm" 
                          data-action="admin-delete-coupon" 
                          data-id="${esc(c.id)}" 
                          data-code="${esc(c.code)}"
                          title="Delete coupon"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `}
    </section>
  `;
}

function adminCreateCouponModal() {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-md" role="dialog" aria-modal="true" aria-label="Create Coupon">
      <div class="modal-head">
        <h3 style="color:var(--accent)">🎟️ Create Subscription Coupon</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <p class="muted" style="margin:0 0 14px;font-size:12px">
          Generate promotional or partner subscription coupons that gym owners can redeem to activate plans.
        </p>

        <div id="create-coupon-error" style="display:none;margin-bottom:14px"></div>

        <form id="admin-create-coupon-form">
          <div class="field" style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
              <label for="create-coupon-code" style="margin:0">COUPON CODE *</label>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-generate-coupon-code" style="font-size:11px;padding:2px 8px">⚡ Auto Generate</button>
            </div>
            <input id="create-coupon-code" name="code" type="text" required maxlength="32" placeholder="e.g. GYM-PRO-30" style="text-transform:uppercase;font-family:monospace;letter-spacing:1px;font-weight:700" autocomplete="off">
            <small class="muted" style="display:block;margin-top:4px;font-size:11px">Letters, numbers, dashes, and underscores (3-32 characters).</small>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
            <div class="field">
              <label for="create-coupon-plan">PLAN *</label>
              <select id="create-coupon-plan" name="planId" required>
                <option value="basic">Basic (Unlimited members)</option>
                <option value="pro" selected>Pro (Unlimited members)</option>
                <option value="premium_plus">Premium Plus (Unlimited members)</option>
              </select>
            </div>

            <div class="field">
              <label for="create-coupon-duration">SUBSCRIPTION DURATION (DAYS) *</label>
              <input id="create-coupon-duration" name="durationDays" type="number" min="1" max="3650" value="31" required>
              <small class="muted" style="display:block;margin-top:4px;font-size:11px">Gym owner ke claim karne ke din se 31 din baad automatic expire ho jayega.</small>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px">
            <div class="field">
              <label for="create-coupon-max-uses">MAX USAGE LIMIT *</label>
              <input id="create-coupon-max-uses" name="maxUses" type="number" min="1" max="100000" value="1" required>
              <small class="muted" style="display:block;margin-top:4px;font-size:11px">1 = Single user, &gt;1 = Multiple users</small>
            </div>

            <div class="field">
              <label for="create-coupon-status">STATUS *</label>
              <select id="create-coupon-status" name="isActive" required>
                <option value="1" selected>Active</option>
                <option value="0">Inactive / Disabled</option>
              </select>
            </div>
          </div>

          <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-create-coupon">Create Coupon</button>
          </div>
        </form>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  const codeInput = $("#create-coupon-code", back);
  const planSelect = $("#create-coupon-plan", back);
  const form = $("#admin-create-coupon-form", back);
  const errBox = $("#create-coupon-error", back);
  const submitBtn = $("#btn-submit-create-coupon", back);

  $("#btn-generate-coupon-code", back)?.addEventListener("click", () => {
    const plan = planSelect ? planSelect.value : "pro";
    const prefix = plan === "premium_plus" ? "PREM" : plan === "basic" ? "BASIC" : "PRO";
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rnd = "";
    for (let i = 0; i < 6; i++) rnd += chars.charAt(Math.floor(Math.random() * chars.length));
    if (codeInput) {
      codeInput.value = `GYM-${prefix}-${rnd}`;
      codeInput.focus();
    }
  });

  form?.addEventListener("submit", async ev => {
    ev.preventDefault();
    const code = String(codeInput?.value || "").trim().toUpperCase();
    const planId = planSelect?.value || "pro";
    const durationDays = parseInt($("#create-coupon-duration", back)?.value, 10) || 31;
    const maxUses = parseInt($("#create-coupon-max-uses", back)?.value, 10) || 1;
    const isActive = parseInt($("#create-coupon-status", back)?.value, 10) === 1;

    if (!code) {
      if (errBox) {
        errBox.className = "alert alert-error";
        errBox.textContent = "Coupon code is required.";
        errBox.style.display = "block";
      }
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating...";
    if (errBox) errBox.style.display = "none";

    try {
      const payload = {
        code,
        plan_id: planId,
        duration_days: durationDays,
        max_uses: maxUses,
        is_active: isActive ? 1 : 0,
        expires_at: null
      };

      const res = await api("/api/coupons", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      back.remove();
      toast(res.message || "Coupon created successfully!");
      const cpn = await api("/api/coupons");
      state.adminCoupons = cpn.coupons || [];
      renderPage();
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Create Coupon";
      const msg = err.message || "Failed to create coupon.";
      if (errBox) {
        errBox.className = "alert alert-error";
        errBox.textContent = msg;
        errBox.style.display = "block";
      }
      toast(msg, true);
    }
  });
}

function adminCreateWorkspaceModal(initialData = {}) {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const emailVal = initialData?.email || "";
  const gymNameVal = initialData?.gymName || "";
  const realNameVal = initialData?.realName || "";
  const requestId = initialData?.requestId || null;

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-md" role="dialog" aria-modal="true" aria-label="Create Gym Space">
      <div class="modal-head">
        <h3 style="color:var(--accent)">＋ Create Gym Space</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        ${gymNameVal ? `
          <div class="alert" style="background:rgba(78,242,122,0.1);border-color:rgba(78,242,122,0.3);color:#4ef27a;font-size:12.5px;margin:0 0 14px">
            Approving application for <strong>${esc(gymNameVal)}</strong> (${esc(realNameVal || emailVal)}).
          </div>
        ` : ""}
        <p class="muted" style="margin:0 0 14px;font-size:12px">
          Provision a gym space and owner login. The owner will complete their gym name, contact, and location during the first-login setup wizard.
        </p>

        <div id="create-workspace-error"></div>

        <form id="admin-create-workspace-form">
          <div class="field" style="margin-bottom:14px">
            <label for="create-owner-email">OWNER EMAIL *</label>
            <input id="create-owner-email" name="email" type="email" required maxlength="254" placeholder="e.g. owner@gym.com" value="${esc(emailVal)}" autocomplete="off">
          </div>

          <div class="field" style="margin-bottom:18px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
              <label for="create-owner-password" style="margin:0">PASSWORD *</label>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-generate-password" style="font-size:11px;padding:2px 8px">🎲 Generate password</button>
            </div>
            <div style="position:relative">
              <input id="create-owner-password" name="password" type="text" required minlength="8" maxlength="128" placeholder="Enter or generate password" autocomplete="new-password">
              <button type="button" id="toggle-create-password" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--muted);cursor:pointer;font-size:13px">👁</button>
            </div>
            <small class="muted" style="display:block;margin-top:4px;font-size:11px">The generated password will be shown once after creation so you can copy it.</small>
          </div>

          <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-create-workspace">Create Gym Space</button>
          </div>
        </form>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  const form = $("#admin-create-workspace-form", back);
  const passInput = $("#create-owner-password", back);

  $("#btn-generate-password", back)?.addEventListener("click", () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
    let pwd = "";
    for (let i = 0; i < 16; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    if (passInput) {
      passInput.value = pwd;
      passInput.type = "text";
    }
  });

  $("#toggle-create-password", back)?.addEventListener("click", () => {
    if (passInput) passInput.type = passInput.type === "password" ? "text" : "password";
  });

  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const btn = $("#btn-submit-create-workspace", back);
    const b = Object.fromEntries(new FormData(form));
    const rawPassword = String(b.password || "");
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/super-admin/gyms", {
          method: "POST",
          body: JSON.stringify({ email: b.email, password: rawPassword })
        });
      }, { savedLabel: "Gym Created ✓" });
      back.remove();
      if (requestId) {
        await api(`/api/super-admin/account-requests/${requestId}`, {
          method: "PATCH",
          body: JSON.stringify({ status: "approved", admin_notes: `Approved and workspace provisioned (${res.workspaceId || b.email})` })
        }).catch(() => {});
      }
      state.adminGyms = (await api("/api/super-admin/gyms")).items;
      try {
        const ar = await api("/api/super-admin/account-requests");
        state.adminAccountRequests = ar.items || [];
      } catch {}
      renderPage();
      adminWorkspaceCreatedSuccessModal(res, rawPassword);
      toast(`Gym space for "${b.email}" created successfully!`);
    } catch (err) {
      $("#create-workspace-error", back).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

function adminWorkspaceCreatedSuccessModal(data, plainPassword = "") {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  const ownerEmail = data.user?.email || data.owner?.email || "";
  const ownerLoginId = data.user?.ownerLoginId || data.owner?.ownerLoginId || "";
  const workspaceId = data.gym?.id || "";

  back.innerHTML = `
    <section class="modal modal-md" role="dialog" aria-modal="true" aria-label="Gym Space Created">
      <div class="modal-head">
        <h3 style="color:var(--accent)">✓ Gym Space Created</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <div style="background:var(--surface-2);border:1px solid var(--accent);border-radius:10px;padding:16px;margin-bottom:16px">
          <div style="display:flex;align-items:center;gap:8px">
            <span style="font-size:16px;font-weight:700;color:var(--text)">${esc(ownerEmail)}</span>
            <span class="badge" style="background:rgba(251,191,36,0.15);color:#fbbf24;border-color:rgba(251,191,36,0.3);font-size:10px;font-weight:600">Setup pending</span>
          </div>
          <div class="muted" style="font-size:11px;font-family:'DM Mono',monospace;margin-top:4px">Workspace ID: ${esc(workspaceId)} · Owner Login ID: ${esc(ownerLoginId)}</div>
        </div>

        ${plainPassword ? `
          <div style="background:var(--surface);border:1px solid var(--accent);border-radius:10px;padding:14px;margin-bottom:16px">
            <label style="font-size:11px;font-weight:700;color:var(--accent);display:block;margin-bottom:6px">GENERATED PASSWORD (COPY NOW)</label>
            <div style="display:flex;gap:6px">
              <input type="text" readonly value="${esc(plainPassword)}" id="created-owner-pass-input" style="font-size:13px;font-family:'DM Mono',monospace;flex:1;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:6px;padding:8px">
              <button class="btn btn-primary btn-sm" id="btn-copy-owner-pass">📋 Copy Password</button>
            </div>
            <p style="color:#fbbf24;font-size:11px;margin:8px 0 0">
              ⚠️ Make sure to copy this password now to share with the owner. Passwords are never stored in plain text and cannot be retrieved again.
            </p>
          </div>
        ` : ""}

        <div style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:16px">
          <label style="font-size:11px;font-weight:700;color:var(--text);display:block;margin-bottom:6px">CREDENTIALS SUMMARY TO SEND TO OWNER</label>
          <textarea readonly id="created-full-welcome-msg" rows="6" style="width:100%;font-size:11px;font-family:'DM Mono',monospace;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:6px;padding:8px">${
            `Welcome to GymLedger!\n\nYour gym workspace has been created. Please log in to complete your gym setup wizard.\n\n` +
            `Login URL: ${window.location.origin}\n` +
            `Email: ${ownerEmail}\n` +
            `Owner Login ID: ${ownerLoginId}\n` +
            (plainPassword ? `Password: ${plainPassword}\n\n` : `\n`) +
            `Upon first login, the setup wizard will guide you to enter your gym name, contact number, and location details.`
          }</textarea>
          <div style="display:flex;justify-content:flex-end;margin-top:6px">
            <button class="btn btn-ghost btn-sm" id="btn-copy-welcome-msg">📋 Copy Full Credentials</button>
          </div>
        </div>

        <div class="modal-actions" style="display:flex;justify-content:flex-end">
          <button type="button" class="btn btn-primary" data-close-modal>Done</button>
        </div>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  $("#btn-copy-owner-pass", back)?.addEventListener("click", async () => {
    const inp = $("#created-owner-pass-input", back);
    if (inp) {
      await navigator.clipboard.writeText(inp.value).catch(() => {});
      toast("Password copied to clipboard!");
    }
  });

  $("#btn-copy-welcome-msg", back)?.addEventListener("click", async () => {
    const txt = $("#created-full-welcome-msg", back);
    if (txt) {
      await navigator.clipboard.writeText(txt.value).catch(() => {});
      toast("Full credentials copied to clipboard!");
    }
  });
}

function adminReissueInviteModal(gymId, gymName, ownerEmail) {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-sm" role="dialog" aria-modal="true" aria-label="Re-issue Setup Link">
      <div class="modal-head">
        <h3 style="color:var(--accent)">✉ Re-Issue Setup Link</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <p style="font-size:12px;margin:0 0 12px">
          Generate a fresh single-use password setup link for <strong>${esc(gymName)}</strong> (${esc(ownerEmail)}). Any previous unused invitation link will be invalidated.
        </p>
        <div id="reissue-invite-result"></div>
        <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
          <button type="button" class="btn btn-primary" id="btn-confirm-reissue-invite">Generate Fresh Link</button>
        </div>
      </div>
    </section>
  `;

  document.body.appendChild(back);
  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  $("#btn-confirm-reissue-invite", back)?.addEventListener("click", async () => {
    const btn = $("#btn-confirm-reissue-invite", back);
    btn.disabled = true;
    btn.textContent = "Generating...";
    try {
      const res = await api(`/api/super-admin/gyms/${gymId}/invite`, { method: "POST", body: "{}" });
      $("#reissue-invite-result", back).innerHTML = `
        <div style="background:var(--surface);border:1px solid var(--accent);border-radius:8px;padding:12px;margin-top:10px">
          <label style="font-size:11px;font-weight:700;color:var(--accent);display:block;margin-bottom:6px">NEW SETUP LINK (VALID FOR 7 DAYS)</label>
          <input type="text" readonly value="${esc(res.invitationLink)}" id="reissued-link-input" style="font-size:11px;font-family:'DM Mono',monospace;width:100%;background:var(--surface);margin-bottom:8px">
          <button class="btn btn-primary btn-sm" id="btn-copy-reissued-link" style="width:100%">📋 Copy Setup Link</button>
        </div>
      `;
      btn.style.display = "none";
      $("#btn-copy-reissued-link", back)?.addEventListener("click", async () => {
        const inp = $("#reissued-link-input", back);
        if (inp) {
          await navigator.clipboard.writeText(inp.value).catch(() => {});
          toast("Setup link copied!");
        }
      });
      toast("Fresh setup link generated.");
    } catch (err) {
      btn.disabled = false;
      btn.textContent = "Generate Fresh Link";
      $("#reissue-invite-result", back).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

function adminResetOwnerPassModal(gymId, gymName, ownerEmail) {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-sm" role="dialog" aria-modal="true" aria-label="Set Temporary Password">
      <div class="modal-head">
        <h3 style="color:#fbbf24">🔑 Set Temporary Password</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <p style="font-size:12px;margin:0 0 12px">
          Assign a temporary password for <strong>${esc(gymName)}</strong> (${esc(ownerEmail)}). The owner will be required to change it at next login.
        </p>
        <div id="reset-pass-error"></div>
        <form id="admin-reset-pass-form">
          <div class="field" style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
              <label for="admin-new-temp-pass" style="margin:0">TEMPORARY PASSWORD *</label>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-gen-temp-reset-pass" style="font-size:10px;padding:2px 6px">🎲 Generate</button>
            </div>
            <input id="admin-new-temp-pass" name="temporaryPassword" type="text" required minlength="12" maxlength="128" placeholder="Enter at least 12 characters">
          </div>
          <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-reset-temp-pass">Save Temporary Password</button>
          </div>
        </form>
      </div>
    </section>
  `;

  document.body.appendChild(back);
  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  const tempInp = $("#admin-new-temp-pass", back);
  $("#btn-gen-temp-reset-pass", back)?.addEventListener("click", () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
    let pwd = "";
    for (let i = 0; i < 16; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    tempInp.value = pwd;
  });

  const form = $("#admin-reset-pass-form", back);
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const btn = $("#btn-submit-reset-temp-pass", back);
    try {
      await withSaveToggle(btn, async () => {
        await api(`/api/super-admin/gyms/${gymId}/reset-password`, {
          method: "POST",
          body: JSON.stringify({ temporaryPassword: tempInp.value })
        });
      }, { savedLabel: "Password Set ✓" });
      back.remove();
      toast("Temporary password set successfully. Owner must change it at next login.");
    } catch (err) {
      $("#reset-pass-error", back).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

function setupPasswordPage() {
  return `
    <main class="auth-wrap">
      <section class="auth-card" style="max-width:440px">
        ${brand()}
        <h1 id="setup-pass-heading" style="margin-top:24px">Set Your Password</h1>
        <div id="setup-pass-info" class="muted" style="font-size:12px;margin-bottom:14px">
          Verifying your secure invitation link...
        </div>
        <div id="setup-pass-error"></div>

        <form class="form" id="setup-pass-form" style="display:none">
          <div class="field">
            <label for="setup-new-password">NEW PASSWORD (12+ CHARACTERS) *</label>
            <input id="setup-new-password" name="newPassword" type="password" required minlength="12" maxlength="128" placeholder="Create a strong password" autocomplete="new-password">
          </div>
          <div class="field">
            <label for="setup-confirm-password">CONFIRM NEW PASSWORD *</label>
            <input id="setup-confirm-password" name="confirmPassword" type="password" required minlength="12" maxlength="128" placeholder="Repeat your new password" autocomplete="new-password">
          </div>
          <button class="btn btn-primary" type="submit" id="setup-pass-submit-btn">Set Password & Enter Workspace ↗</button>
        </form>

        <div id="setup-pass-invalid" style="display:none">
          <div class="alert" style="margin-bottom:14px">
            This invitation link is invalid or has expired. Please contact your platform Super Admin for a fresh invitation.
          </div>
          <a href="/login" class="btn btn-ghost" style="width:100%;text-align:center">Go to Owner Login</a>
        </div>
      </section>
    </main>
  `;
}

async function initSetupPasswordEvents() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token") || "";

  if (!token) {
    const invalidDiv = $("#setup-pass-invalid");
    const infoDiv = $("#setup-pass-info");
    if (infoDiv) infoDiv.style.display = "none";
    if (invalidDiv) invalidDiv.style.display = "block";
    return;
  }

  try {
    const data = await api(`/api/auth/setup-password/verify?token=${encodeURIComponent(token)}`);
    const infoDiv = $("#setup-pass-info");
    const form = $("#setup-pass-form");
    if (infoDiv) {
      infoDiv.innerHTML = `Welcome, <strong>${esc(data.ownerName)}</strong>! Establish your password for <strong>${esc(data.gymName)}</strong> (<code>${esc(data.email)}</code>).`;
    }
    if (form) form.style.display = "block";

    form.addEventListener("submit", async ev => {
      ev.preventDefault();
      const p1 = $("#setup-new-password").value;
      const p2 = $("#setup-confirm-password").value;
      if (p1 !== p2) {
        $("#setup-pass-error").innerHTML = `<div class="alert">Passwords do not match.</div>`;
        return;
      }
      if (p1.length < 12) {
        $("#setup-pass-error").innerHTML = `<div class="alert">Password must be at least 12 characters.</div>`;
        return;
      }

      const btn = $("#setup-pass-submit-btn");
      btn.disabled = true;
      btn.textContent = "Setting password...";

      try {
        const res = await api("/api/auth/setup-password", {
          method: "POST",
          body: JSON.stringify({ token, newPassword: p1 })
        });
        state.user = res.user;
        state.page = "dashboard";
        window.history.pushState(null, "", "/");
        await refreshPage();
        toast("Password established! Welcome to your gym workspace.");
      } catch (err) {
        btn.disabled = false;
        btn.textContent = "Set Password & Enter Workspace ↗";
        $("#setup-pass-error").innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      }
    });
  } catch (err) {
    const infoDiv = $("#setup-pass-info");
    const invalidDiv = $("#setup-pass-invalid");
    if (infoDiv) infoDiv.style.display = "none";
    if (invalidDiv) {
      invalidDiv.style.display = "block";
      const al = invalidDiv.querySelector(".alert");
      if (al) al.textContent = err.message || "Invalid or expired invitation link.";
    }
  }
}

function ownerChangePasswordModal() {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-sm" role="dialog" aria-modal="true" aria-label="Update Temporary Password">
      <div class="modal-head">
        <h3 style="color:#fbbf24">🔒 Update Temporary Password</h3>
      </div>
      <div class="modal-scroll-body">
        <p class="muted" style="font-size:12px;margin:0 0 14px">
          You are currently using a temporary password assigned by your Super Admin. Please set your permanent password to continue.
        </p>

        <div id="change-pass-error"></div>

        <form id="owner-change-pass-form">
          <div class="field" style="margin-bottom:12px">
            <label for="change-cur-pass">CURRENT (TEMPORARY) PASSWORD *</label>
            <input id="change-cur-pass" name="currentPassword" type="password" required autocomplete="current-password">
          </div>
          <div class="field" style="margin-bottom:12px">
            <label for="change-new-pass">NEW PASSWORD (12+ CHARACTERS) *</label>
            <input id="change-new-pass" name="newPassword" type="password" required minlength="12" maxlength="128" autocomplete="new-password">
          </div>
          <div class="field" style="margin-bottom:16px">
            <label for="change-conf-pass">CONFIRM NEW PASSWORD *</label>
            <input id="change-conf-pass" name="confirmPassword" type="password" required minlength="12" maxlength="128" autocomplete="new-password">
          </div>
          <button type="submit" class="btn btn-primary" id="btn-submit-change-pass" style="width:100%">Update Password & Continue ↗</button>
        </form>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  const form = $("#owner-change-pass-form", back);
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const cur = $("#change-cur-pass", back).value;
    const p1 = $("#change-new-pass", back).value;
    const p2 = $("#change-conf-pass", back).value;

    if (p1 !== p2) {
      $("#change-pass-error", back).innerHTML = `<div class="alert">New passwords do not match.</div>`;
      return;
    }
    if (p1.length < 12) {
      $("#change-pass-error", back).innerHTML = `<div class="alert">New password must be at least 12 characters.</div>`;
      return;
    }

    const btn = $("#btn-submit-change-pass", back);
    try {
      await withSaveToggle(btn, async () => {
        await api("/api/auth/change-password", {
          method: "POST",
          body: JSON.stringify({ currentPassword: cur, newPassword: p1 })
        });
      }, { savedLabel: "Password Updated ✓" });
      state.user.mustChangePassword = false;
      back.remove();
      toast("Password updated successfully! Welcome to your dashboard.");
    } catch (err) {
      $("#change-pass-error", back).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

function adminSingleDeleteModal(gymId, gymName, memberCount, paymentCount) {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-md" role="dialog" aria-modal="true" aria-label="Delete Gym Workspace">
      <div class="modal-head">
        <h3 style="color:#f87171">⚠️ Permanently Delete Workspace</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <div id="single-delete-error"></div>
        <p style="margin:0 0 12px;font-size:13px;color:var(--text)">
          You are about to permanently delete <strong>${esc(gymName)}</strong>.
        </p>

        <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px;font-size:12px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div><span class="muted">Workspace ID:</span> <code style="font-size:11px">${esc(gymId)}</code></div>
            <div><span class="muted">Members:</span> <strong>${memberCount}</strong></div>
            <div><span class="muted">Payments:</span> <strong>${paymentCount}</strong></div>
            <div><span class="muted">Platform Scope:</span> <span>Tenant isolated</span></div>
          </div>
        </div>

        <div class="alert" style="background:#261215;border-color:#5c1d24;color:#fca5a5;font-size:11px;margin-bottom:14px;line-height:1.5">
          <strong>⚠️ Safe Deletion Policy & Impact:</strong>
          <ul style="margin:6px 0 0 16px;padding:0">
            <li><strong>Permanent Deletion:</strong> All associated member records, membership plans, daily check-ins, fee invoices, expenses, and staff entries will be permanently removed.</li>
            <li><strong>Audit Log Retention:</strong> Security audit logs and administrator activity trails are strictly preserved for compliance and forensics.</li>
            <li><strong>Need a reversible option?</strong> Use <strong>Suspend</strong> instead if you only want to temporarily block workspace access without losing data.</li>
          </ul>
        </div>

        <form id="single-delete-form">
          <div class="field" style="margin-bottom:14px">
            <label style="display:flex;gap:8px;align-items:flex-start;font-size:12px;cursor:pointer">
              <input type="checkbox" id="single-delete-confirm-cb" required style="margin-top:3px;accent-color:var(--accent)">
              <span>I confirm that I want to permanently delete this gym workspace and all associated operational records.</span>
            </label>
          </div>
          <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-danger" id="single-delete-submit-btn">Permanently Delete Workspace</button>
          </div>
        </form>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  const form = $("#single-delete-form", back);
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const submitBtn = $("#single-delete-submit-btn", back);
    submitBtn.disabled = true;
    submitBtn.textContent = "Deleting workspace...";

    try {
      await api(`/api/super-admin/gyms/${gymId}`, { method: "DELETE" });
      back.remove();
      state.adminSelectedGymIds = (state.adminSelectedGymIds || []).filter(id => id !== gymId);
      state.adminGyms = (await api("/api/super-admin/gyms")).items;
      renderPage();
      toast(`Workspace "${gymName}" permanently deleted.`);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Permanently Delete Workspace";
      $("#single-delete-error", back).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

function adminBulkDeleteModal() {
  const selectedIds = (state.adminSelectedGymIds || []).filter(id => id !== "gym_platform_system");
  if (!selectedIds.length) {
    toast("No eligible workspaces selected for deletion.", true);
    return;
  }

  const gymsMap = new Map((state.adminGyms || []).map(g => [g.id, g]));
  const targetGyms = selectedIds.map(id => gymsMap.get(id)).filter(Boolean);

  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal modal-lg" role="dialog" aria-modal="true" aria-label="Bulk Delete Workspaces">
      <div class="modal-head">
        <h3 style="color:#f87171">🗑 Bulk Delete Gym Workspaces (${targetGyms.length})</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="modal-scroll-body">
        <div id="bulk-delete-error"></div>
        <div id="bulk-delete-content">
          <p style="margin:0 0 10px;font-size:13px;color:var(--text)">
            You have selected <strong>${targetGyms.length}</strong> workspace(s) for permanent deletion.
          </p>

          <!-- Review Table of Selected Workspaces -->
          <div style="max-height:160px;overflow-y:auto;border:1px solid var(--border);border-radius:10px;margin-bottom:14px;background:var(--bg)">
            <table style="font-size:11px">
              <thead>
                <tr>
                  <th>Gym Workspace</th>
                  <th>Workspace ID</th>
                  <th>Members</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${targetGyms.map(g => `
                  <tr>
                    <td><strong>${esc(g.name)}</strong></td>
                    <td><code style="font-size:10px">${esc(g.id)}</code></td>
                    <td>${g.member_count ?? 0}</td>
                    <td><span class="badge ${g.status==='suspended'?'expired':''}">${esc(g.status)}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="alert" style="background:#261215;border-color:#5c1d24;color:#fca5a5;font-size:11px;margin-bottom:14px;line-height:1.5">
            <strong>⚠️ Safe Deletion Policy & Retention:</strong>
            <ul style="margin:6px 0 0 16px;padding:0">
              <li><strong>Atomic Batch Execution:</strong> Operational records (members, plans, check-ins, invoices, payments, staff) will be permanently expunged for each selected workspace.</li>
              <li><strong>Audit Log Retention:</strong> Security audit logs and administrator activity trails are strictly preserved for compliance and fraud detection.</li>
              <li><strong>Protected Workspaces:</strong> The system workspace (<code>gym_platform_system</code>) is automatically protected and excluded from deletion.</li>
            </ul>
          </div>

          <form id="bulk-delete-form">
            <div style="background:var(--surface);border:1px solid var(--surface-2);border-radius:12px;padding:14px;margin-bottom:14px">
              <h4 style="margin:0 0 10px;font-size:13px;color:var(--text)">🔐 Super Admin Re-Authentication Required</h4>
              <p class="muted" style="font-size:11px;margin:0 0 12px">
                In accordance with security requirements, bulk deletion requires password verification and a fresh 6-digit Authenticator TOTP code.
              </p>

              <div class="field" style="margin-bottom:10px">
                <label for="bulk-auth-password" style="font-size:10px">SUPER ADMIN PASSWORD</label>
                <div style="position:relative;display:flex;align-items:center">
                  <input id="bulk-auth-password" name="password" type="password" required placeholder="Enter your Super Admin password" style="width:100%">
                  <button type="button" id="bulk-pwd-toggle-btn" class="btn-toggle-pwd" style="position:absolute;right:8px;background:none;border:none;color:var(--muted);cursor:pointer;font-size:14px" title="Show/Hide password">👁</button>
                </div>
              </div>

              <div class="field">
                <label for="bulk-auth-totp" style="font-size:10px">6-DIGIT AUTHENTICATOR CODE (TOTP)</label>
                <input id="bulk-auth-totp" name="totpCode" type="text" inputmode="numeric" pattern="[0-9]{6}|[a-zA-Z0-9-]{8,}" maxlength="16" required placeholder="123456 (or backup code)" style="font-family:'DM Mono',monospace;letter-spacing:2px;font-size:14px">
                <small class="muted" style="font-size:10px;display:block;margin-top:4px">Open Google Authenticator or Microsoft Authenticator and enter the active 6-digit code.</small>
              </div>
            </div>

            <div class="modal-actions" style="display:flex;justify-content:flex-end;gap:8px">
              <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
              <button type="submit" class="btn btn-danger" id="bulk-delete-submit-btn">
                Confirm & Permanently Delete (${targetGyms.length})
              </button>
            </div>
          </form>
        </div>

        <!-- Outcome Report Container -->
        <div id="bulk-delete-report" style="display:none"></div>
      </div>
    </section>
  `;

  document.body.appendChild(back);

  $("[data-close-modal]", back)?.addEventListener("click", () => back.remove());
  back.addEventListener("click", ev => { if (ev.target === back) back.remove(); });

  const pwdInput = $("#bulk-auth-password", back);
  const toggleBtn = $("#bulk-pwd-toggle-btn", back);
  toggleBtn?.addEventListener("click", () => {
    if (pwdInput.type === "password") {
      pwdInput.type = "text";
      toggleBtn.textContent = "🙈";
    } else {
      pwdInput.type = "password";
      toggleBtn.textContent = "👁";
    }
  });

  const form = $("#bulk-delete-form", back);
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const submitBtn = $("#bulk-delete-submit-btn", back);
    submitBtn.disabled = true;
    submitBtn.textContent = "Deleting workspaces in progress...";

    const password = pwdInput.value;
    const totpCode = $("#bulk-auth-totp", back).value.trim();

    try {
      const res = await api("/api/super-admin/gyms/bulk-delete", {
        method: "POST",
        body: JSON.stringify({
          workspaceIds: selectedIds,
          password,
          totpCode
        })
      });

      state.adminSelectedGymIds = [];
      state.adminGyms = (await api("/api/super-admin/gyms")).items;
      renderPage();

      $("#bulk-delete-content", back).style.display = "none";
      const reportBox = $("#bulk-delete-report", back);
      reportBox.style.display = "block";
      reportBox.innerHTML = `
        <div class="alert success" style="margin-bottom:14px;font-size:13px">
          ✓ <strong>Bulk Deletion Completed:</strong> ${res.deletedCount} of ${res.totalRequested} workspace(s) permanently deleted.
        </div>
        ${res.skippedCount ? `
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:10px;font-size:11px">
            <strong>Skipped (${res.skippedCount}):</strong>
            <ul style="margin:4px 0 0 16px;padding:0">
              ${(res.skipped || []).map(s => `<li><code>${esc(s.id)}</code>: ${esc(s.reason)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}
        ${res.failedCount ? `
          <div class="alert" style="margin-bottom:10px;font-size:11px">
            <strong>Failed (${res.failedCount}):</strong>
            <ul style="margin:4px 0 0 16px;padding:0">
              ${(res.failed || []).map(f => `<li><code>${esc(f.id)}</code>: ${esc(f.reason || f.error)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}
        <div style="text-align:right;margin-top:16px">
          <button class="btn btn-primary" type="button" id="bulk-delete-close-done-btn">Done</button>
        </div>
      `;
      $("#bulk-delete-close-done-btn", reportBox)?.addEventListener("click", () => back.remove());
      toast(`Bulk deletion complete: ${res.deletedCount} deleted.`);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = `Confirm & Permanently Delete (${targetGyms.length})`;
      $("#bulk-delete-error", back).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

function businessSuitePage() {
  const o=state.operations||{}, branches=o.branches||[], staff=o.staff||[], workouts=o.workouts||[], reminders=o.reminders||[];
  const memberOptions=state.members.map(m=>`<option value="${esc(m.id)}">${esc(m.full_name)} · ${esc(m.phone)}</option>`).join("");
  const branchOptions=`<option value="">No branch / main gym</option>`+branches.map(b=>`<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("");
  const workoutOptions=workouts.map(w=>`<option value="${esc(w.id)}">${esc(w.name)}</option>`).join("");
  const openInvoices=(state.invoices||[]).filter(i=>Number(i.balance_paise)>0);
  const invoiceOptions=openInvoices.map(i=>`<option value="${esc(i.id)}">${esc(i.member_name)} · ${esc(i.title)} · balance ${money(i.balance_paise)}</option>`).join("");
  return `
    ${pageHead("Business suite","Manage branches, expenses, staff directory, workout plans, member progress and reminders.",`<button class="btn btn-primary" data-action="export-business">Export business data ↗</button>`)}
    <section class="metrics"><div class="metric"><label>Collections this month</label><strong>${money(o.monthlyCollectionsPaise||0)}</strong><small>Recorded payment income</small></div><div class="metric"><label>Expenses this month</label><strong>${money(o.monthlyExpensesPaise||0)}</strong><small>Recorded operating costs</small></div><div class="metric"><label>Operating surplus</label><strong>${money(o.estimatedOperatingSurplusPaise||0)}</strong><small>Collections minus recorded expenses</small></div><div class="metric"><label>Branches</label><strong>${branches.length}</strong><small>Locations under this workspace</small></div><div class="metric"><label>Staff directory</label><strong>${staff.filter(s=>s.status==="active").length}</strong><small>Active staff records</small></div><div class="metric"><label>Subscription tier</label><strong>${esc((o.subscription?.subscription_tier||"free").replace("_"," ").toUpperCase())}</strong><small>Tier metadata only; no billing enabled</small></div></section>
    <section class="panel"><div class="section-title"><div><h3>Branches</h3><p class="muted">Free tier is limited to one active location. Multi-Branch tier changes require platform billing setup.</p></div></div><form id="branch-form" class="form-grid"><div class="field"><label>BRANCH NAME</label><input name="name" required maxlength="120" placeholder="e.g. North Branch"></div><div class="field"><label>PHONE (OPTIONAL)</label><input name="phone" maxlength="30"></div><div class="field span-2"><label>ADDRESS (OPTIONAL)</label><input name="address" maxlength="300"></div><div class="actions span-2"><button class="btn btn-primary" type="submit">Add branch</button></div></form><div class="table-wrap"><table><thead><tr><th>Branch</th><th>Address</th><th>Status</th></tr></thead><tbody>${branches.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.address||"—")}</td><td>${esc(b.status)}</td></tr>`).join("")||'<tr><td colspan="3">No branch locations added.</td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="section-title"><div><h3>Fee recovery & partial payments</h3><p class="muted">Create a fee invoice and record one or more payments against it. Balances update after each allocation.</p></div></div><form id="invoice-form" class="form-grid"><div class="field"><label>MEMBER</label><select name="member_id" required>${memberOptions}</select></div><div class="field"><label>INVOICE TITLE</label><input name="title" required maxlength="120" placeholder="Monthly membership fee"></div><div class="field"><label>AMOUNT (₹)</label><input name="amount_rupees" type="number" min="0.01" step="0.01" required></div><div class="field"><label>ISSUED ON</label><input name="issued_on" type="date" value="${today()}" required></div><div class="field"><label>DUE ON</label><input name="due_on" type="date" value="${today()}" required></div><div class="actions span-2"><button class="btn btn-primary" type="submit">Create invoice</button></div></form><form id="invoice-pay-form" class="form-grid" style="margin-top:18px"><div class="field span-2"><label>OUTSTANDING INVOICE</label><select name="invoice_id" required>${invoiceOptions}</select></div><div class="field"><label>PAYMENT AMOUNT (₹)</label><input name="amount_rupees" type="number" min="0.01" step="0.01" required></div><div class="field"><label>PAID ON</label><input name="paid_on" type="date" value="${today()}" required></div><div class="field"><label>METHOD</label><select name="method"><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="card">Card</option><option value="other">Other</option></select></div><div class="field"><label>NOTE</label><input name="note" maxlength="500" value="Invoice payment"></div><div class="actions span-2"><button class="btn btn-ghost" type="submit" ${openInvoices.length?"":"disabled"}>Record partial/full payment</button></div></form><div class="table-wrap"><table><thead><tr><th>Member</th><th>Invoice</th><th>Due date</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead><tbody>${(state.invoices||[]).map(i=>`<tr><td>${esc(i.member_name)}</td><td>${esc(i.title)}</td><td>${esc(i.due_on)}</td><td>${money(i.amount_paise)}</td><td>${money(i.paid_paise)}</td><td><strong>${money(i.balance_paise)}</strong></td><td>${esc(i.status)}${i.status!=="paid"&&i.due_on<today()?" · overdue":""}</td></tr>`).join("")||'<tr><td colspan="7">No fee invoices yet.</td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="section-title"><div><h3>Expenses</h3><p class="muted">Track rent, utilities, salaries, repairs and other costs.</p></div></div><form id="expense-form" class="form-grid"><div class="field"><label>CATEGORY</label><select name="category"><option>Rent</option><option>Electricity</option><option>Salary</option><option>Equipment</option><option>Maintenance</option><option>Supplies</option><option>Marketing</option><option>Other</option></select></div><div class="field"><label>AMOUNT (₹)</label><input name="amount_rupees" type="number" min="0.01" step="0.01" required></div><div class="field"><label>DATE</label><input name="spent_on" type="date" value="${today()}" required></div><div class="field"><label>PAYMENT METHOD</label><select name="payment_method"><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="card">Card</option><option value="other">Other</option></select></div><div class="field span-2"><label>DESCRIPTION (OPTIONAL)</label><input name="description" maxlength="500"></div><div class="field"><label>BRANCH</label><select name="branch_id">${branchOptions}</select></div><div class="actions span-2"><button class="btn btn-primary" type="submit">Record expense</button></div></form><div class="table-wrap"><table><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead><tbody>${state.expenses.map(x=>`<tr><td>${esc(x.spent_on)}</td><td>${esc(x.category)}</td><td>${esc(x.description||"—")}</td><td>${money(x.amount_paise)}</td></tr>`).join("")||'<tr><td colspan="4">No expenses recorded.</td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="section-title"><div><h3>Staff directory</h3><p class="muted">Roster records only. These entries do not create login accounts or grant permissions.</p></div></div><form id="staff-form" class="form-grid"><div class="field"><label>FULL NAME</label><input name="full_name" required maxlength="120"></div><div class="field"><label>ROLE</label><select name="job_title"><option value="receptionist">Receptionist</option><option value="trainer">Trainer</option><option value="branch_manager">Branch manager</option><option value="other">Other</option></select></div><div class="field"><label>PHONE</label><input name="phone" maxlength="30"></div><div class="field"><label>EMAIL</label><input name="email" type="email" maxlength="254"></div><div class="field"><label>BRANCH</label><select name="branch_id">${branchOptions}</select></div><div class="actions span-2"><button class="btn btn-primary" type="submit">Add staff record</button></div></form><div class="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Contact</th><th>Status</th></tr></thead><tbody>${staff.map(x=>`<tr><td>${esc(x.full_name)}</td><td>${esc(x.job_title.replace("_"," "))}</td><td>${esc(x.phone||x.email||"—")}</td><td>${esc(x.status)}</td></tr>`).join("")||'<tr><td colspan="4">No staff records.</td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="section-title"><div><h3>Workout plans & progress</h3><p class="muted">Create reusable workout templates, assign them to members and record optional progress measurements.</p></div></div><form id="workout-form" class="form-grid"><div class="field"><label>WORKOUT NAME</label><input name="name" required maxlength="120" placeholder="Full body beginner"></div><div class="field"><label>EXERCISES (ONE PER LINE)</label><textarea name="exercises_text" maxlength="2000" placeholder="Squat | 3 | 10&#10;Bench press | 3 | 8"></textarea></div><div class="field span-2"><label>DESCRIPTION</label><input name="description" maxlength="1000"></div><div class="actions span-2"><button class="btn btn-primary" type="submit">Create workout</button></div></form><form id="assign-workout-form" class="form-grid" style="margin-top:20px"><div class="field"><label>MEMBER</label><select name="member_id" required>${memberOptions}</select></div><div class="field"><label>WORKOUT</label><select name="workout_id" required>${workoutOptions}</select></div><div class="field"><label>ASSIGN DATE</label><input name="assigned_on" type="date" value="${today()}" required></div><div class="actions span-2"><button class="btn btn-ghost" type="submit">Assign workout</button></div></form><form id="progress-form" class="form-grid" style="margin-top:20px"><div class="field"><label>MEMBER</label><select name="member_id" required>${memberOptions}</select></div><div class="field"><label>MEASUREMENT DATE</label><input name="measured_on" type="date" value="${today()}" required></div><div class="field"><label>WEIGHT (KG)</label><input name="weight_kg" type="number" min="1" max="500" step="0.1"></div><div class="field"><label>BODY FAT (%) OPTIONAL</label><input name="body_fat_percent" type="number" min="1" max="80" step="0.1"></div><div class="field span-2"><label>NOTES</label><input name="notes" maxlength="500"></div><div class="actions span-2"><button class="btn btn-ghost" type="submit">Save progress measurement</button></div></form><h4>Workout templates</h4><div class="table-wrap"><table><thead><tr><th>Workout</th><th>Description</th><th>Exercises</th></tr></thead><tbody>${workouts.map(w=>`<tr><td>${esc(w.name)}</td><td>${esc(w.description||"—")}</td><td>${(JSON.parse(w.exercises_json||"[]")||[]).map(e=>`${esc(e.name)} (${esc(e.sets)} × ${esc(e.reps)})`).join(", ")||"—"}</td></tr>`).join("")||'<tr><td colspan="3">No workout templates yet.</td></tr>'}</tbody></table></div><h4>Recent assignments</h4><div class="table-wrap"><table><thead><tr><th>Member</th><th>Workout</th><th>Date</th></tr></thead><tbody>${state.assignments.map(a=>`<tr><td>${esc(a.member_name)}</td><td>${esc(a.workout_name)}</td><td>${esc(a.assigned_on)}</td></tr>`).join("")||'<tr><td colspan="3">No workout assignments yet.</td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="section-title"><div><h3>Reminder centre</h3><p class="muted">Prepare in-app reminders or external message drafts. WhatsApp/SMS/email delivery is not active until a provider is configured.</p></div></div><form id="reminder-settings-form" class="form-grid"><div class="field span-2"><label style="display:flex;gap:10px;align-items:center"><input name="reminder_opt_in" type="checkbox" value="1" ${Number(o.settings?.reminder_opt_in)===1?"checked":""}> Allow preparing external reminders for opted-in members</label></div><div class="actions span-2"><button class="btn btn-ghost" type="submit">Save reminder setting</button></div></form><form id="reminder-form" class="form-grid" style="margin-top:16px"><div class="field"><label>MEMBER (OPTIONAL)</label><select name="member_id"><option value="">General reminder</option>${memberOptions}</select></div><div class="field"><label>CHANNEL</label><select name="channel"><option value="in_app">In-app</option><option value="whatsapp">WhatsApp draft</option><option value="email">Email draft</option><option value="sms">SMS draft</option></select></div><div class="field"><label>TITLE</label><input name="subject" required maxlength="120"></div><div class="field"><label>SCHEDULE (OPTIONAL)</label><input name="scheduled_for" type="datetime-local"></div><div class="field span-2"><label>MESSAGE</label><textarea name="message" required maxlength="1500"></textarea></div><div class="field span-2"><label style="display:flex;gap:10px;align-items:center"><input name="consent_confirmed" type="checkbox" value="1"> I confirm the member has opted in to external messages</label></div><div class="actions span-2"><button class="btn btn-primary" type="submit">Save reminder / draft</button></div></form><div class="table-wrap"><table><thead><tr><th>Channel</th><th>Title</th><th>Status</th><th>Scheduled</th></tr></thead><tbody>${reminders.map(r=>`<tr><td>${esc(r.channel)}</td><td>${esc(r.subject)}</td><td>${esc(r.status)}</td><td>${esc(r.scheduled_for||"—")}</td></tr>`).join("")||'<tr><td colspan="4">No reminders yet.</td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="section-title"><div><h3>GymLedger subscription</h3><p class="muted">Current tier: ${esc(o.subscription?.subscription_tier||"free")} · status: ${esc(o.subscription?.subscription_status||"trial")}. No billing gateway is connected; tier changes are not a customer checkout flow.</p></div></div><p class="muted">Free: one branch and core tools. Pro: intended for advanced reports and staff access. Multi-Branch: intended for multiple locations. Paid entitlements must be wired to a real billing provider before selling plans.</p></section>
  `;
}

function trialRows() {
  const rows = state.trials || [];
  if (!rows.length) {
    return `<tr><td colspan="7"><div class="empty">No trial customers found. Click <strong>＋ Add Trial Customer</strong> to register a new walk-in gym visitor.</div></td></tr>`;
  }
  return rows.map(t => {
    let statusBadge = "";
    if (t.status === "eligible") {
      statusBadge = `<span class="badge eligible">Eligible</span>`;
    } else if (t.status === "scheduled") {
      statusBadge = `<span class="badge scheduled">Scheduled (${esc(t.startDate)})</span>`;
    } else if (t.status === "expired") {
      statusBadge = `<span class="badge expired">Expired</span>`;
    } else if (t.status === "converted") {
      statusBadge = `<span class="badge converted">Converted (${esc(t.convertedMemberCode || 'Member')})</span>`;
    } else {
      statusBadge = `<span class="badge cancelled">${esc(t.status)}</span>`;
    }

    const typeLabel = t.trialType === "single_session" ? "Single Session" : "Multi-Day";
    const validityText = t.trialType === "single_session" ? esc(t.startDate) : `${esc(t.startDate)} — ${esc(t.endDate || 'Ongoing')}`;

    let checkinAction = "";
    if (t.status === "converted") {
      checkinAction = `<span class="muted" style="font-size:11px">Converted</span>`;
    } else if (t.attendedToday) {
      checkinAction = `<button type="button" class="btn btn-ghost btn-sm" disabled style="opacity:0.65;cursor:default">Checked In Today ✓</button>`;
    } else if (t.status === "eligible") {
      checkinAction = `<button type="button" class="btn btn-primary btn-sm" data-trial-checkin="${esc(t.id)}" data-trial-code="${esc(t.trialCode)}" data-customer-name="${esc(t.fullName)}">Check In ↵</button>`;
    } else if (t.status === "scheduled") {
      checkinAction = `<span class="muted" style="font-size:11px">Starts ${esc(t.startDate)}</span>`;
    } else {
      checkinAction = `<button type="button" class="btn btn-ghost btn-sm" disabled style="opacity:0.5;cursor:not-allowed">Trial Expired</button>`;
    }

    let convertAction = "";
    if (t.status === "converted") {
      convertAction = `<span class="member-id-badge" style="font-size:11px"><span class="mono-code">${esc(t.convertedMemberCode || 'Member')}</span></span>`;
    } else {
      convertAction = `<button type="button" class="btn btn-primary btn-sm" style="background:var(--accent);color:var(--text)" data-trial-convert="${esc(t.id)}" data-trial-code="${esc(t.trialCode)}" data-customer-name="${esc(t.fullName)}">Convert to Member →</button>`;
    }

    return `
      <tr id="trial-row-${esc(t.id)}">
        <td>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-weight:700;color:var(--text)">${esc(t.fullName)}</span> ${sampleBadge(t)}
            ${t.source === 'Website' ? `<span class="badge" style="background:#0f2b18;color:#8dfa04;border:1px solid #1e522d;font-size:10px;padding:2px 6px">🌐 Website</span>` : ''}
          </div>
          <div style="margin-top:4px">
            <span class="trial-id-badge">
              <span class="mono-code">${esc(t.trialCode)}</span>
              <button type="button" class="copy-btn" data-copy="${esc(t.trialCode)}" title="Copy Trial Reference ID">⎘</button>
            </span>
          </div>
        </td>
        <td>
          <div style="font-family:'DM Mono',monospace">${esc(t.phone)}</div>
          ${t.notes ? `<div class="muted" style="font-size:10px;margin-top:2px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(t.notes)}">${esc(t.notes)}</div>` : ""}
        </td>
        <td>
          <span class="badge ${t.trialType === 'single_session' ? 'trial' : ''}">${esc(typeLabel)}</span>
        </td>
        <td>
          <div style="font-size:12px">${validityText}</div>
        </td>
        <td>${statusBadge}</td>
        <td>
          <div style="font-size:12px">
            <strong>${t.attendanceCount}</strong> visit${t.attendanceCount === 1 ? '' : 's'}
            ${t.attendedToday ? `<span style="color:var(--green);font-weight:700;margin-left:4px">✓ Today</span>` : ''}
          </div>
          ${t.lastAttendedOn ? `<div class="muted" style="font-size:10px">Last: ${esc(t.lastAttendedOn)}</div>` : ''}
        </td>
        <td>
          <div class="actions" style="gap:6px">
            ${checkinAction}
            ${convertAction}
            <button type="button" class="btn btn-ghost btn-sm" data-trial-history="${esc(t.id)}" title="View trial details & visit logs">History 📋</button>
            <button type="button" class="btn btn-danger btn-sm" data-delete-trial="${esc(t.id)}" data-customer-name="${esc(t.fullName)}" title="Delete trial record">✕</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function trialsPage() {
  const stats = state.trialStats || {};
  const filters = state.trialFilters || { q: "", status: "all", from: "", to: "" };

  return `
    ${pageHead("Trial Customers", "Manage physical walk-in gym trial visitors, attendance check-ins, and membership conversions.", `
      <div class="actions">
        <button class="btn btn-primary" data-action="add-trial">＋ Add Trial Customer</button>
      </div>
    `)}

    <!-- 5 KPI Cards -->
    <section class="metrics" style="grid-template-columns:repeat(5,minmax(0,1fr))">
      <div class="metric">
        <label>Total Trial Customers</label>
        <strong id="kpi-total-trials">${stats.totalTrials ?? 0}</strong>
        <small>Registered walk-ins</small>
      </div>
      <div class="metric">
        <label>Today's Trial Visits</label>
        <strong id="kpi-today-trial-visits" style="color:var(--green)">${stats.todayVisits ?? 0}</strong>
        <small>Active visits today</small>
      </div>
      <div class="metric">
        <label>Currently Eligible</label>
        <strong id="kpi-eligible-trials" style="color:var(--accent)">${stats.eligibleTrials ?? 0}</strong>
        <small>Ready to check in</small>
      </div>
      <div class="metric">
        <label>Expired Trials</label>
        <strong id="kpi-expired-trials" style="color:var(--danger)">${stats.expiredTrials ?? 0}</strong>
        <small>Ended or used up</small>
      </div>
      <div class="metric">
        <label>Converted to Paid</label>
        <strong id="kpi-converted-trials" style="color:var(--accent)">${stats.convertedTrials ?? 0} <span style="font-size:16px;font-weight:600">(${stats.conversionRatePercent ?? 0}%)</span></strong>
        <small>Became paid members</small>
      </div>
    </section>

    <!-- Filter & Search Toolbar -->
    <section class="panel" style="margin-top:20px;padding:16px 20px">
      <div class="toolbar" style="justify-content:space-between;gap:12px">
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;flex:1">
          <input
            id="trials-filter-q"
            class="search"
            style="flex:1;min-width:240px"
            placeholder="Search by name, mobile, or Trial ID (e.g. TRL-IRO-1234)…"
            value="${esc(filters.q || '')}"
            autocomplete="off"
          >
          <select id="trials-filter-status" class="search" style="min-width:140px;width:auto">
            <option value="all" ${filters.status === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="eligible" ${filters.status === 'eligible' ? 'selected' : ''}>Eligible</option>
            <option value="scheduled" ${filters.status === 'scheduled' ? 'selected' : ''}>Scheduled</option>
            <option value="expired" ${filters.status === 'expired' ? 'selected' : ''}>Expired</option>
            <option value="converted" ${filters.status === 'converted' ? 'selected' : ''}>Converted</option>
          </select>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="muted" style="font-size:11px">From:</span>
            <input id="trials-filter-from" type="date" class="search" style="min-width:130px;width:auto;padding:9px 11px" value="${esc(filters.from || '')}">
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="muted" style="font-size:11px">To:</span>
            <input id="trials-filter-to" type="date" class="search" style="min-width:130px;width:auto;padding:9px 11px" value="${esc(filters.to || '')}">
          </div>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-primary btn-sm" id="trials-filter-apply">Apply Filters</button>
          <button type="button" class="btn btn-ghost btn-sm" id="trials-filter-reset">Reset</button>
        </div>
      </div>
    </section>

    <!-- Trial Customers Table -->
    <section class="panel">
      <div class="section-title">
        <h3>Trial Customer Records</h3>
        <span class="muted">${state.trials.length} customer${state.trials.length === 1 ? '' : 's'}</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer & Reference ID</th>
              <th>Mobile</th>
              <th>Trial Type</th>
              <th>Validity</th>
              <th>Status</th>
              <th>Attendance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="trials-table-body">
            ${trialRows()}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function addTrialModal() {
  const modal = openModal("Add Trial Customer (Walk-In)", [
    { name: "full_name", label: "FULL NAME", required: true, span: true, maxLength: 120, placeholder: "e.g. Rahul Sharma" },
    { name: "phone", label: "MOBILE NUMBER (10 DIGITS)", required: true, maxLength: 30, placeholder: "9876543210" },
    { name: "trial_type", label: "TRIAL TYPE", type: "select", options: [{ value: "single_session", label: "Single Session (1 Day Trial)" }, { value: "multi_day", label: "Multi-Day Trial (Configurable)" }], value: "single_session" },
    { name: "start_date", label: "TRIAL START DATE", type: "date", value: today() },
    { name: "end_date", label: "TRIAL END DATE (OPTIONAL FOR MULTI-DAY)", type: "date", required: false, value: today() },
    { name: "notes", label: "NOTES / WALK-IN INTEREST (OPTIONAL)", type: "textarea", required: false, span: true, maxLength: 1000, placeholder: "Interested in strength training / morning batch…" }
  ], "Register Trial Customer");

  const typeSelect = $("select[name=trial_type]", modal.form);
  const endInput = $("input[name=end_date]", modal.form);
  const startInput = $("input[name=start_date]", modal.form);

  if (typeSelect && endInput && startInput) {
    typeSelect.addEventListener("change", () => {
      if (typeSelect.value === "single_session") {
        endInput.value = startInput.value || today();
      } else {
        const s = new Date(startInput.value || today());
        s.setDate(s.getDate() + 6);
        endInput.value = s.toISOString().slice(0, 10);
      }
    });
  }

  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("button[type=submit]", modal.form);
    const b = Object.fromEntries(new FormData(modal.form));
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/trials", { method: "POST", body: JSON.stringify(b) });
      }, { savedLabel: "Registered ✓" });
      modal.root.remove();
      toast(`Trial registered for ${res.fullName}! Ref ID: ${res.trialCode}`);
      state.page = "trials";
      await refreshPage();
    } catch (err) {
      $("#modal-error", modal.root).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

async function convertTrialModal(trialId) {
  try {
    const data = await api(`/api/trials/${trialId}`);
    const trial = data.trial;
    if (!state.plans.length) state.plans = (await api("/api/plans")).items;

    if (!state.plans.length) {
      toast("Please create at least one membership plan before converting a trial customer.", true);
      return;
    }

    const defaultPlan = state.plans[0];
    const defaultPriceRupees = (defaultPlan.price_paise / 100).toFixed(2);

    const modal = openModal(`Convert to Regular Member · ${trial.full_name}`, [
      { name: "trial_code_display", label: "TRIAL REFERENCE ID", value: trial.trial_code, span: true, readOnly: true },
      { name: "full_name", label: "MEMBER NAME", value: trial.full_name, span: true, readOnly: true },
      { name: "phone", label: "MOBILE NUMBER", value: trial.phone, readOnly: true },
      { name: "plan_id", label: "ASSIGN MEMBERSHIP PLAN", type: "select", options: state.plans.map(p => ({ value: p.id, label: `${p.name} · ${p.duration_days} days · ${money(p.price_paise)}` })), value: defaultPlan.id },
      { name: "start_date", label: "MEMBERSHIP START DATE", type: "date", value: today() },
      { name: "amount_rupees", label: "AMOUNT COLLECTED (₹) — ENTER 0 IF UNPAID", type: "number", min: 0, step: 0.01, value: defaultPriceRupees },
      { name: "paid_on", label: "PAYMENT DATE", type: "date", value: today() },
      { name: "method", label: "PAYMENT METHOD", type: "select", options: [{ value: "upi", label: "UPI" }, { value: "cash", label: "Cash" }, { value: "bank_transfer", label: "Bank Transfer" }, { value: "card", label: "Card" }, { value: "other", label: "Other" }], value: "upi" },
      { name: "note", label: "PAYMENT / CONVERSION NOTE", type: "text", required: false, span: true, maxLength: 500, value: `Converted from trial ${trial.trial_code}` }
    ], "Complete Conversion & Activate Membership →");

    const planSelect = $("select[name=plan_id]", modal.form);
    const amountInput = $("input[name=amount_rupees]", modal.form);
    if (planSelect && amountInput) {
      planSelect.addEventListener("change", () => {
        const selected = state.plans.find(p => p.id === planSelect.value);
        if (selected) {
          amountInput.value = (selected.price_paise / 100).toFixed(2);
        }
      });
    }

    modal.form.addEventListener("submit", async e => {
      e.preventDefault();
      const btn = $("button[type=submit]", modal.form);
      const b = Object.fromEntries(new FormData(modal.form));
      b.amount_paise = Math.round(Number(b.amount_rupees) * 100);
      delete b.amount_rupees;
      delete b.trial_code_display;
      delete b.full_name;
      delete b.phone;
      b.idempotency_key = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());

      try {
        let res;
        await withSaveToggle(btn, async () => {
          res = await api(`/api/trials/${trialId}/convert`, { method: "POST", body: JSON.stringify(b) });
        }, { savedLabel: "Converted ✓" });
        modal.root.remove();
        toast(`Successfully converted! Permanent Member ID: ${res.memberCode} · ${res.fullName}`);
        state.page = "trials";
        await refreshPage();
      } catch (err) {
        const errBox = $("#modal-error", modal.root);
        if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
        toast(err.message || "Failed to convert trial.", true);
      }
    });
  } catch (err) {
    toast(err.message, true);
  }
}

async function trialHistoryModal(trialId) {
  try {
    const data = await api(`/api/trials/${trialId}`);
    const t = data.trial;
    const history = t.attendance || [];

    const modal = openModal(`Trial Profile · ${t.full_name}`, [], "Close");
    modal.form.innerHTML = `
      <div style="background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:20px;margin-bottom:18px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
          <div>
            <h3 style="margin:0 0 4px;font:700 20px 'Space Grotesk',sans-serif">${esc(t.full_name)}</h3>
            <span class="trial-id-badge">
              <span class="mono-code">${esc(t.trial_code)}</span>
              <button type="button" class="copy-btn" data-copy="${esc(t.trial_code)}" title="Copy ID">⎘</button>
            </span>
          </div>
          <span class="badge ${t.status === 'eligible' ? 'eligible' : t.status === 'converted' ? 'converted' : t.status === 'expired' ? 'expired' : ''}">
            ${esc(t.status.toUpperCase())}
          </span>
        </div>
        <div style="font-size:12px;color:var(--muted);display:grid;grid-template-columns:1fr 1fr;gap:8px;line-height:1.6">
          <div>Phone: <strong style="color:var(--text)">${esc(t.phone)}</strong></div>
          <div>Trial Type: <strong style="color:var(--text)">${t.trial_type === 'single_session' ? 'Single Session' : 'Multi-Day'}</strong></div>
          <div>Validity: <strong style="color:var(--text)">${esc(t.start_date)} — ${esc(t.end_date || 'Ongoing')}</strong></div>
          <div>Registered: <strong style="color:var(--text)">${esc((t.created_at || '').slice(0, 10))}</strong></div>
          ${t.converted_member_code ? `<div style="grid-column:span 2">Converted to Member: <span class="member-id-badge"><span class="mono-code">${esc(t.converted_member_code)}</span></span> at ${esc((t.converted_at || '').slice(0, 10))}</div>` : ''}
          ${t.notes ? `<div style="grid-column:span 2">Notes: <em>${esc(t.notes)}</em></div>` : ''}
        </div>
      </div>

      <div class="section-title">
        <h4 style="margin:0;font:700 15px 'Space Grotesk',sans-serif">Trial Attendance History</h4>
        <span class="muted" style="font-size:11px">${history.length} recorded visit${history.length === 1 ? '' : 's'}</span>
      </div>

      ${history.length ? `
        <div class="table-wrap" style="max-height:220px">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Check-in Time</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              ${history.map(h => `
                <tr>
                  <td>${esc(h.attended_on)}</td>
                  <td style="font-family:'DM Mono',monospace;color:var(--green)">${esc(h.checkin_time || (h.created_at ? new Date(h.created_at).toLocaleTimeString() : '—'))}</td>
                  <td class="muted">${esc(h.notes || 'Trial visit')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="empty" style="padding:20px 0">No check-in visits recorded yet for this trial customer.</div>
      `}

      <div class="actions" style="justify-content:flex-end;margin-top:20px">
        <button type="button" class="btn btn-ghost" data-close-modal>Close</button>
      </div>
    `;

    modal.form.addEventListener("submit", e => {
      e.preventDefault();
      modal.root.remove();
    });
  } catch (err) {
    toast(err.message, true);
  }
}

function trainersPage() {
  const trainers = state.trainers || [];
  const isDemo = state.user?.role === "demo";
  return `
    ${pageHead("Trainers & Staff", "Manage coaching staff, specialties, contact details, and directory visibility.", `<button class="btn btn-primary ${isDemo ? 'demo-disabled' : ''}" ${isDemo ? 'data-demo-disabled="true" title="Register to use this feature"' : 'data-action="add-trainer"'}>＋ Add trainer</button>`)}
    
    <div class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:20px">
      <div class="metric"><label>TOTAL TRAINERS</label><strong>${trainers.length}</strong><small>Certified coaches</small></div>
      <div class="metric"><label>ACTIVE ON DUTY</label><strong style="color:var(--green)">${trainers.length}</strong><small>Floor & personal training</small></div>
      <div class="metric"><label>PUBLIC DIRECTORY</label><strong style="color:var(--accent,#8dfa04)">${trainers.filter(t => t.show_publicly || t.showPublicly).length}</strong><small>Listed in public profile</small></div>
    </div>

    <section class="panel">
      <div class="section-title">
        <div>
          <h3>Coaching Staff Directory</h3>
          <p class="muted" style="font-size:11px;margin:2px 0 0">Assigned personal trainers and fitness floor coaches.</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Trainer Name</th>
              <th>Instagram / Handle</th>
              <th>Public Directory</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${trainers.length ? trainers.map(t => `
              <tr>
                <td><strong>${esc(t.name)}</strong> ${sampleBadge(t)}</td>
                <td><span class="mono-code">${t.instagram ? `@${esc(t.instagram)}` : '—'}</span></td>
                <td><span class="badge ${t.show_publicly || t.showPublicly ? 'paid' : ''}">${t.show_publicly || t.showPublicly ? 'Public' : 'Internal'}</span></td>
                <td><span class="badge active">Active</span></td>
                <td>
                  <div class="actions">
                    <button class="btn btn-ghost btn-sm ${isDemo ? 'demo-disabled' : ''}" ${isDemo ? 'data-demo-disabled="true" title="Register to use this feature"' : `data-edit-trainer="${esc(t.id)}"`}>Edit</button>
                    <button class="btn btn-danger btn-sm ${isDemo ? 'demo-disabled' : ''}" ${isDemo ? 'data-demo-disabled="true" title="Register to use this feature"' : `data-delete-trainer="${esc(t.id)}" data-name="${esc(t.name)}"`}>Delete</button>
                  </div>
                </td>
              </tr>
            `).join('') : `<tr><td colspan="5"><div class="empty">No trainers found.</div></td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

async function trainerModal(trainer = null) {
  const t = trainer || {};
  const isEdit = Boolean(trainer && trainer.id);
  const modal = openModal(
    isEdit ? "Edit trainer" : "Add trainer",
    [
      { name: "name", label: "FULL NAME", value: t.name || "", span: true, maxLength: 50, placeholder: "e.g. Vikram Singh" },
      { name: "instagram", label: "INSTAGRAM HANDLE (OPTIONAL)", value: t.instagram ? `@${String(t.instagram).replace(/^@+/, '')}` : "", maxLength: 30, placeholder: "@coach_vikram", required: false },
      { name: "specialty", label: "SPECIALTY / EXPERTISE (OPTIONAL)", value: t.specialty || "", maxLength: 80, placeholder: "e.g. Strength & Conditioning, CrossFit", required: false },
      { name: "showPublicly", label: "Show in public member directory", type: "checkbox", value: t.showPublicly === true || t.show_publicly === true || t.showPublicly === 1 || t.show_publicly === 1, help: "Display trainer on the public gym profile page." },
      { name: "showOnWebsite", label: "Show on public landing page / website", type: "checkbox", value: t.showOnWebsite !== false && t.show_on_website !== 0 && t.show_on_website !== false, help: "Showcase in the Meet Our Coaches section." }
    ],
    isEdit ? "Save changes" : "Save trainer"
  );

  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const submitBtn = modal.form.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(modal.form));
    b.showPublicly = modal.form.querySelector('input[name="showPublicly"]')?.checked;
    b.showOnWebsite = modal.form.querySelector('input[name="showOnWebsite"]')?.checked;
    
    if (b.instagram) {
      b.instagram = b.instagram.trim().replace(/^@+/, "");
    }
    
    try {
      let saved;
      await withSaveToggle(submitBtn, async () => {
        saved = await api(isEdit ? `/api/trainers/${trainer.id}` : "/api/trainers", {
          method: isEdit ? "PUT" : "POST",
          body: JSON.stringify(b)
        });
      }, { savedLabel: isEdit ? "Trainer Updated" : "Trainer Added" });

      if (isEdit) {
        const idx = (state.trainers || []).findIndex(x => x.id === trainer.id);
        if (idx !== -1) {
          state.trainers[idx] = { ...state.trainers[idx], ...saved };
        }
      } else {
        if (!state.trainers) state.trainers = [];
        state.trainers.push(saved);
      }

      invalidateTrainersCache();
      modal.root.remove();
      renderPage();
      toast(isEdit ? "Trainer updated successfully." : "Trainer added successfully.");
    } catch (err) {
      const errBox = $("#modal-error", modal.root);
      if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      else toast(err.message, true);
    }
  });
}

async function deleteTrainer(trainerId, btn = null) {
  let t = (state.trainers || []).find(x => x.id === trainerId);
  const name = t ? t.name : "this trainer";
  if (!confirm(`Delete ${name}? This can't be undone.`)) return;

  if (btn) {
    btn.disabled = true;
    btn.dataset.origHtml = btn.innerHTML;
    btn.innerHTML = `<span class="spinner-sm"></span> Deleting…`;
  }

  try {
    await api(`/api/trainers/${trainerId}`, { method: "DELETE" });
    invalidateTrainersCache();
    state.trainers = (state.trainers || []).filter(x => x.id !== trainerId);
    renderPage();
    toast("Trainer deleted successfully.");
  } catch (err) {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.origHtml || "Delete";
    }
    if (err.data && err.data.needsReassignment) {
      const otherTrainers = (state.trainers || []).filter(x => x.id !== trainerId);
      const reassignOptions = [
        { value: "none", label: "Unassign (Leave without personal trainer)" },
        ...otherTrainers.map(ot => ({ value: ot.id, label: `Reassign to ${ot.name}` }))
      ];

      const reassignModal = openModal(
        `Reassign members before deleting ${name}`,
        [
          { type: "section", label: `Members Assigned (${err.data.assignedCount})`, help: `${name} is currently assigned to ${err.data.assignedCount} member(s). Select another trainer to reassign these members to, or choose to unassign them.` },
          { name: "reassignTrainerId", label: "REASSIGN MEMBERS TO", type: "select", options: reassignOptions, value: otherTrainers.length > 0 ? otherTrainers[0].id : "none", span: true }
        ],
        "Reassign & Delete Trainer"
      );

      reassignModal.form.addEventListener("submit", async ev => {
        ev.preventDefault();
        const submitBtn = reassignModal.form.querySelector('button[type="submit"]');
        const b = Object.fromEntries(new FormData(reassignModal.form));
        try {
          await withSaveToggle(submitBtn, async () => {
            await api(`/api/trainers/${trainerId}`, {
              method: "DELETE",
              body: JSON.stringify({ reassignTrainerId: b.reassignTrainerId })
            });
          }, { savedLabel: "Deleted" });
          reassignModal.root.remove();
          state.trainers = (state.trainers || []).filter(x => x.id !== trainerId);
          renderPage();
          toast(`Members reassigned and ${name} deleted successfully.`);
        } catch (subErr) {
          const errBox = $("#modal-error", reassignModal.root);
          if (errBox) errBox.innerHTML = `<div class="alert">${esc(subErr.message)}</div>`;
          else toast(subErr.message, true);
        }
      });
      return;
    }
    toast(err.message || "Failed to delete trainer.", true);
  }
}

async function compressImageToDataUrl(file, maxWidth = 1200, maxHeight = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function websiteSettingsPage() {
  const data = state.websiteSettings || {};
  const ws = data.website || {};
  const gym = data.gym || {};
  const plans = data.plans || [];
  const trainers = data.trainers || [];
  const isEnabled = ws.enabled !== false && ws.enabled !== 0;
  const currentSlug = ws.slug || (state.user?.gymName || "gym").toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-");
  const liveUrl = `/g/${currentSlug}`;
  const photos = Array.isArray(ws.photos) ? ws.photos : [];
  const timings = ws.timings || {
    monday: "06:00 AM – 10:00 PM",
    tuesday: "06:00 AM – 10:00 PM",
    wednesday: "06:00 AM – 10:00 PM",
    thursday: "06:00 AM – 10:00 PM",
    friday: "06:00 AM – 10:00 PM",
    saturday: "06:00 AM – 09:00 PM",
    sunday: "07:00 AM – 01:00 PM"
  };

  return `
    ${pageHead("Website settings", "Manage your gym's public landing page, showcase gallery, timings, and memberships.", `
      <div class="actions">
        <a href="${esc(liveUrl)}" target="_blank" rel="noopener" class="btn btn-primary" id="btn-live-preview">Live preview ↗</a>
      </div>
    `)}

    <div class="website-settings-wrap">
      <!-- Live Status & URL Banner -->
      <div class="ws-url-banner">
        <div>
          <div style="font-size:11px;font-family:'DM Mono',monospace;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px">Public Landing Page URL</div>
          <div class="ws-url-display">
            <span class="ws-url-prefix">gymledger.online/g/</span>
            <span class="ws-url-slug" id="ws-slug-preview">${esc(currentSlug)}</span>
            <button type="button" class="copy-btn" id="btn-copy-ws-url" title="Copy public website link">⎘</button>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span class="ws-status-badge ${isEnabled ? 'ws-status-active' : 'ws-status-inactive'}" id="ws-status-pill">
            <span class="live-dot" style="${isEnabled ? '' : 'background:var(--danger);box-shadow:none'}"></span>
            <span id="ws-status-label">${isEnabled ? 'Website Active' : 'Website Private'}</span>
          </span>
          <a href="${esc(liveUrl)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Open in Tab ↗</a>
        </div>
      </div>

      <!-- 1. General & Slug Settings -->
      <section class="panel">
        <div class="section-title">
          <div>
            <h3>Page Status & URL</h3>
            <p class="muted" style="margin:4px 0 0;font-size:12px">Toggle your page visibility or customize your web link address.</p>
          </div>
        </div>
        <div class="form-grid">
          <div class="field span-2">
            <div class="ws-toggle-card">
              <div>
                <strong style="display:block;font-size:14px;color:#fff">Enable Public Landing Page</strong>
                <span class="muted" style="font-size:12px">When enabled, anyone can visit your gym's page without login to explore plans and book free trials.</span>
              </div>
              <label class="ws-switch">
                <input type="checkbox" id="ws-enabled-toggle" ${isEnabled ? 'checked' : ''}>
                <span class="ws-slider"></span>
              </label>
            </div>
          </div>
          <div class="field">
            <label>GYM URL SLUG *</label>
            <input type="text" id="ws-slug-input" class="search" style="font-family:'DM Mono',monospace;font-weight:700" value="${esc(currentSlug)}" required placeholder="e.g. olympus-fitness">
            <small class="muted">Letters, numbers, and hyphens only.</small>
          </div>
          <div class="field">
            <label>HERO TAGLINE</label>
            <input type="text" id="ws-tagline-input" class="search" maxlength="160" value="${esc(ws.tagline || `Transform your fitness at ${gym.name || state.user?.gymName || 'our gym'}`)}" placeholder="e.g. Premium equipment, Olympic bars, and certified coaching">
          </div>
          <div class="field span-2">
            <label>ABOUT GYM FACILITY</label>
            <textarea id="ws-about-input" class="search" style="min-height:80px" maxlength="600" placeholder="Brief overview of your facility's highlights, atmosphere, and training programs...">${esc(ws.about || '')}</textarea>
          </div>
        </div>
      </section>

      <!-- 2. Photo Gallery (4-8 Images) -->
      <section class="panel">
        <div class="section-title">
          <div>
            <h3>Photo Gallery (4–8 Images)</h3>
            <p class="muted" style="margin:4px 0 0;font-size:12px">Showcase your workout floor, squat racks, cardio decks, and locker rooms. Photos are compressed on upload.</p>
          </div>
          <span class="badge" id="ws-photo-count-badge" style="background:var(--surface-2);color:var(--accent);border-color:var(--border)">${photos.length} uploaded</span>
        </div>
        <div class="ws-photo-grid" id="ws-photo-grid">
          ${photos.map((url, idx) => `
            <div class="ws-photo-card" data-idx="${idx}">
              <img src="${esc(url)}" alt="Gym photo ${idx + 1}">
              <button type="button" class="ws-photo-remove" data-remove-photo="${idx}" title="Remove photo">✕</button>
            </div>
          `).join('')}
          <label class="ws-photo-upload-box" for="ws-file-input" id="ws-upload-label">
            <span style="font-size:22px">📷</span>
            <span>+ Upload Photo</span>
            <input type="file" id="ws-file-input" accept="image/*" style="display:none">
          </label>
        </div>
        <div id="ws-photo-upload-progress" style="margin-top:10px;font-size:12px;color:var(--accent);display:none">Compressing and uploading image...</div>
      </section>

      <!-- 3. Membership Plans Showcase -->
      <section class="panel">
        <div class="section-title">
          <div>
            <h3>Membership Plans Showcase</h3>
            <p class="muted" style="margin:4px 0 0;font-size:12px">Choose which membership packages from your Membership Plans page appear on your website.</p>
          </div>
        </div>
        <div class="ws-plans-list" id="ws-plans-container">
          ${plans.length ? plans.map(p => `
            <div class="ws-toggle-card">
              <div style="display:flex;align-items:center;gap:14px">
                <span style="font-size:20px">📋</span>
                <div>
                  <strong style="color:#fff;font-size:14px">${esc(p.name)}</strong>
                  <div style="font-size:12px;color:var(--text-muted)">${p.duration_days} Days · ₹${Math.round(p.price_paise / 100).toLocaleString('en-IN')}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:10px">
                <span style="font-size:12px;color:var(--text-muted)">Show on website</span>
                <label class="ws-switch">
                  <input type="checkbox" class="ws-plan-toggle" data-plan-id="${esc(p.id)}" ${p.show_on_website !== 0 ? 'checked' : ''}>
                  <span class="ws-slider"></span>
                </label>
              </div>
            </div>
          `).join('') : `
            <div class="empty">No membership plans created yet. Add plans on the <a href="javascript:void(0)" onclick="state.page='plans';render()" style="color:var(--accent);text-decoration:underline">Membership plans</a> page first.</div>
          `}
        </div>
      </section>

      <!-- 4. Timings (Operating Hours per Weekday) -->
      <section class="panel">
        <div class="section-title">
          <div>
            <h3>Weekly Operating Hours</h3>
            <p class="muted" style="margin:4px 0 0;font-size:12px">Edit your gym's daily open/close hours displayed on the website.</p>
          </div>
        </div>
        <div class="ws-timings-grid">
          ${['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => `
            <div class="ws-timing-item">
              <label for="ws-time-${day}">${day}</label>
              <input type="text" id="ws-time-${day}" class="search" style="padding:8px 10px;font-size:13px" value="${esc(timings[day] || '06:00 AM – 10:00 PM')}" placeholder="06:00 AM – 10:00 PM">
            </div>
          `).join('')}
        </div>
      </section>

      <!-- 5. Trainers & Coaches Showcase -->
      <section class="panel">
        <div class="section-title">
          <div>
            <h3>Trainers & Coaches Showcase</h3>
            <p class="muted" style="margin:4px 0 0;font-size:12px">Choose which trainers to feature and customize their specialty and photo.</p>
          </div>
        </div>
        <div class="ws-trainers-list" id="ws-trainers-container">
          ${trainers.length ? trainers.map(t => `
            <div class="ws-toggle-card" style="flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:12px;min-width:200px">
                <div style="width:38px;height:38px;border-radius:50%;background:var(--surface-2);display:grid;place-items:center;overflow:hidden;border:1px solid var(--border)">
                  ${t.photo_url ? `<img src="${esc(t.photo_url)}" style="width:100%;height:100%;object-fit:cover" alt="${esc(t.name)}">` : `<span>🏋️</span>`}
                </div>
                <div>
                  <strong style="color:#fff;font-size:13.5px">${esc(t.name)}</strong>
                  ${t.instagram ? `<div style="font-size:11px;color:var(--text-muted)">@${esc(t.instagram.replace(/^@/, ''))}</div>` : ''}
                </div>
              </div>
              <div style="flex:1;min-width:200px">
                <input type="text" class="search ws-trainer-specialty" data-trainer-id="${esc(t.id)}" placeholder="Specialty (e.g. Strength Coach)" value="${esc(t.specialty || '')}" style="padding:8px 12px;font-size:12.5px;width:100%">
              </div>
              <div style="display:flex;align-items:center;gap:10px">
                <span style="font-size:12px;color:var(--text-muted)">Show on website</span>
                <label class="ws-switch">
                  <input type="checkbox" class="ws-trainer-toggle" data-trainer-id="${esc(t.id)}" ${t.show_on_website ? 'checked' : ''}>
                  <span class="ws-slider"></span>
                </label>
              </div>
            </div>
          `).join('') : `
            <div class="empty">No trainers added yet. Add coaches on the <a href="javascript:void(0)" onclick="state.page='trainers';render()" style="color:var(--accent);text-decoration:underline">Trainers</a> page.</div>
          `}
        </div>
      </section>

      <!-- 6. Location & Contact -->
      <section class="panel">
        <div class="section-title">
          <div>
            <h3>Location & Contact Buttons</h3>
            <p class="muted" style="margin:4px 0 0;font-size:12px">Address, Google Maps embed query, and direct Call/WhatsApp actions.</p>
          </div>
        </div>
        <div class="form-grid">
          <div class="field span-2">
            <label>GOOGLE MAPS SEARCH QUERY / ADDRESS</label>
            <input type="text" id="ws-maps-input" class="search" value="${esc(ws.google_maps_query || [gym.name, gym.address, gym.city, gym.state].filter(Boolean).join(', '))}" placeholder="e.g. Olympus Gym, Sector 18, Noida">
            <small class="muted">Used for the interactive Google Maps embed on the public page.</small>
          </div>
          <div class="field">
            <label>CONTACT PHONE (CALL BUTTON)</label>
            <input type="tel" id="ws-contact-phone-input" class="search" value="${esc(ws.contact_phone || gym.phone || '')}" placeholder="e.g. 9876543210">
          </div>
          <div class="field">
            <label>WHATSAPP NUMBER (WHATSAPP BUTTON)</label>
            <input type="tel" id="ws-whatsapp-input" class="search" value="${esc(ws.whatsapp_number || gym.phone || '')}" placeholder="e.g. 9876543210">
          </div>
        </div>
      </section>

      <!-- Save Actions Bar -->
      <div style="position:sticky;bottom:20px;z-index:10;background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 10px 40px rgba(0,0,0,0.7)">
        <div>
          <span style="font-weight:700;color:#fff">Ready to update website?</span>
          <div style="font-size:12px;color:var(--text-muted)">Changes take effect immediately on your public URL.</div>
        </div>
        <div class="actions">
          <a href="${esc(liveUrl)}" target="_blank" rel="noopener" class="btn btn-ghost">Preview ↗</a>
          <button type="button" class="btn btn-primary" id="ws-save-btn">Save Website Settings</button>
        </div>
      </div>
    </div>
  `;
}

function initWebsiteSettingsHandlers() {
  const saveBtn = document.getElementById("ws-save-btn");
  const slugInput = document.getElementById("ws-slug-input");
  const slugPreview = document.getElementById("ws-slug-preview");
  const livePreviewBtn = document.getElementById("btn-live-preview");
  const copyUrlBtn = document.getElementById("btn-copy-ws-url");
  const enabledToggle = document.getElementById("ws-enabled-toggle");
  const statusPill = document.getElementById("ws-status-pill");
  const statusLabel = document.getElementById("ws-status-label");
  const fileInput = document.getElementById("ws-file-input");
  const uploadProgress = document.getElementById("ws-photo-upload-progress");
  const photoGrid = document.getElementById("ws-photo-grid");

  if (slugInput && slugPreview) {
    slugInput.addEventListener("input", () => {
      const clean = slugInput.value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-");
      slugPreview.textContent = clean || "my-gym";
      if (livePreviewBtn) livePreviewBtn.href = `/g/${clean || 'my-gym'}`;
    });
  }

  if (copyUrlBtn) {
    copyUrlBtn.addEventListener("click", () => {
      const slug = slugInput?.value.trim() || state.websiteSettings?.website?.slug || "";
      const fullUrl = `https://gymledger.online/g/${slug}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(fullUrl).then(() => toast("Website URL copied to clipboard! 📋"));
      } else {
        toast(`Website URL: ${fullUrl}`);
      }
    });
  }

  if (enabledToggle && statusPill && statusLabel) {
    enabledToggle.addEventListener("change", () => {
      const on = enabledToggle.checked;
      statusPill.className = `ws-status-badge ${on ? 'ws-status-active' : 'ws-status-inactive'}`;
      statusLabel.textContent = on ? "Website Active" : "Website Private";
      const dot = statusPill.querySelector(".live-dot");
      if (dot) dot.style.background = on ? "var(--accent)" : "var(--danger)";
    });
  }

  // Handle Photo Upload
  if (fileInput) {
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files?.[0];
      if (!file) return;

      if (uploadProgress) {
        uploadProgress.style.display = "block";
        uploadProgress.textContent = "Compressing photo on device...";
      }

      try {
        const compressedDataUrl = await compressImageToDataUrl(file, 1200, 1200, 0.8);
        if (uploadProgress) uploadProgress.textContent = "Uploading optimized photo...";

        const res = await api("/api/owner/website/photos", {
          method: "POST",
          body: JSON.stringify({ photo_data: compressedDataUrl })
        });

        const newPhotoUrl = res.photoUrl || compressedDataUrl;
        if (!state.websiteSettings) state.websiteSettings = {};
        if (!state.websiteSettings.website) state.websiteSettings.website = {};
        if (!Array.isArray(state.websiteSettings.website.photos)) state.websiteSettings.website.photos = [];
        state.websiteSettings.website.photos.push(newPhotoUrl);

        toast("Photo compressed and added to gallery! ✓");
        render();
      } catch (err) {
        toast("Photo upload failed: " + err.message, true);
        if (uploadProgress) uploadProgress.style.display = "none";
      }
    });
  }

  // Handle Photo Deletions
  if (photoGrid) {
    photoGrid.addEventListener("click", (e) => {
      const rmBtn = e.target.closest("[data-remove-photo]");
      if (!rmBtn) return;
      const idx = parseInt(rmBtn.getAttribute("data-remove-photo"), 10);
      if (!isNaN(idx) && state.websiteSettings?.website?.photos) {
        state.websiteSettings.website.photos.splice(idx, 1);
        render();
      }
    });
  }

  // Handle Save
  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      const cleanSlug = (slugInput?.value || "").toLowerCase().trim().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-");
      if (!cleanSlug || cleanSlug.length < 2) {
        toast("Please enter a valid URL slug (at least 2 letters/numbers).", true);
        slugInput?.focus();
        return;
      }

      const enabled = enabledToggle ? enabledToggle.checked : true;
      const tagline = document.getElementById("ws-tagline-input")?.value || "";
      const about = document.getElementById("ws-about-input")?.value || "";
      const googleMapsQuery = document.getElementById("ws-maps-input")?.value || "";
      const contactPhone = document.getElementById("ws-contact-phone-input")?.value || "";
      const whatsappNumber = document.getElementById("ws-whatsapp-input")?.value || "";

      // Timings
      const timings = {};
      for (const day of ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']) {
        const inp = document.getElementById(`ws-time-${day}`);
        timings[day] = inp?.value.trim() || "06:00 AM – 10:00 PM";
      }

      // Plans toggles
      const planToggles = document.querySelectorAll(".ws-plan-toggle");
      const plans = [];
      planToggles.forEach(pt => {
        plans.push({
          id: pt.getAttribute("data-plan-id"),
          show_on_website: pt.checked ? 1 : 0
        });
      });

      // Trainers updates
      const trainerToggles = document.querySelectorAll(".ws-trainer-toggle");
      const trainers = [];
      trainerToggles.forEach(tt => {
        const tId = tt.getAttribute("data-trainer-id");
        const specInp = document.querySelector(`.ws-trainer-specialty[data-trainer-id="${tId}"]`);
        trainers.push({
          id: tId,
          show_on_website: tt.checked ? 1 : 0,
          specialty: specInp?.value.trim() || null
        });
      });

      const photos = state.websiteSettings?.website?.photos || [];

      const payload = {
        enabled,
        slug: cleanSlug,
        tagline,
        about,
        google_maps_query: googleMapsQuery,
        contact_phone: contactPhone,
        whatsapp_number: whatsappNumber,
        photos,
        timings,
        plans,
        trainers
      };

      try {
        await withSaveToggle(saveBtn, async () => {
          const res = await api("/api/owner/website", {
            method: "PUT",
            body: JSON.stringify(payload)
          });
          if (state.websiteSettings?.website) {
            Object.assign(state.websiteSettings.website, payload);
            state.websiteSettings.website.slug = res.slug || cleanSlug;
          }
          toast("Website settings saved successfully! 🌐");
        }, { savedLabel: "Settings Saved ✓" });
      } catch (err) {
        toast(err.message, true);
      }
    });
  }
}

function renderPage() {
  const content = $("#page-content");
  if (!content) return;

  if (state.user?.role === "demo") {
    const demoAllowed = demoAllowedPages || ["dashboard", "members", "payments", "shop", "trainers", "gyms"];
    if (!demoAllowed.includes(state.page)) {
      state.page = "dashboard";
    }
  }

  if (state.user?.role === "super_admin") {
    if (OWNER_ONLY_PAGES.includes(state.page)) {
      state.page = "dashboard";
      window.history.replaceState(null, "", "/");
    }
  }

  const pages = {
    dashboard: dashboardPage,
    subscription: subscriptionPage,
    trials: trialsPage,
    members: membersPage,
    plans: plansPage,
    payments: paymentsPage,
    shop: shopPage,
    trainers: trainersPage,
    gyms: registeredGymsDirectoryPage,
    "website-settings": websiteSettingsPage,
    "monthly-collections": monthlyCollectionsPage,
    "owner-controls": ownerControlsPage,
    "account-security": accountSecurityPage,
    "super-admin": superAdminPage,
    "member-history": memberHistoryPage,
    "business-suite": businessSuitePage
  };
  content.innerHTML = (pages[state.page] || dashboardPage)();

  const gooeyRoot = $("#gl-gooey-root");
  if (gooeyRoot) {
    const wasOpen = $("#gl-gooey-menu-wrap")?.classList.contains("is-open") || false;
    gooeyRoot.innerHTML = state.user?.role !== "super_admin" ? renderGooeyQuickMenu() : "";
    if (wasOpen) {
      const wrap = $("#gl-gooey-menu-wrap");
      const btn = $("#gl-gooey-toggle-btn");
      if (wrap) wrap.classList.add("is-open");
      if (btn) btn.setAttribute("aria-expanded", "true");
    }
  }

  if (state.page === "shop") {
    initShopHandlers();
  }

  if (state.page === "website-settings") {
    initWebsiteSettingsHandlers();
  }

  if (state.page === "account-security") {
    initAccountSecurityHandlers();
  }

  if (state.page === "owner-controls") {
    initScannerSetupUI();
  }

  if (state.page === "dashboard") {
    startLiveCountAutoRefresh();
    initQuickMemberSearch();
    initGlobalSlashShortcut();
    if (state.user?.checkinMode === "qr_auto") {
      initPassScannerUI();
    } else {
      stopPassScanner();
    }
  } else {
    stopLiveCountAutoRefresh();
    stopPassScanner();
  }

    // Automatic focus on the member-number / scanner field on dashboard (desktop barcode scanner only)
  if (state.page === "dashboard") {
    setTimeout(() => {
      const isMobile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
      if (isMobile) return;
      const scanInp = $("#attendance-scan-code-input");
      const inp = $("#attendance-member-input");
      const targetInp = (state.user?.checkinMode === "qr_auto" && scanInp) ? scanInp : inp;
      if (targetInp && !document.activeElement?.matches("input, select, textarea, button") && !document.querySelector(".modal-backdrop")) {
        targetInp.focus();
      }
    }, 40);
  }
}

function renderMembershipQrSvg(text) {
  if (!window.GymLedgerQRCode) return "";
  try {
    const qr = new window.GymLedgerQRCode(-1, 1);
    qr.addData(String(text || "GL-DEMO"));
    qr.make();
    const n = qr.getModuleCount();
    let rects = "";
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (qr.isDark(y, x)) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
    return `<svg viewBox="0 0 ${n} ${n}" fill="#000" shape-rendering="crispEdges" role="img" aria-label="Membership QR code">${rects}</svg>`;
  } catch {
    return "";
  }
}

function initPublicMembershipLookup() {
  const section = document.querySelector("#check-membership");
  const form = document.querySelector("#public-membership-form");
  if (!section || !form) return;

  const input = document.querySelector("#public-member-id-input");
  const btn = document.querySelector("#public-check-membership-btn");
  const errEl = document.querySelector("#mc-err");
  const otpWrap = document.querySelector("#mc-otp-wrap");
  const card = document.querySelector("#mc-cd");
  const qrWrap = document.querySelector("#mc-cq");
  const ring = document.querySelector("#mc-rg");

  const STATUS_COLOR = { ok: "#8dfa04", wn: "#ffb020", bd: "#ff4d4d", ps: "#8fa38f" };
  let activeController = null;
  let currentLookupId = null;

  const setQr = (val, blur) => {
    if (!qrWrap) return;
    qrWrap.innerHTML = renderMembershipQrSvg(val);
    qrWrap.classList.toggle("is-blur", !!blur);
  };

  const resetCard = () => {
    if (card) card.dataset.s = "ok";
    const setTxt = (id, v) => { const el = document.querySelector(id); if (el) el.textContent = v; };
    setTxt("#mc-cp", "Waiting for ID");
    setTxt("#mc-cn", "Your gym here");
    setTxt("#mc-cpn", "Not checked yet");
    setTxt("#mc-ci", "GL-····");
    setTxt("#mc-cvl", "Valid till");
    setTxt("#mc-cv", "--- --, ----");
    setTxt("#mc-sd", "—");
    setTxt("#mc-st", "—");
    setTxt("#mc-st-sub", "verified online");
    setTxt("#mc-sl", "—");
    const sg = document.querySelector("#mc-sg");
    if (sg) sg.innerHTML = "&nbsp;";
    if (ring) {
      ring.style.stroke = STATUS_COLOR.ok;
      ring.style.strokeDashoffset = "163.4";
    }
    setQr("GL-DEMO", true);
  };

  resetCard();

  if (card && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  }

  const mo = new MutationObserver(() => {
    if (!document.body.contains(section)) {
      activeController?.abort();
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (errEl) errEl.textContent = "";
    if (otpWrap) otpWrap.innerHTML = "";

    const rawCode = (input?.value || "").trim().toUpperCase();
    if (!rawCode || !/^(\d{4}|[A-Z0-9]{2,6}-?\d{3,6})$/i.test(rawCode)) {
      resetCard();
      if (errEl) errEl.textContent = "Enter a 4-digit Gym ID or a Member ID like GL-0148.";
      return;
    }

    activeController?.abort();
    activeController = new AbortController();
    const { signal } = activeController;

    btn.disabled = true;
    btn.textContent = "Checking…";

    try {
      const res = await api("/api/public/membership-lookup/request", {
        method: "POST",
        body: JSON.stringify({ memberCode: rawCode }),
        signal
      });

      btn.disabled = false;
      btn.textContent = "Check status";

      if (!res.ok) {
        resetCard();
        if (errEl) errEl.textContent = res.error || "No member found for that ID. Check the ID, or ask your gym front desk.";
        return;
      }

      if (res.fallback || !res.otpConfigured) {
        if (otpWrap) {
          otpWrap.innerHTML = `
            <div class="mc-notice">
              <strong style="display:block;margin-bottom:4px">🛡️ Member Privacy Protection Active</strong>
              <span>${esc(res.message || "Automated SMS verification is currently not available online. To protect member privacy, exact expiry dates cannot be displayed without mobile verification.")}</span>
            </div>
          `;
        }
        return;
      }

      currentLookupId = res.lookupId;
      if (otpWrap) {
        otpWrap.innerHTML = `
          <div class="mc-otp-box">
            <strong style="display:block;font-size:14px;margin-bottom:4px">Enter 6-Digit Verification Code</strong>
            <p style="margin:0 0 12px;font-size:12.5px;color:var(--mc-mu)">${esc(res.message || `A verification code was sent to your registered number (${res.maskedPhone || ""}).`)}</p>
            <form id="public-otp-form" style="display:flex;flex-direction:column;align-items:center;gap:12px">
              ${renderSplitOtpField({ id: "public-otp-input", name: "otp", label: "Enter 6 digit OTP" })}
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
                <button type="submit" class="mc-pri" style="min-height:42px;padding:0 20px;font-size:14px" id="public-verify-btn">Verify &amp; View Card</button>
                <button type="button" class="gf-sec-btn" style="min-height:42px;padding:0 16px;font-size:13.5px" id="public-cancel-otp-btn">Cancel</button>
              </div>
            </form>
            <div class="mc-err" id="otp-error-box" role="alert"></div>
          </div>
        `;
        initSplitOtpField(otpWrap.querySelector("#public-otp-form"), { autoFocus: true });

        otpWrap.querySelector("#public-cancel-otp-btn")?.addEventListener("click", () => {
          otpWrap.innerHTML = "";
          input?.focus();
        });

        otpWrap.querySelector("#public-otp-form")?.addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const otpCode = (otpWrap.querySelector("#public-otp-input")?.value || "").trim();
          const verifyBtn = otpWrap.querySelector("#public-verify-btn");
          const otpErr = otpWrap.querySelector("#otp-error-box");
          if (otpErr) otpErr.textContent = "";

          if (!/^[0-9]{6}$/.test(otpCode)) {
            if (otpErr) otpErr.textContent = "Please enter a valid 6-digit code.";
            return;
          }

          activeController?.abort();
          activeController = new AbortController();
          if (verifyBtn) { verifyBtn.disabled = true; verifyBtn.textContent = "Verifying…"; }

          try {
            const vRes = await api("/api/public/membership-lookup/verify", {
              method: "POST",
              body: JSON.stringify({ lookupId: currentLookupId, otp: otpCode }),
              signal: activeController.signal
            });

            if (!vRes.ok) {
              if (verifyBtn) { verifyBtn.disabled = false; verifyBtn.textContent = "Verify & View Card"; }
              if (otpErr) otpErr.textContent = vRes.error || "Incorrect verification code.";
              return;
            }

            otpWrap.innerHTML = "";
            const stateCode = vRes.status === "paused" ? "ps" : (vRes.isExpired || vRes.status === "expired" ? "bd" : (vRes.status === "expiring_soon" || vRes.daysRemaining <= 7 ? "wn" : "ok"));
            const statusLabels = { ok: "Active", wn: "Expiring soon", bd: "Expired", ps: "Paused" };
            const statusLabel = statusLabels[stateCode] || "Active";

            const formattedDate = vRes.expiryDate
              ? new Date(`${vRes.expiryDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
              : "—";
            const displayCode = vRes.fullCode || vRes.memberCode || rawCode;
            const daysLeftNum = typeof vRes.daysRemaining === "number" ? vRes.daysRemaining : 0;

            if (card) card.dataset.s = stateCode;
            const setTxt = (id, v) => { const el = document.querySelector(id); if (el) el.textContent = v; };
            setTxt("#mc-cp", statusLabel);
            setTxt("#mc-cn", vRes.gymName || "GymLedger Partner");
            setTxt("#mc-cpn", `${statusLabel} · ${vRes.gymPrefix || "GYM"}`);
            setTxt("#mc-ci", displayCode);
            setTxt("#mc-cvl", stateCode === "bd" ? "Expired on" : "Valid till");
            setTxt("#mc-cv", formattedDate);
            setQr(displayCode, false);

            setTxt("#mc-sd", daysLeftNum < 0 ? "0" : String(daysLeftNum));
            setTxt("#mc-st", statusLabel);
            setTxt("#mc-st-sub", vRes.gymPrefix || "verified");
            setTxt("#mc-sl", formattedDate);
            setTxt("#mc-sg", daysLeftNum < 0 ? `${Math.abs(daysLeftNum)}d ago` : `${daysLeftNum}d left`);

            if (ring) {
              ring.style.stroke = STATUS_COLOR[stateCode] || STATUS_COLOR.ok;
              const pct = Math.max(0, Math.min(1, daysLeftNum / 30));
              ring.style.strokeDashoffset = String(163.4 * (1 - pct));
            }
          } catch (vErr) {
            if (vErr?.name === "AbortError") return;
            if (verifyBtn) { verifyBtn.disabled = false; verifyBtn.textContent = "Verify & View Card"; }
            if (otpErr) otpErr.textContent = vErr?.message || "Verification failed.";
          }
        });
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      btn.disabled = false;
      btn.textContent = "Check status";
      resetCard();
      if (errEl) errEl.textContent = err?.message || "Could not check membership right now. Please try again.";
    }
  });
}

function initFindGymsNearMe() {
  const container = document.querySelector("#find-gyms");
  if (!container) return;

  const gpsBtn = document.querySelector("#btn-gps-find-gyms");
  const manualForm = document.querySelector("#manual-places-form");
  const manualInput = document.querySelector("#manual-places-input");
  const manualBtn = document.querySelector("#btn-manual-search");
  const resultsContainer = document.querySelector("#places-results-container");
  const errEl = document.querySelector("#gf-err");
  const radiusPills = document.querySelectorAll(".gf-seg button[data-radius]");

  let currentRadiusKm = 5;
  let lastSearchMode = null;
  let lastGpsCoords = null;
  let activeController = null;

  const mo = new MutationObserver(() => {
    if (!document.body.contains(container)) {
      activeController?.abort();
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  const renderSvgMap = (places, radiusKm, center, isGps) => {
    const gridLines = Array.from({ length: 12 }, (_, i) => `<path d="M-100 ${i * 50 - 60}H500M${i * 50 - 60} -100V500"/>`).join("");
    let svg = `<svg viewBox="0 0 400 400" role="img" aria-label="Map of gyms"><g stroke="#12201a" fill="none"><g transform="rotate(-24 200 200)">${gridLines}</g></g><g stroke="#1b3320" stroke-width="3" fill="none" stroke-linecap="round"><path d="M0 270C120 220 260 310 400 230"/><path d="M130 0C165 120 120 260 190 400"/></g><circle cx="200" cy="200" r="170" fill="none" stroke="#2a4a22"/><circle cx="200" cy="200" r="113" fill="none" stroke="#1b3320" stroke-dasharray="3 5"/><circle cx="200" cy="200" r="57" fill="none" stroke="#1b3320" stroke-dasharray="3 5"/><text x="200" y="22" fill="#5c6e5c" font-size="12" text-anchor="middle" font-family="inherit">${radiusKm} km</text>`;

    if (isGps) {
      svg += `<circle cx="200" cy="200" r="7" fill="#4db8ff"/><circle cx="200" cy="200" r="16" fill="none" stroke="#4db8ff" opacity="0.5"/>`;
    }

    const withCoords = places.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
    const refLat = center?.latitude ?? (withCoords.length ? withCoords.reduce((s, p) => s + p.latitude, 0) / withCoords.length : null);
    const refLon = center?.longitude ?? (withCoords.length ? withCoords.reduce((s, p) => s + p.longitude, 0) / withCoords.length : null);
    const cosLat = refLat !== null ? Math.cos((refLat * Math.PI) / 180) : 1;

    let maxSpanKm = radiusKm;
    if (!isGps && withCoords.length && refLat !== null && refLon !== null) {
      const dists = withCoords.map((p) => {
        const dy = (p.latitude - refLat) * 111.32;
        const dx = (p.longitude - refLon) * 111.32 * cosLat;
        return Math.hypot(dx, dy);
      });
      maxSpanKm = Math.max(2, ...dists) * 1.15;
    }

    places.forEach((p, idx) => {
      let x = 200;
      let y = 200;
      if (Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && refLat !== null && refLon !== null) {
        const dyKm = (p.latitude - refLat) * 111.32;
        const dxKm = (p.longitude - refLon) * 111.32 * cosLat;
        const rawDist = Math.hypot(dxKm, dyKm);
        const clampedScale = rawDist > maxSpanKm ? (maxSpanKm / rawDist) : 1;
        x = 200 + (dxKm * clampedScale / maxSpanKm) * 162;
        y = 200 - (dyKm * clampedScale / maxSpanKm) * 162;
      } else {
        const angle = ((idx * 137.5) % 360) * (Math.PI / 180);
        const rPx = Math.min(155, ((p.distanceKm || ((idx + 1) * 2)) / maxSpanKm) * 160);
        x = 200 + rPx * Math.cos(angle);
        y = 200 + rPx * Math.sin(angle);
      }

      const lx = x > 260 ? -12 : 12;
      const anchor = x > 260 ? "end" : "start";
      svg += `<g class="gf-pin" data-idx="${idx}" tabindex="0" role="button" aria-label="${esc(p.name)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="gf-pu" r="14" fill="none" stroke="#8dfa04"/><circle class="gf-dot" r="7" fill="#8dfa04"/><text x="${lx}" y="4" font-size="12" fill="#eef5ee" stroke="#050805" stroke-width="3" paint-order="stroke" text-anchor="${anchor}">${esc(p.name)}</text></g>`;
    });

    return `${svg}</svg>`;
  };

  const renderGymCard = (p, idx, isGps) => {
    const hue = (idx * 47 + 95) % 360;
    const initials = (p.name || "GY").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
    const statusHtml = p.isOpen === true
      ? `<span class="gf-ok">Open now</span>`
      : (p.isOpen === false ? `<span class="gf-bd">Closed now</span>` : `<span>Hours N/A</span>`);
    const ratingHtml = typeof p.rating === "number" ? ` · <span class="gf-star">★ ${p.rating.toFixed(1)}</span>` : "";
    const tags = [];
    if (p.isGymLedgerPartner) tags.push("GymLedger Partner");
    if (p.userRatingCount > 0) tags.push(`${p.userRatingCount} reviews`);
    const distNum = typeof p.distanceKm === "number" ? (p.distanceKm < 1 ? `${Math.round(p.distanceKm * 1000)} m` : `${p.distanceKm.toFixed(1)} km`) : "";
    const mapsHref = safeHttpUrl(p.googleMapsUri) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address || ""}`)}`;

    return `
      <div class="gf-gy" data-idx="${idx}" style="animation-delay:${idx * 40}ms">
        <div class="gf-th" style="background:linear-gradient(135deg,hsl(${hue} 90% 62%),hsl(${hue + 40} 80% 48%))">${esc(initials)}</div>
        <div>
          <h4>${esc(p.name)}</h4>
          <small>${esc(p.address || "")} · ${statusHtml}${ratingHtml}</small>
          ${tags.length ? `<div class="gf-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
          <a class="gf-dir" target="_blank" rel="noopener noreferrer" href="${esc(mapsHref)}">Get directions</a>
        </div>
        ${isGps && distNum ? `<div class="gf-rt"><b>${esc(distNum)}</b><small>away</small></div>` : `<div></div>`}
      </div>
    `;
  };

  const selectGym = (idx) => {
    const items = container.querySelectorAll(".gf-pin, .gf-gy");
    const targetCard = container.querySelector(`.gf-gy[data-idx="${idx}"]`);
    const alreadySelected = targetCard?.classList.contains("is-sel");
    items.forEach((el) => {
      el.classList.toggle("is-sel", !alreadySelected && el.dataset.idx === String(idx));
    });
  };

  const executeSearch = async (payload, isGps, headerLabel) => {
    if (!resultsContainer) return;
    if (errEl) errEl.textContent = "";

    activeController?.abort();
    activeController = new AbortController();

    if (gpsBtn) gpsBtn.disabled = true;
    if (manualBtn) manualBtn.disabled = true;

    resultsContainer.innerHTML = `<div class="gf-empty" style="margin-top:24px">Searching gyms within ${currentRadiusKm} km…</div>`;

    try {
      const res = await api("/api/public/gyms/nearby", {
        method: "POST",
        body: JSON.stringify({ ...payload, radiusKm: currentRadiusKm }),
        signal: activeController.signal
      });

      if (gpsBtn) gpsBtn.disabled = false;
      if (manualBtn) manualBtn.disabled = false;

      if (!res.ok) {
        resultsContainer.innerHTML = "";
        if (errEl) errEl.textContent = res.error || "Failed to search for gyms. Please try again.";
        return;
      }

      const places = res.places || [];
      const countLabel = `<b>${places.length} ${places.length === 1 ? "gym" : "gyms"}</b> ${headerLabel}`;
      const listHtml = places.length
        ? places.map((p, idx) => renderGymCard(p, idx, isGps)).join("")
        : `<div class="gf-empty">No gyms found. Try a bigger radius or another area.</div>`;

      resultsContainer.innerHTML = `
        <div class="gf-hd"><span>${countLabel}</span><span>Powered by Google</span></div>
        <div class="gf-gr">
          <div class="gf-map">${renderSvgMap(places, currentRadiusKm, res.center, isGps)}</div>
          <div class="gf-list">${listHtml}</div>
        </div>
        <div class="gf-attr">
          <span>Gym listings retrieved via Google Maps Platform Places API (New).</span>
        </div>
      `;

      resultsContainer.querySelectorAll(".gf-pin, .gf-gy").forEach((el) => {
        el.addEventListener("click", (ev) => {
          if (ev.target.closest(".gf-dir")) return;
          selectGym(el.dataset.idx);
        });
        el.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            selectGym(el.dataset.idx);
          }
        });
      });
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (gpsBtn) gpsBtn.disabled = false;
      if (manualBtn) manualBtn.disabled = false;
      resultsContainer.innerHTML = "";
      if (errEl) errEl.textContent = err?.message || "Failed to contact search service. Please try again.";
    }
  };

  radiusPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      radiusPills.forEach((p) => p.setAttribute("aria-pressed", p === pill ? "true" : "false"));
      currentRadiusKm = Number(pill.getAttribute("data-radius") || 5);
      if (lastSearchMode === "gps" && lastGpsCoords) {
        executeSearch(lastGpsCoords, true, `within ${currentRadiusKm} km of you`);
      }
    });
  });

  gpsBtn?.addEventListener("click", () => {
    if (errEl) errEl.textContent = "";
    if (!navigator.geolocation) {
      if (errEl) errEl.textContent = "Your browser does not support GPS location. Search by neighborhood or city below.";
      manualInput?.focus();
      return;
    }

    const origText = gpsBtn.textContent;
    gpsBtn.disabled = true;
    gpsBtn.textContent = "Finding your location…";

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        gpsBtn.disabled = false;
        gpsBtn.textContent = origText;
        lastSearchMode = "gps";
        lastGpsCoords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        executeSearch(lastGpsCoords, true, `within ${currentRadiusKm} km of you`);
      },
      (err) => {
        gpsBtn.disabled = false;
        gpsBtn.textContent = origText;
        let msg = "Unable to determine your location. Please search by neighborhood or city below.";
        if (err.code === 1) msg = "Location permission denied. Search by neighborhood or city below.";
        else if (err.code === 2) msg = "Location unavailable. Search by neighborhood or city below.";
        else if (err.code === 3) msg = "Location request timed out. Try again or search by neighborhood below.";
        if (errEl) errEl.textContent = msg;
        manualInput?.focus();
      },
      { timeout: 10000, enableHighAccuracy: true, maximumAge: 60000 }
    );
  });

  manualForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = (manualInput?.value || "").trim();
    if (q.length < 2) {
      if (errEl) errEl.textContent = "Type at least 2 letters of a neighborhood or city.";
      manualInput?.focus();
      return;
    }
    lastSearchMode = "txt";
    lastGpsCoords = null;
    executeSearch({ query: q }, false, `for “${esc(q)}”`);
  });
}

function initSiteHeader() {
  const header = document.querySelector("#site-header");
  if (!header) return;

  const dropdownWraps = Array.from(header.querySelectorAll(".site-nav-more-wrap"));
  const hamburger = document.querySelector("#site-hamburger");
  const mobilePanel = document.querySelector("#site-mobile-panel");

  // Dynamic scrolled styling
  const onScroll = () => {
    if (window.scrollY > 12) {
      header.classList.add("header-scrolled");
    } else {
      header.classList.remove("header-scrolled");
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Header Dropdowns (Product & Resources)
  const closeAllDropdowns = (exceptWrap = null) => {
    dropdownWraps.forEach((wrap) => {
      if (wrap === exceptWrap) return;
      const b = wrap.querySelector(".site-nav-more-btn");
      const p = wrap.querySelector(".site-nav-more-panel");
      if (b) {
        b.setAttribute("aria-expanded", "false");
        b.classList.remove("open");
      }
      if (p) p.classList.remove("open");
    });
  };

  dropdownWraps.forEach((wrap) => {
    const btn = wrap.querySelector(".site-nav-more-btn");
    const panel = wrap.querySelector(".site-nav-more-panel");
    if (!btn || !panel) return;

    const close = () => {
      btn.setAttribute("aria-expanded", "false");
      btn.classList.remove("open");
      panel.classList.remove("open");
    };

    const open = () => {
      closeAllDropdowns(wrap);
      btn.setAttribute("aria-expanded", "true");
      btn.classList.add("open");
      panel.classList.add("open");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      if (isOpen) close();
      else open();
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
        panel.querySelector(".site-nav-more-item")?.focus();
      }
    });

    const items = Array.from(panel.querySelectorAll(".site-nav-more-item"));
    items.forEach((item, idx) => {
      item.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          items[(idx + 1) % items.length].focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          items[(idx - 1 + items.length) % items.length].focus();
        } else if (e.key === "Escape") {
          e.preventDefault();
          close();
          btn.focus();
        }
      });
      item.addEventListener("click", close);
    });
  });

  if (dropdownWraps.length) {
    document.addEventListener("click", (e) => {
      if (!dropdownWraps.some((w) => w.contains(e.target))) {
        closeAllDropdowns();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllDropdowns();
      }
    });
  }

  // Mobile Menu & Full Screen Drawer
  if (hamburger && mobilePanel) {
    const closeMobile = () => {
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.classList.remove("is-active");
      mobilePanel.setAttribute("aria-hidden", "true");
      mobilePanel.classList.remove("open");
      document.body.classList.remove("nav-open");
      unlockBodyScroll();
    };

    const openMobile = () => {
      hamburger.setAttribute("aria-expanded", "true");
      hamburger.classList.add("is-active");
      mobilePanel.setAttribute("aria-hidden", "false");
      mobilePanel.classList.add("open");
      document.body.classList.add("nav-open");
      lockBodyScroll();
    };

    hamburger.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = hamburger.getAttribute("aria-expanded") === "true";
      if (isOpen) closeMobile();
      else openMobile();
    });

    mobilePanel.querySelectorAll("a, button").forEach(a => {
      a.addEventListener("click", () => {
        closeMobile();
      });
    });

    mobilePanel.addEventListener("click", (e) => {
      if (e.target === mobilePanel) {
        closeMobile();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobilePanel.classList.contains("open")) {
        closeMobile();
        hamburger.focus();
      }
    });
  }
}

function initMobileNav() {
  initSiteHeader();
}


let googleGsiLoaded = false;
let googleConfigCache = null;

async function loadGoogleGsi() {
  if (window.google?.accounts?.id) {
    googleGsiLoaded = true;
    return;
  }
  if (!googleGsiLoaded) {
    await new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (existing) {
        if (window.google?.accounts?.id) { googleGsiLoaded = true; return resolve(); }
        existing.addEventListener("load", () => { googleGsiLoaded = true; resolve(); });
        existing.addEventListener("error", () => reject(new Error("Could not load Google Sign-In SDK.")));
        return;
      }
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => { googleGsiLoaded = true; resolve(); };
      script.onerror = () => reject(new Error("Could not load Google Sign-In SDK."));
      document.head.appendChild(script);
    });
  }
}

async function handleGoogleCredential(response, mode) {
  if (!response?.credential) return;
  const container = document.querySelector("#google-auth-container");
  if (container) {
    container.innerHTML = `<div style="padding:10px;font-size:12px;color:var(--green);font-weight:700">Authenticating workspace with Google…</div>`;
  }
  try {
    let gymName = "";
    if (mode === "signup") {
      gymName = (document.querySelector("#gymName")?.value || "").trim();
    }
    const data = await api("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential: response.credential, gymName })
    });
    // Make sure the browser actually kept the session cookie. If it did not (e.g. a cookie scoped to a
    // different host was rejected), every later API call would be 401 and the app would silently drop the
    // user back on the landing page. Show a clear message on the login form instead.
    try {
      await api("/api/auth/me");
    } catch (verifyErr) {
      if (verifyErr && verifyErr.status === 401) {
        throw new Error("Login succeeded, but your browser did not keep the session cookie. Open the site using its normal address (https://gymledger.online), clear this site\u0027s cookies, and try again.");
      }
    }
    state.user = data.user;
    state.page = state.user.gymStatus === "suspended" ? "owner-controls" : "dashboard";
    window.history.pushState(null, "", "/");
    await refreshPage();
    toast(data.action === "signup" ? `Workspace created via Google! Your Owner ID is ${data.user.ownerLoginId}.` : "Signed in with Google.");
  } catch (err) {
    $("#auth-error").innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    render();
  }
}

async function initGoogleAuth() {
  const container = document.querySelector("#google-auth-container");
  const btn = document.querySelector("#google-auth-btn");
  const gSlot = document.querySelector("#g-signin-btn");
  if (!container && !btn) return;

  const mode = btn?.dataset.mode || container?.dataset.mode || "login";

  try {
    if (!googleConfigCache) {
      googleConfigCache = await api("/api/auth/google/config").catch(() => null);
    }
    const config = googleConfigCache;
    if (config?.enabled && config?.clientId) {
      await loadGoogleGsi();

      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: config.clientId,
          itp_support: true,
          auto_select: false,
          callback: (response) => handleGoogleCredential(response, mode)
        });

        // 1. Render official Google button: opens first-party popup, fully supported in Safari/iOS/ITP
        if (gSlot) {
          const cardWidth = Math.min(390, container?.clientWidth || 360);
          window.google.accounts.id.renderButton(gSlot, {
            type: "standard",
            theme: "filled_black",
            size: "large",
            text: mode === "signup" ? "signup_with" : "continue_with",
            shape: "rectangular",
            logo_alignment: "left",
            width: cardWidth
          });
          // Hide custom fallback button once official button renders
          if (btn) btn.style.display = "none";
        }

        // 2. Also prompt One Tap where available
        window.google.accounts.id.prompt();
      }
    } else if (btn) {
      btn.addEventListener("click", () => {
        $("#auth-error").innerHTML = `
          <div class="alert" style="border-color:var(--border-strong);background:var(--surface-2);color:var(--text);text-align:left;line-height:1.6">
            <strong style="display:block;margin-bottom:4px;font-size:13px">Google Sign-In is Enabled!</strong>
            To activate one-click Google Sign-In for your domain, configure your Google OAuth Client ID in Cloudflare:
            <code style="display:block;margin:8px 0;background:var(--surface);border:1px solid var(--surface-2);padding:8px 10px;border-radius:8px;color:var(--accent);font-size:11px">npx wrangler secret put GOOGLE_CLIENT_ID</code>
            Authorized Origin: <code style="color:var(--accent);background:var(--surface);padding:2px 6px;border-radius:4px">${esc(location.origin)}</code>
          </div>
        `;
      });
    }
  } catch (err) {
    console.warn("Google Auth initialization note:", err);
  }
}

async function handleLogout() {
  if (typeof closeMobileNav === "function") closeMobileNav();
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch (e) {}
  clearSensitiveClientData();
  try { sessionStorage.removeItem("gl_active_page"); } catch {}
  state.page = "home";
  window.history.pushState(null, "", "/");
  render();
  toast("You have logged out.");
}

// =============================================================
// GymLedger First-Login Setup Wizard Component
// =============================================================
const ONBOARDING_COUNTRIES = [
  { n: "India", c: "IN", d: "+91", len: 10 },
  { n: "United States", c: "US", d: "+1", len: 10 },
  { n: "United Kingdom", c: "GB", d: "+44", len: 10 },
  { n: "United Arab Emirates", c: "AE", d: "+971", len: 9 },
  { n: "Singapore", c: "SG", d: "+65", len: 8 },
  { n: "Australia", c: "AU", d: "+61", len: 9 }
];

const ONBOARDING_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh",
  "Lakshadweep","Puducherry"
];

const ONBOARDING_STEPS = [
  ["Gym name", "What members will see"],
  ["Contact", "How members reach you"],
  ["Location", "City and country"],
  ["Review", "Check your details and finish"]
];

let onboardingState = {
  step: 0,
  data: { gymName: "", country: "IN", phone: "", city: "", state: "", pin: "" },
  errors: {}
};

function getOnboardingCountry() {
  return ONBOARDING_COUNTRIES.find(c => c.c === onboardingState.data.country) || ONBOARDING_COUNTRIES[0];
}

function saveOnboardingDraft() {
  try {
    localStorage.setItem("gl_onboarding_draft", JSON.stringify(onboardingState.data));
  } catch (e) {}
}

function validateOnboardingStep(s) {
  onboardingState.errors = {};
  if (s === 0) {
    const n = (onboardingState.data.gymName || "").trim();
    if (n.length < 2) onboardingState.errors.gymName = "Enter your gym name (at least 2 characters).";
    else if (n.length > 60) onboardingState.errors.gymName = "Keep it under 60 characters.";
  }
  if (s === 1) {
    const c = getOnboardingCountry();
    const p = (onboardingState.data.phone || "").replace(/\D/g, "");
    if (p.length !== c.len) onboardingState.errors.phone = `Enter a valid ${c.len}-digit number.`;
    else if (c.c === "IN" && !/^[6-9]/.test(p)) onboardingState.errors.phone = "Indian mobile numbers start with 6, 7, 8 or 9.";
  }
  if (s === 2) {
    if (!(onboardingState.data.city || "").trim()) onboardingState.errors.city = "Enter your city.";
    if (onboardingState.data.country === "IN") {
      if (!onboardingState.data.state) onboardingState.errors.state = "Select your state.";
      if (!/^\d{6}$/.test(onboardingState.data.pin || "")) onboardingState.errors.pin = "Enter a 6-digit PIN code.";
    }
  }
  return Object.keys(onboardingState.errors).length === 0;
}

function onboardingPage() {
  return `
    <div class="glob-wrap">
      <div id="gymledger-onboarding" class="glob" aria-live="polite"></div>
      <button class="glob-signout" id="glob-signout" type="button">Sign out</button>
    </div>
  `;
}

function renderOnboardingWizard() {
  const root = $("#gymledger-onboarding");
  if (!root) return;

  const step = onboardingState.step;
  const data = onboardingState.data;
  const errors = onboardingState.errors;
  const curCountry = getOnboardingCountry();

  let h = ["", ""];
  let fieldsHtml = "";

  if (step === 0) {
    h = ["What is your gym called?", "These details appear on receipts and your member records."];
    fieldsHtml = `
      <div class="glob-field ${errors.gymName ? 'err' : ''}">
        <label for="f-gymName">Gym name</label>
        <input id="f-gymName" type="text" placeholder="e.g. Iron Temple Fitness" autocomplete="off" value="${esc(data.gymName || '')}">
        <div class="glob-error" id="e-gymName">${esc(errors.gymName || '')}</div>
      </div>
    `;
  } else if (step === 1) {
    h = ["How can members reach you?", "Use the number your members already call."];
    fieldsHtml = `
      <div class="glob-field">
        <label for="f-country">Country</label>
        <p class="glob-hint">Sets your currency and phone dial code.</p>
        <select id="f-country">
          ${ONBOARDING_COUNTRIES.map(c => `<option value="${c.c}" ${c.c === data.country ? 'selected' : ''}>${esc(c.n)} (${c.d})</option>`).join("")}
        </select>
        <div class="glob-error"></div>
      </div>
      <div class="glob-field ${errors.phone ? 'err' : ''}">
        <label for="f-phone">Contact number</label>
        <div class="glob-phone">
          <div class="glob-code">${esc(curCountry.d)}</div>
          <input id="f-phone" type="tel" placeholder="Mobile number" autocomplete="off" style="flex:1" value="${esc(data.phone || '')}">
        </div>
        <div class="glob-error" id="e-phone">${esc(errors.phone || '')}</div>
      </div>
    `;
  } else if (step === 2) {
    h = ["Where is your gym?", "Add your street address any time in Settings."];
    if (data.country === "IN") {
      fieldsHtml = `
        <div class="glob-field ${errors.city ? 'err' : ''}">
          <label for="f-city">City</label>
          <input id="f-city" type="text" placeholder="e.g. Jammu" autocomplete="off" value="${esc(data.city || '')}">
          <div class="glob-error" id="e-city">${esc(errors.city || '')}</div>
        </div>
        <div class="glob-field ${errors.state ? 'err' : ''}">
          <label for="f-state">State</label>
          <select id="f-state">
            <option value="">Select state</option>
            ${ONBOARDING_STATES.map(s => `<option value="${s}" ${s === data.state ? 'selected' : ''}>${esc(s)}</option>`).join("")}
          </select>
          <div class="glob-error" id="e-state">${esc(errors.state || '')}</div>
        </div>
        <div class="glob-row">
          <div class="glob-field ${errors.pin ? 'err' : ''}">
            <label for="f-pin">PIN code</label>
            <input id="f-pin" type="text" inputmode="numeric" maxlength="6" placeholder="6 digits" autocomplete="off" value="${esc(data.pin || '')}">
            <div class="glob-error" id="e-pin">${esc(errors.pin || '')}</div>
          </div>
          <div class="glob-field">
            <label for="f-country-loc">Country</label>
            <select id="f-country-loc">
              ${ONBOARDING_COUNTRIES.map(c => `<option value="${c.c}" ${c.c === data.country ? 'selected' : ''}>${esc(c.n)} (${c.d})</option>`).join("")}
            </select>
            <div class="glob-error"></div>
          </div>
        </div>
      `;
    } else {
      fieldsHtml = `
        <div class="glob-field ${errors.city ? 'err' : ''}">
          <label for="f-city">City</label>
          <input id="f-city" type="text" placeholder="e.g. Jammu" autocomplete="off" value="${esc(data.city || '')}">
          <div class="glob-error" id="e-city">${esc(errors.city || '')}</div>
        </div>
        <div class="glob-field">
          <label for="f-country-loc">Country</label>
          <select id="f-country-loc">
            ${ONBOARDING_COUNTRIES.map(c => `<option value="${c.c}" ${c.c === data.country ? 'selected' : ''}>${esc(c.n)} (${c.d})</option>`).join("")}
          </select>
          <div class="glob-error"></div>
        </div>
      `;
    }
  } else if (step === 3) {
    h = ["Review and finish", "Check your details. You can change them later in Settings."];
    const locStr = [data.city.trim(), data.state, data.pin, curCountry.n].filter(Boolean).join(", ");
    fieldsHtml = `
      <div class="glob-review">
        <div class="item">
          <div>
            <small>Gym name</small>
            <strong>${esc(data.gymName.trim())}</strong>
          </div>
          <button class="glob-edit" type="button" data-edit-step="0">Edit</button>
        </div>
        <div class="item">
          <div>
            <small>Contact number</small>
            <strong>${esc(curCountry.d + " " + (data.phone || "").replace(/\D/g, ""))}</strong>
          </div>
          <button class="glob-edit" type="button" data-edit-step="1">Edit</button>
        </div>
        <div class="item">
          <div>
            <small>Location</small>
            <strong>${esc(locStr)}</strong>
          </div>
          <button class="glob-edit" type="button" data-edit-step="2">Edit</button>
        </div>
      </div>
    `;
  }

  root.innerHTML = `
    <aside class="glob-side">
      <div class="glob-brand">
        <div class="glob-logo">GL</div>
        <span>GymLedger</span>
      </div>
      <ol class="glob-steps">
        ${ONBOARDING_STEPS.map((s, i) => {
          const cls = i === step ? "active" : (i < step ? "done" : "");
          return `
            <li class="${cls}">
              <div class="glob-dot">${i < step ? "✓" : (i + 1)}</div>
              <div>
                <b>${esc(s[0])}</b>
                <span>${esc(s[1])}</span>
              </div>
            </li>
          `;
        }).join("")}
      </ol>
      <div class="glob-foot">Your gym data stays private to your workspace.</div>
    </aside>
    <section class="glob-main">
      <h1>${esc(h[0])}</h1>
      <p class="glob-sub">${esc(h[1])}</p>
      ${fieldsHtml}
      <div class="glob-actions">
        <button class="glob-btn" id="glob-back-btn" type="button" ${step === 0 ? 'disabled' : ''}>Back</button>
        <button class="glob-btn primary" id="glob-next-btn" type="button">${step === 3 ? 'Finish setup' : 'Continue'}</button>
      </div>
    </section>
  `;

  // Attach event handlers
  const gymNameInput = $("#f-gymName", root);
  if (gymNameInput) {
    gymNameInput.oninput = () => { onboardingState.data.gymName = gymNameInput.value; saveOnboardingDraft(); };
    gymNameInput.onkeydown = e => { if (e.key === "Enter") nextStep(); };
  }

  const countrySelect = $("#f-country", root);
  if (countrySelect) {
    countrySelect.onchange = () => {
      onboardingState.data.country = countrySelect.value;
      if (onboardingState.data.country !== "IN") {
        onboardingState.data.state = "";
        onboardingState.data.pin = "";
      }
      saveOnboardingDraft();
      renderOnboardingWizard();
    };
  }

  const countryLocSelect = $("#f-country-loc", root);
  if (countryLocSelect) {
    countryLocSelect.onchange = () => {
      onboardingState.data.country = countryLocSelect.value;
      if (onboardingState.data.country !== "IN") {
        onboardingState.data.state = "";
        onboardingState.data.pin = "";
      }
      saveOnboardingDraft();
      renderOnboardingWizard();
    };
  }

  const phoneInput = $("#f-phone", root);
  if (phoneInput) {
    phoneInput.oninput = () => { onboardingState.data.phone = phoneInput.value; saveOnboardingDraft(); };
    phoneInput.onkeydown = e => { if (e.key === "Enter") nextStep(); };
  }

  const cityInput = $("#f-city", root);
  if (cityInput) {
    cityInput.oninput = () => { onboardingState.data.city = cityInput.value; saveOnboardingDraft(); };
    cityInput.onkeydown = e => { if (e.key === "Enter") nextStep(); };
  }

  const stateSelect = $("#f-state", root);
  if (stateSelect) {
    stateSelect.onchange = () => { onboardingState.data.state = stateSelect.value; saveOnboardingDraft(); };
  }

  const pinInput = $("#f-pin", root);
  if (pinInput) {
    pinInput.oninput = () => {
      pinInput.value = pinInput.value.replace(/\D/g, "");
      onboardingState.data.pin = pinInput.value;
      saveOnboardingDraft();
    };
    pinInput.onkeydown = e => { if (e.key === "Enter") nextStep(); };
  }

  const backBtn = $("#glob-back-btn", root);
  if (backBtn) {
    backBtn.onclick = () => {
      if (onboardingState.step > 0) {
        onboardingState.step--;
        onboardingState.errors = {};
        renderOnboardingWizard();
      }
    };
  }

  const nextBtn = $("#glob-next-btn", root);
  if (nextBtn) {
    nextBtn.onclick = () => nextStep();
  }

  $$(".glob-edit", root).forEach(btn => {
    btn.onclick = () => {
      const targetStep = Number(btn.dataset.editStep);
      if (!isNaN(targetStep)) {
        onboardingState.step = targetStep;
        onboardingState.errors = {};
        renderOnboardingWizard();
      }
    };
  });

  const firstInput = root.querySelector(".glob-main input, .glob-main select");
  if (firstInput && step < 3 && !errors.__skipFocus) {
    firstInput.focus({ preventScroll: true });
  }
}

function nextStep() {
  if (onboardingState.step < 3) {
    if (!validateOnboardingStep(onboardingState.step)) {
      renderOnboardingWizard();
      const errEl = document.querySelector(".glob-field.err input, .glob-field.err select");
      if (errEl) errEl.focus();
      return;
    }
    onboardingState.step++;
    renderOnboardingWizard();
  } else {
    finishOnboardingWizard();
  }
}

async function finishOnboardingWizard() {
  const curCountry = getOnboardingCountry();
  const out = {
    gymName: (onboardingState.data.gymName || "").trim(),
    country: curCountry.n,
    dialCode: curCountry.d,
    phone: (onboardingState.data.phone || "").replace(/\D/g, ""),
    city: (onboardingState.data.city || "").trim(),
    state: onboardingState.data.state || "",
    pin: (onboardingState.data.pin || "").replace(/\D/g, "")
  };

  const root = $("#gymledger-onboarding");
  if (root) {
    root.textContent = "";
    root.style.display = "block";
    const done = document.createElement("div");
    done.className = "glob-done";
    done.innerHTML = `<h1>You're all set</h1><p class="glob-sub">${esc(out.gymName)} is ready. Opening your dashboard…</p>`;
    root.appendChild(done);
  }

  try {
    if (window.GymLedgerOnboarding && typeof window.GymLedgerOnboarding.onComplete === "function") {
      await window.GymLedgerOnboarding.onComplete(out);
    }
  } catch (err) {
    if (root) root.style.display = "";
    renderOnboardingWizard();
  }
}

function initOnboardingEvents() {
  let savedDraft = {};
  try {
    savedDraft = JSON.parse(localStorage.getItem("gl_onboarding_draft") || "{}");
  } catch (e) {}

  const defaultCountryCode = (state.user?.gymCountry === "United States" ? "US"
    : state.user?.gymCountry === "United Kingdom" ? "GB"
    : state.user?.gymCountry === "United Arab Emirates" ? "AE"
    : state.user?.gymCountry === "Singapore" ? "SG"
    : state.user?.gymCountry === "Australia" ? "AU"
    : "IN");

  let initialCountry = savedDraft.country || defaultCountryCode;
  const matched = ONBOARDING_COUNTRIES.find(c => c.c === initialCountry || c.n.toLowerCase() === (savedDraft.country || "").toLowerCase());
  initialCountry = matched ? matched.c : "IN";

  onboardingState = {
    step: 0, // Requirement 4: Start at step 1 with any saved values prefilled
    data: {
      gymName: savedDraft.gymName || (state.user?.gymName && state.user.gymName !== "My Gym" ? state.user.gymName : "") || "",
      country: initialCountry,
      phone: savedDraft.phone || (state.user?.gymPhone || "") || "",
      city: savedDraft.city || (state.user?.gymCity || "") || "",
      state: savedDraft.state || (state.user?.gymState || "") || "",
      pin: savedDraft.pin || (state.user?.gymPin || "") || ""
    },
    errors: {}
  };

  renderOnboardingWizard();

  const signoutBtn = $("#glob-signout");
  if (signoutBtn) {
    signoutBtn.onclick = async () => {
      if (window.GymLedgerOnboarding && typeof window.GymLedgerOnboarding.onSignOut === "function") {
        await window.GymLedgerOnboarding.onSignOut();
      } else {
        await handleLogout();
      }
    };
  }
}

window.GymLedgerOnboarding = {
  async onComplete(data) {
    const res = await api("/api/owner/onboarding", {
      method: "PUT",
      body: JSON.stringify(data)
    });
    if (state.user) {
      state.user.onboardingComplete = true;
      state.user.gymName = res.gymName || data.gymName;
      state.user.gymPhone = res.phone || data.phone;
      state.user.gymCountry = res.country || data.country;
      state.user.gymDialCode = res.dialCode || data.dialCode;
      state.user.gymCity = res.city || data.city;
      state.user.gymState = res.state || data.state;
      state.user.gymPin = res.pin || data.pin;
      state.user.gymAddress = res.address || [data.city, data.state, data.pin, data.country].filter(Boolean).join(", ");
    }
    try {
      localStorage.removeItem("gl_onboarding_draft");
    } catch (e) {}
    state.page = "dashboard";
    setTimeout(() => {
      render();
      toast("Gym profile setup complete! Welcome to your dashboard.");
    }, 700);
    return res;
  },
  async onSignOut() {
    await handleLogout();
  }
};

function renderErrorBoundary(err) {
  const app = $("#app");
  if (!app) return;
  console.error("Global Error Boundary caught error:", err);
  app.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--bg)">
      <div class="card" style="max-width:500px;width:100%;text-align:center;padding:40px 28px;background:var(--surface);border:1px solid var(--border);border-radius:18px;box-shadow:0 25px 60px rgba(0,0,0,0.6)">
        <div style="width:64px;height:64px;border-radius:50%;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#f87171;display:flex;align-items:center;justify-content:center;font-size:30px;margin:0 auto 20px">
          ⚠️
        </div>
        <h2 style="font:700 22px 'Space Grotesk',sans-serif;margin:0 0 10px;color:var(--text)">Something went wrong, try again</h2>
        <p style="font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 24px">
          We encountered an unexpected display issue. Your gym records are safe on the server.
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn-primary" id="btn-boundary-retry" style="min-width:130px;padding:12px 20px">
            Try Again ↻
          </button>
          <button type="button" class="btn btn-ghost" id="btn-boundary-dashboard" style="min-width:130px;padding:12px 20px">
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  `;

  $("#btn-boundary-retry")?.addEventListener("click", () => {
    try {
      render();
    } catch {
      window.location.reload();
    }
  });

  $("#btn-boundary-dashboard")?.addEventListener("click", () => {
    state.page = "dashboard";
    try {
      render();
    } catch {
      window.location.href = "/";
    }
  });
}

window.addEventListener("error", (e) => {
  console.error("Global uncaught error:", e.error || e.message);
  const app = $("#app");
  if (app && (!app.innerHTML || app.innerHTML.trim() === "")) {
    renderErrorBoundary(e.error);
  }
});

window.addEventListener("unhandledrejection", (e) => {
  console.error("Global unhandled rejection:", e.reason);
  const msg = e.reason?.message || (typeof e.reason === "string" ? e.reason : "An unexpected error occurred.");
  toast(msg, true);
});

function initGl3d() {
  try {
    // 1. Stats Counter Animation
    var nums = document.querySelectorAll('.gl3d-counter');
    if (nums.length) {
      var stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var statAnchor = new Date("2026-11-18T00:00:00+05:30").getTime();
      var daysPassed = Math.max(0, Math.floor((Date.now() - statAnchor) / 86400000));
      function runCounter(el) {
        if (el.__gl_ran) return;
        el.__gl_ran = true;
        var base = el.dataset.base ? +el.dataset.base : null;
        var rate = el.dataset.rate ? +el.dataset.rate : 1;
        var to = base !== null ? (base + Math.floor(daysPassed * rate)) : (+el.dataset.to || 0);
        var suf = el.dataset.suf || '', t0 = null;
        if (stillMotion) {
          el.textContent = to.toLocaleString('en-IN') + suf;
          return;
        }
        function st(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1400, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN') + (p === 1 ? suf : '');
          if (p < 1) requestAnimationFrame(st);
        }
        requestAnimationFrame(st);
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function(es) {
          es.forEach(function(e) {
            if (e.isIntersecting) {
              runCounter(e.target);
              io.unobserve(e.target);
            }
          });
        }, { threshold: 0.1 });
        nums.forEach(function(n) { io.observe(n); });
      } else {
        nums.forEach(runCounter);
      }
    }

    // 2. Hero 3D Scene Interactivity & Auto Demo
    var root = document.getElementById('gl3d-root'),
        rig = document.getElementById('gl3d-rig'),
        ci = document.getElementById('gl3d-ci'),
        ph = document.getElementById('gl3d-ph'),
        tc = document.getElementById('gl3d-tc');

    if (root && rig && !root.__gl3d) {
      root.__gl3d = true;
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function fit() {
        if (!root) return;
        root.style.setProperty('--gl-s', Math.min(1, root.clientWidth / 620));
      }
      fit();
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(fit).observe(root);
      } else {
        window.addEventListener('resize', fit);
      }

      root.addEventListener('pointermove', function(e) {
        var b = root.getBoundingClientRect();
        rig.style.setProperty('--gl-rx', (((e.clientX - b.left) / b.width - 0.5) * 22) + 'deg');
        rig.style.setProperty('--gl-ry', (-((e.clientY - b.top) / b.height - 0.5) * 14) + 'deg');
      });
      root.addEventListener('pointerleave', function() {
        rig.style.removeProperty('--gl-rx');
        rig.style.removeProperty('--gl-ry');
      });

      var tick = false;
      window.addEventListener('scroll', function() {
        if (still || tick) return;
        tick = true;
        requestAnimationFrame(function() {
          if (rig) rig.style.setProperty('--gl-sy', Math.min(window.scrollY / window.innerHeight, 1.5) * 38 + 'deg');
          tick = false;
        });
      }, { passive: true });

      var s = 0;
      function demo() {
        if (s === 0) {
          if (ci) { ci.className = 'gl-ci'; ci.textContent = 'Check in'; }
          if (ph) { ph.className = 'gl-phone'; }
          if (tc) { tc.textContent = '42'; }
        } else if (s === 1) {
          if (ci) ci.className = 'gl-ci gl-press';
        } else if (s === 2) {
          if (ci) { ci.className = 'gl-ci gl-done'; ci.textContent = 'Checked in ✓'; }
          if (tc) { tc.textContent = '43'; }
        } else if (s === 3) {
          if (ph) ph.className = 'gl-phone gl-on';
        }
        s = (s + 1) % 6;
      }

      if (still) {
        if (ci) { ci.className = 'gl-ci gl-done'; ci.textContent = 'Checked in ✓'; }
        if (ph) { ph.className = 'gl-phone gl-on'; }
        if (tc) { tc.textContent = '43'; }
      } else {
        demo();
        setInterval(demo, 1500);
      }
    }

    // 3. How It Works 3D Cards Tilt
    var howWrap = document.getElementById('gl3d-how-wrap');
    if (howWrap && !howWrap.__gl_init) {
      howWrap.__gl_init = true;
      var cardsStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!cardsStill) {
        var cards = howWrap.querySelectorAll('.gl3d-card');
        cards.forEach(function(c) {
          c.addEventListener('pointermove', function(e) {
            var b = c.getBoundingClientRect();
            c.style.transform = 'rotateY(' + (((e.clientX - b.left) / b.width - 0.5) * 16) + 'deg) rotateX(' + (-((e.clientY - b.top) / b.height - 0.5) * 16) + 'deg)';
          });
          c.addEventListener('pointerleave', function() {
            c.style.transform = '';
          });
        });
      }
    }
  } catch (_) {}
}

function render() {
  const app = $("#app");
  if (!app) return;
  if (typeof __kioskShowcaseCleanup === "function") {
    __kioskShowcaseCleanup();
    __kioskShowcaseCleanup = null;
  }
  try {
    if (typeof window.__markGymLedgerMounted === "function") {
      window.__markGymLedgerMounted();
    }

    if (state.page && state.page !== "home") {
      if (document.documentElement.classList.contains("gl-splash-on")) {
        document.documentElement.classList.remove("gl-splash-on");
        const sp = document.getElementById("gl-splash");
        if (sp && sp.parentNode) sp.parentNode.removeChild(sp);
      }
    }

    // Handle Registered Gyms Directory Page
    if (state.page === "gyms" || state.page === "registered-gyms") {
      app.innerHTML = registeredGymsDirectoryPage();
      return;
    }

    // Handle Public /pricing Route (Shared PricingPlans Component)
    if (state.page === "pricing") {
      app.innerHTML = publicPricingPage();
      initSiteHeader();
      return;
    }

    // Handle Legal & Public Information Pages
    if (LEGAL_PAGES.includes(state.page)) {
      const legalMap = {
        about: aboutPage,
        contact: contactPage,
        privacy: privacyPolicyPage,
        terms: termsOfServicePage,
        "data-deletion": dataDeletionPage,
        cookies: cookiesPage,
        faq: faqPage
      };
      app.innerHTML = (legalMap[state.page] || aboutPage)();
      return;
    }

    if (state.page === "404") {
      app.innerHTML = renderErrorPage({ code: "404" });
      initErrorPageActions();
      return;
    }

    if (state.page === "setup-password") {
      app.innerHTML = setupPasswordPage();
      initSetupPasswordEvents();
      return;
    }

    if (state.page === "super-admin" && (!state.user || state.user.role !== "super_admin")) {
      state.page = "login";
      window.history.replaceState(null, "", "/login");
    }

    if (state.page === "public-photo-upload") {
      app.innerHTML = publicPhotoUploadAppPage(state.photoUploadToken);
      initPublicPhotoUploadAppEvents(state.photoUploadToken);
      return;
    }

    if (!state.user) {
      if (state.page === "request-account") {
        app.innerHTML = requestAccountPage();
        return;
      }
      if (state.page === "signup") {
        app.innerHTML = signupNoticePage();
        return;
      }
      app.innerHTML = state.page==="login" ? authPage("login") : landing();
      if (state.page === "login") {
        initLoginPage();
        if (document.documentElement.classList.contains("gl-splash-on")) {
          document.documentElement.classList.remove("gl-splash-on");
          const sp = document.getElementById("gl-splash");
          if (sp && sp.parentNode) sp.parentNode.removeChild(sp);
        }
      } else {
        initPublicMembershipLookup();
        initFindGymsNearMe();
        initSiteHeader();
        checkInitialSolutionHash();
        initTvKioskShowcase();
        initQrStepsSection();
        initGl3d();
        initSvgDustScroll();
        if (typeof window.initGlSplash === "function") {
          window.initGlSplash();
        }
      }
    } else {
      if (document.documentElement.classList.contains("gl-splash-on")) {
        document.documentElement.classList.remove("gl-splash-on");
        const sp = document.getElementById("gl-splash");
        if (sp && sp.parentNode) sp.parentNode.removeChild(sp);
      }
      // Requirements 1 & 7: Check onboardingComplete on gym profile
      if (state.user.role !== "super_admin" && state.user.onboardingComplete === false) {
        app.innerHTML = onboardingPage();
        initOnboardingEvents();
        return;
      }
      app.innerHTML = shell();
      renderPage();
    }
  } catch (err) {
    renderErrorBoundary(err);
  }
}

// -------------------------------------------------------------
// Modals & Entity Forms
// -------------------------------------------------------------
function openModal(title, fields, submitLabel, initial={}, sizeClass="") {
  const html = fields.map(f => {
    if (f.type==="section") {
      return `<div class="form-section-divider span-2"><h4>${esc(f.label)}</h4>${f.help?`<p class="muted">${esc(f.help)}</p>`:""}</div>`;
    }
    if (f.type==="photo-capture") {
      const curPhoto = f.value || "";
      const assignedId = f.assignedId || "";
      const isNew = f.isNew !== false;
      const customGymNum = f.customGymNumber || "";
      return `
        <div class="gl-d2-hero span-2" id="member-photo-widget">
          <input type="hidden" name="photo_url" id="member-photo-input" value="${esc(curPhoto)}">
          
          <div class="gl-d2-hero-left">
            <div class="gl-d2-avatar-wrap">
              <div class="gl-d2-avatar" id="member-photo-preview-box">
                ${curPhoto ? `<img src="${esc(curPhoto)}" class="member-photo-avatar-img" id="member-photo-preview-img" alt="Member Avatar">` : `<span class="member-photo-avatar-placeholder" id="member-photo-placeholder">👤</span>`}
              </div>
              <div class="gl-d2-camera-badge" title="Profile picture">📷</div>
            </div>
            
            <div class="gl-d2-hero-info">
              <h3>⚡ Member Profile Photo</h3>
              <p>Assign face for rapid camera / QR front-desk check-in</p>
              <div class="gl-d2-actions">
                <label class="gl-d2-btn-chip" id="btn-gallery-label" style="cursor:pointer;margin:0">
                  📁 Upload
                  <input type="file" id="member-file-upload-input" accept="image/jpeg,image/png,image/webp" style="display:none">
                </label>
                <button type="button" class="gl-d2-btn-chip primary" id="btn-capture-qr">📱 QR Capture</button>
                <button type="button" class="gl-d2-btn-chip" id="btn-open-camera" title="Direct front-desk camera">📷 Webcam</button>
                <button type="button" class="gl-d2-btn-chip danger" id="btn-remove-photo" style="${curPhoto ? '' : 'display:none;'}">✕ Remove</button>
              </div>
            </div>
          </div>

          ${assignedId ? `
            <div class="gl-d2-hero-id-col">
              <div class="gl-d2-id-tag-label">ASSIGNED GYM ID</div>
              <div class="gl-d2-id-box">
                ${isNew ? `
                  <span class="gl-d2-id-hash">#</span>
                  <input type="text" name="custom_gym_number" class="gl-d2-id-input" maxlength="4" placeholder="${esc(assignedId)}" value="${esc(customGymNum)}" title="Leave blank for auto-assigned #${esc(assignedId)}, or enter custom 4 digits">
                ` : `
                  <span class="gl-d2-id-hash">#</span>
                  <span class="gl-d2-id-static">${esc(assignedId)}</span>
                `}
              </div>
              <div class="gl-d2-id-subtext">${isNew ? `Auto-assigns #${esc(assignedId)}` : 'Permanent Gym ID'}</div>
            </div>
          ` : ''}

          <div id="member-photo-status-notice" style="width:100%;margin-top:10px;font-size:12px;display:none"></div>
          <div class="camera-stream-box" id="camera-stream-container" style="display:none;width:100%;margin-top:12px">
            <video id="camera-stream-video" autoplay playsinline class="camera-stream-video"></video>
            <div class="camera-stream-actions">
              <button type="button" class="btn btn-primary btn-sm" id="btn-snap-photo">📸 Snap Photo</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-camera">Cancel</button>
            </div>
          </div>
        </div>
      `;
    }
    if (f.type==="location-detector") {
      return `
        <div class="location-detect-card span-2" id="location-detect-container">
          <div class="location-detect-header">
            <div class="location-detect-info">
              <div class="location-detect-title">
                <span class="location-icon">📍</span>
                <strong>Auto-Detect Address via GPS</strong>
              </div>
              <p class="muted">Detect device location to automatically populate Street, City, State, PIN Code & Country.</p>
            </div>
            <button type="button" class="btn btn-outline-green btn-sm" id="btn-detect-gps-location">
              <span class="gps-btn-icon">📍</span>
              <span class="gps-btn-label">Detect My Location</span>
            </button>
          </div>
          <div id="location-detect-feedback" style="display:none"></div>
        </div>
      `;
    }
    const value = initial[f.name]??f.value??"";
    if (f.type==="select") return `<div class="field ${f.span?"span-2":""}"><label>${esc(f.label)}</label><select name="${esc(f.name)}" ${f.required?"required":""}>${f.options.map(o=>`<option value="${esc(o.value)}" ${String(o.value)===String(value)?"selected":""}>${esc(o.label)}</option>`).join("")}</select></div>`;
    if (f.type==="checkbox") return `<div class="field span-2"><label style="display:flex;gap:10px;align-items:flex-start;line-height:1.5"><input name="${esc(f.name)}" type="checkbox" value="1" ${value===true||value===1||value==="1"?"checked":""} style="width:auto;margin-top:3px"> <span>${esc(f.label)}${f.help?`<small class="muted" style="display:block;margin-top:5px">${esc(f.help)}</small>`:""}</span></label></div>`;
    if (f.type==="textarea") return `<div class="field span-2"><label>${esc(f.label)}</label><textarea name="${esc(f.name)}" maxlength="${f.max||1000}" ${f.placeholder?`placeholder="${esc(f.placeholder)}"`:""}>${esc(value)}</textarea></div>`;
    return `<div class="field ${f.span?"span-2":""}"><label>${esc(f.label)}</label><input name="${esc(f.name)}" type="${f.type||"text"}" value="${esc(value)}" ${f.required===false?"":"required"} ${f.placeholder?`placeholder="${esc(f.placeholder)}"`:""} ${f.readOnly?"readonly style='opacity:0.85;cursor:not-allowed;background:var(--surface);color:var(--green);font-family:\"DM Mono\",monospace;font-weight:600'":""} ${f.min!==undefined?`min="${f.min}"`:""} ${f.max!==undefined?`max="${f.max}"`:""} ${f.step?`step="${f.step}"`:""} ${f.maxLength?`maxlength="${f.maxLength}"`:""}></div>`;
  }).join("");

  // Remove any lingering modals to prevent duplicate overlays
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());

  const back = document.createElement("div");
  back.className = "modal-backdrop";
  back.innerHTML = `
    <section class="modal ${esc(sizeClass)}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head">
        <h3>${esc(title)}</h3>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <form id="modal-form">
        <div class="modal-scroll-body">
          <div id="modal-error"></div>
          <div class="form-grid">${html}</div>
        </div>
        <div class="actions modal-actions">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
          ${state.user?.role === "demo" ? `
            <button class="btn btn-primary demo-disabled" type="button" data-demo-disabled="true" title="Register to use this feature">${esc(submitLabel)}</button>
          ` : `
            <button class="btn btn-primary" type="submit">${esc(submitLabel)}</button>
          `}
        </div>
      </form>
    </section>
  `;
  document.body.append(back);
  document.body.classList.add("modal-open");
  document.documentElement.classList.add("modal-open");

  if (state.user?.role === "demo") {
    back.querySelector("#modal-form")?.addEventListener("submit", e => {
      e.preventDefault();
      openDemoRestrictedModal();
    });
  }

  const origRemove = back.remove.bind(back);
  back.remove = () => {
    origRemove();
    if (!document.querySelector(".modal-backdrop")) {
      document.body.classList.remove("modal-open");
      document.documentElement.classList.remove("modal-open");
    }
  };

  back.addEventListener("click", e => {
    if (e.target===back || e.target.closest("[data-close-modal]")) back.remove();
  });
  return { root: back, form: $("#modal-form", back) };
}

function initLocationDetection(modal) {
  const detectBtn = modal.root.querySelector("#btn-detect-gps-location");
  if (!detectBtn) return;

  const feedbackBox = modal.root.querySelector("#location-detect-feedback");
  const btnLabel = detectBtn.querySelector(".gps-btn-label");
  const btnIcon = detectBtn.querySelector(".gps-btn-icon");

  const line1Input = modal.form.querySelector('input[name="address_line1"]');
  const streetInput = modal.form.querySelector('input[name="street_locality"]');
  const cityInput = modal.form.querySelector('input[name="city"]');
  const stateInput = modal.form.querySelector('input[name="state"]');
  const pincodeInput = modal.form.querySelector('input[name="pincode"]');
  const countryInput = modal.form.querySelector('input[name="country"]');

  const showDetectStatus = (type, htmlMessage) => {
    if (!feedbackBox) return;
    feedbackBox.style.display = "block";
    feedbackBox.className = `location-feedback-box ${type}`;
    feedbackBox.innerHTML = htmlMessage;
  };

  const resetDetectBtn = (label = "Detect My Location") => {
    detectBtn.disabled = false;
    if (btnIcon) btnIcon.textContent = "📍";
    if (btnLabel) btnLabel.textContent = label;
  };

  const applyDetectedAddress = (address, displayName) => {
    if (!address) return;
    if (address.street_locality && streetInput) streetInput.value = address.street_locality;
    if (address.city && cityInput) cityInput.value = address.city;
    if (address.state && stateInput) stateInput.value = address.state;
    if (address.pincode && pincodeInput) pincodeInput.value = address.pincode;
    if (address.country && countryInput) countryInput.value = address.country;

    showDetectStatus("success", `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
        <div>
          <strong>✓ Location detected:</strong> ${esc(displayName || [address.city, address.state, address.country].filter(Boolean).join(", "))}<br>
          <span style="font-size:11px;color:var(--muted)">Street, City, State, PIN & Country populated. All fields remain editable before saving. Please enter your House / Flat / Building number above.</span>
        </div>
        <button type="button" class="feedback-close-btn" onclick="this.closest('.location-feedback-box').style.display='none'">✕</button>
      </div>
    `);
    resetDetectBtn("Re-detect Location");
    if (line1Input && !line1Input.value.trim()) {
      line1Input.focus();
    }
    toast("Location detected & address populated.");
  };

  const handleCoordsReceived = async (latitude, longitude) => {
    showDetectStatus("loading", `<span class="spinner-inline"></span> Resolving address from GPS coordinates (${latitude.toFixed(4)}, ${longitude.toFixed(4)})…`);
    try {
      const geoRes = await api("/api/geo/reverse", {
        method: "POST",
        body: JSON.stringify({ latitude, longitude })
      });
      if (geoRes && geoRes.ok && geoRes.address) {
        applyDetectedAddress(geoRes.address, geoRes.displayName);
      } else {
        showDetectStatus("error", `
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
            <div>
              <strong>Geocoding error:</strong> ${esc(geoRes?.error || "Could not resolve address details.")}<br>
              <span style="font-size:11px">You can enter your address details manually in the fields below.</span>
            </div>
            <button type="button" class="feedback-close-btn" onclick="this.closest('.location-feedback-box').style.display='none'">✕</button>
          </div>
        `);
        resetDetectBtn();
      }
    } catch (err) {
      showDetectStatus("error", `
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
          <div>
            <strong>Geocoding request failed:</strong> ${esc(err.message || "Network error while resolving address.")}<br>
            <span style="font-size:11px">Please enter your address details manually below.</span>
          </div>
          <button type="button" class="feedback-close-btn" onclick="this.closest('.location-feedback-box').style.display='none'">✕</button>
        </div>
      `);
      resetDetectBtn();
    }
  };

  const handleLocationError = (code, rawMessage = "") => {
    let userFriendlyMessage = "Could not detect location. Please enter address manually.";
    if (code === 1) {
      userFriendlyMessage = "Location permission was denied. Please allow location access in your device or browser settings, or enter address manually.";
    } else if (code === 2) {
      userFriendlyMessage = "GPS signal unavailable or location services are disabled on your device. Please turn on GPS or enter address manually.";
    } else if (code === 3) {
      userFriendlyMessage = "Location request timed out. Please check your device GPS signal or enter address manually.";
    } else if (rawMessage) {
      userFriendlyMessage = `Location detection error: ${rawMessage}. Please enter address manually.`;
    }

    showDetectStatus("error", `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
        <div>
          <strong>Location Detection Failed:</strong> ${esc(userFriendlyMessage)}
        </div>
        <button type="button" class="feedback-close-btn" onclick="this.closest('.location-feedback-box').style.display='none'">✕</button>
      </div>
    `);
    resetDetectBtn();
  };

  detectBtn.addEventListener("click", async () => {
    const hasExistingAddress = Boolean(
      streetInput?.value?.trim() ||
      cityInput?.value?.trim() ||
      stateInput?.value?.trim() ||
      pincodeInput?.value?.trim()
    );

    if (hasExistingAddress) {
      const confirmOverwrite = window.confirm("You have already entered address details. Do you want to overwrite Street, City, State, PIN and Country with your current GPS location?");
      if (!confirmOverwrite) return;
    }

    detectBtn.disabled = true;
    if (btnIcon) btnIcon.textContent = "⏳";
    if (btnLabel) btnLabel.textContent = "Detecting GPS…";
    showDetectStatus("loading", `<span class="spinner-inline"></span> Requesting device GPS coordinates…`);

    // Android App native bridge check
    if (window.GymLedgerAndroid && typeof window.GymLedgerAndroid.requestCurrentLocation === "function") {
      window.onGymLedgerLocationDetected = (lat, lon) => {
        handleCoordsReceived(Number(lat), Number(lon));
      };
      window.onGymLedgerLocationError = (code, msg) => {
        handleLocationError(Number(code), msg);
      };
      try {
        window.GymLedgerAndroid.requestCurrentLocation();
      } catch (err) {
        handleLocationError(0, err.message);
      }
      return;
    }

    // Standard browser Geolocation API
    if (!navigator.geolocation) {
      handleLocationError(0, "Geolocation is not supported by your browser or environment. Please enter address manually.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleCoordsReceived(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        handleLocationError(error.code, error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000
      }
    );
  });
}

function planOptions() {
  return [{value:"",label:"No plan selected"},...state.plans.map(p=>({value:p.id,label:`${p.name} · ${money(p.price_paise)}`}))];
}

function trainerOptions() {
  return [{value:"",label:"No personal trainer assigned"},...(state.trainers||[]).map(t=>({value:t.id,label:`${t.name}${t.specialty ? ` (${t.specialty})` : ''}`}))];
}

function optimizeMemberPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file provided"));
    const allowedMimes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedMimes.includes(file.type)) {
      return reject(new Error("Invalid file type. Please select a JPEG, PNG, or WebP photo."));
    }

    // 10 MB raw upload ceiling
    if (file.size > 10 * 1024 * 1024) {
      return reject(new Error("Image file size exceeds the 10 MB limit. Please select a smaller photo."));
    }

    const reader = new FileReader();
    reader.onload = (re) => {
      const img = new Image();
      img.onload = () => {
        try {
          if (img.width < 30 || img.height < 30) {
            return reject(new Error("Image dimensions too small. Please select a photo at least 30x30 pixels."));
          }
          if (img.width > 8000 || img.height > 8000) {
            return reject(new Error("Image dimensions too large. Please select a standard photo under 8000px."));
          }

          const MAX_DIM = 512;
          const MAX_BYTES = 150 * 1024; // Strict 150 KB maximum limit
          let w = img.width;
          let h = img.height;

          // Proportional resize preserving aspect ratio without distortion, stretching, or cropping
          if (w > MAX_DIM || h > MAX_DIM) {
            if (w >= h) {
              h = Math.round((h * MAX_DIM) / w);
              w = MAX_DIM;
            } else {
              w = Math.round((w * MAX_DIM) / h);
              h = MAX_DIM;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, w, h);

          // Test WebP support with JPEG fallback
          const isWebp = canvas.toDataURL("image/webp").startsWith("data:image/webp");
          const mime = isWebp ? "image/webp" : "image/jpeg";

          // Iterative quality step-down to achieve <= 150 KB with optimal visual quality
          let quality = 0.92;
          let dataUrl = "";
          let byteLength = 0;

          while (quality >= 0.40) {
            dataUrl = canvas.toDataURL(mime, quality);
            const head = dataUrl.indexOf(",");
            byteLength = Math.round((dataUrl.length - (head + 1)) * 3 / 4);
            if (byteLength <= MAX_BYTES) break;
            quality -= 0.08;
          }

          // Progressive proportional downscale if still over 150 KB
          if (byteLength > MAX_BYTES && (w > 256 || h > 256)) {
            let scale = 0.85;
            while (byteLength > MAX_BYTES && scale >= 0.5) {
              const sw = Math.round(w * scale);
              const sh = Math.round(h * scale);
              canvas.width = sw;
              canvas.height = sh;
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = "high";
              ctx.drawImage(img, 0, 0, sw, sh);
              dataUrl = canvas.toDataURL(mime, 0.75);
              const head = dataUrl.indexOf(",");
              byteLength = Math.round((dataUrl.length - (head + 1)) * 3 / 4);
              scale -= 0.1;
            }
          }

          if (byteLength > MAX_BYTES) {
            return reject(new Error("Image exceeds 150 KB limit after compression (" + Math.round(byteLength / 1024) + " KB)."));
          }

          const binStr = atob(dataUrl.split(",")[1]);
          const u8arr = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i++) u8arr[i] = binStr.charCodeAt(i);
          const blob = new Blob([u8arr], { type: mime });

          resolve({
            dataUrl,
            blob,
            width: canvas.width,
            height: canvas.height,
            sizeBytes: blob.size,
            sizeKb: Math.round((blob.size / 1024) * 10) / 10,
            mime
          });
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Failed to decode image. The file may be corrupt."));
      img.src = re.target.result;
    };
    reader.onerror = () => reject(new Error("File read error."));
    reader.readAsDataURL(file);
  });
}

function publicPhotoUploadAppPage(token) {
  return `
    <div style="min-height:100vh;background:var(--bg);color:var(--text);display:grid;place-items:center;padding:16px;box-sizing:border-box">
      <main style="width:min(440px,100%);background:var(--surface);border:1px solid var(--surface-2);border-radius:24px;padding:24px;box-shadow:0 20px 40px rgba(0,0,0,0.6);text-align:center;box-sizing:border-box">
        <div id="spa-photo-content-flow">
          <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:rgba(16,185,129,0.12);color:var(--accent);font-size:12px;font-weight:600;margin-bottom:12px">
            GymLedger · Front Desk Verification
          </div>
          <h1 id="spa-photo-gym-name" style="margin:0 0 6px;font-size:22px;font-weight:700">Member Photo Upload</h1>
          <p id="spa-photo-subtitle" style="margin:0 0 16px;font-size:14px;color:var(--text-muted);line-height:1.4">
            Take your membership photo for fast front-desk identification
          </p>

          <div style="background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.2);border-radius:12px;padding:12px 14px;font-size:12px;color:var(--text-muted);text-align:left;line-height:1.45;margin-bottom:18px">
            🔒 <strong>Privacy &amp; Consent Notice:</strong><br>
            This photo is provided directly to the gym solely for front-desk membership verification and digital ID. It will not be shared publicly or used for advertising.
          </div>

          <div id="spa-photo-viewport" style="position:relative;width:100%;aspect-ratio:1/1;max-width:280px;margin:0 auto 16px;border-radius:20px;background:var(--input-bg);border:2px dashed var(--border);overflow:hidden;display:grid;place-items:center">
            <div id="spa-photo-placeholder" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:20px;color:var(--text-dim);text-align:center">
              <span style="font-size:44px">📸</span>
              <span style="font-size:13px;line-height:1.4">Tap <strong>Take Photo</strong> to open camera, or <strong>Upload from Gallery</strong>.</span>
            </div>
            <img id="spa-photo-preview" style="width:100%;height:100%;object-fit:cover;display:none" alt="Selfie Preview">
          </div>

          <div id="spa-photo-opt-badge" style="display:none;background:var(--surface-2);border:1px solid var(--accent);color:var(--accent);padding:4px 10px;border-radius:8px;font-size:11px;font-family:'DM Mono',monospace;margin-bottom:14px"></div>

          <!-- Hidden Native Camera and Gallery Inputs -->
          <input type="file" id="spa-camera-input" accept="image/*" capture="user" style="display:none">
          <input type="file" id="spa-gallery-input" accept="image/*" style="display:none">

          <div id="spa-controls-initial" style="display:grid;gap:10px">
            <button type="button" class="btn btn-primary" id="spa-btn-take-photo" style="width:100%;padding:14px;font-size:15px;font-weight:600">
              📸 Take Photo
            </button>
            <button type="button" class="btn btn-secondary" id="spa-btn-upload-gallery" style="width:100%;padding:12px;font-size:14px;background:var(--surface-2);color:var(--text);border:1px solid var(--border)">
              📁 Upload from Gallery
            </button>
          </div>

          <div id="spa-controls-preview" style="display:none;margin-top:10px">
            <button type="button" class="btn btn-primary" id="spa-btn-submit" style="width:100%;padding:14px;font-size:15px;font-weight:600;margin-bottom:10px">
              ✓ Submit Photo to Gym
            </button>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <button type="button" class="btn btn-outline" id="spa-btn-retake" style="padding:10px;font-size:13px;border:1px solid var(--border);background:transparent;color:var(--text-muted)">
                📸 Retake
              </button>
              <button type="button" class="btn btn-outline" id="spa-btn-change" style="padding:10px;font-size:13px;border:1px solid var(--border);background:transparent;color:var(--text-muted)">
                📁 Change Photo
              </button>
            </div>
          </div>

          <div id="spa-photo-status" style="margin-top:14px;font-size:13px;line-height:1.4;display:none"></div>
        </div>

        <!-- Success Screen -->
        <div id="spa-photo-success" style="display:none;padding:12px 0">
          <div style="font-size:52px;margin-bottom:12px">✅</div>
          <h2 style="color:var(--accent);margin:0 0 8px;font-size:22px">Selfie Uploaded!</h2>
          <p style="color:var(--text-muted);font-size:14px;line-height:1.4;margin:0 0 16px">
            Your profile selfie has been securely verified and submitted to the gym.
          </p>
          <img id="spa-success-avatar" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:3px solid var(--accent);box-shadow:0 0 20px rgba(16,185,129,0.3);margin:0 auto 14px;display:block" alt="Uploaded Photo">
          <p style="color:var(--text-dim);font-size:13px;margin:0">
            The front desk registration screen has been updated automatically. You may now close this page.
          </p>
        </div>
      </main>
    </div>
  `;
}

async function initPublicPhotoUploadAppEvents(token) {
  const gymNameEl = $("#spa-photo-gym-name");
  const subtitleEl = $("#spa-photo-subtitle");
  const cameraInput = $("#spa-camera-input");
  const galleryInput = $("#spa-gallery-input");
  const btnTakePhoto = $("#spa-btn-take-photo");
  const btnUploadGallery = $("#spa-btn-upload-gallery");
  const btnSubmit = $("#spa-btn-submit");
  const btnRetake = $("#spa-btn-retake");
  const btnChange = $("#spa-btn-change");
  const preview = $("#spa-photo-preview");
  const placeholder = $("#spa-photo-placeholder");
  const optBadge = $("#spa-photo-opt-badge");
  const ctrlInitial = $("#spa-controls-initial");
  const ctrlPreview = $("#spa-controls-preview");
  const statusEl = $("#spa-photo-status");
  const contentFlow = $("#spa-photo-content-flow");
  const successFlow = $("#spa-photo-success");
  const successAvatar = $("#spa-success-avatar");

  let optimizedBlob = null;
  let optimizedDataUrl = null;

  function setStatus(text, color = "var(--muted)") {
    if (!statusEl) return;
    if (!text) {
      statusEl.style.display = "none";
      return;
    }
    statusEl.style.display = "block";
    statusEl.style.color = color;
    statusEl.textContent = text;
  }

  // Fetch session status to check validity and get gym name
  if (token) {
    try {
      const res = await api(`/api/member-photo-upload/${token}/status`);
      if (res.status === "completed") {
        if (contentFlow) contentFlow.style.display = "none";
        if (successFlow) {
          successFlow.style.display = "block";
          if (res.photoUrl && successAvatar) successAvatar.src = res.photoUrl;
        }
        return;
      }
      if (res.status === "expired" || res.status === "cancelled") {
        setStatus("This upload session has expired. Please ask reception for a new QR code.", "var(--danger)");
        if (ctrlInitial) ctrlInitial.style.display = "none";
        return;
      }
    } catch (err) {
      setStatus("Invalid or expired upload link.", "var(--danger)");
      if (ctrlInitial) ctrlInitial.style.display = "none";
      return;
    }
  }

  if (btnTakePhoto) btnTakePhoto.addEventListener("click", () => { if (cameraInput) { cameraInput.value = ""; cameraInput.click(); } });
  if (btnUploadGallery) btnUploadGallery.addEventListener("click", () => { if (galleryInput) { galleryInput.value = ""; galleryInput.click(); } });
  if (btnRetake) btnRetake.addEventListener("click", () => { if (cameraInput) { cameraInput.value = ""; cameraInput.click(); } });
  if (btnChange) btnChange.addEventListener("click", () => { if (galleryInput) { galleryInput.value = ""; galleryInput.click(); } });

  const onFile = async (file) => {
    if (!file) return;
    setStatus("Optimizing photo (<= 150 KB)…", "var(--muted)");
    try {
      const result = await optimizeMemberPhoto(file);
      optimizedBlob = result.blob;
      optimizedDataUrl = result.dataUrl;

      if (preview) {
        preview.src = optimizedDataUrl;
        preview.style.display = "block";
      }
      if (placeholder) placeholder.style.display = "none";
      if (optBadge) {
        optBadge.textContent = `✓ ${result.sizeKb} KB · ${result.width}×${result.height} · Optimized`;
        optBadge.style.display = "inline-block";
      }
      if (ctrlInitial) ctrlInitial.style.display = "none";
      if (ctrlPreview) ctrlPreview.style.display = "block";
      setStatus("Photo ready! Tap Submit Photo to complete registration.", "var(--green)");
    } catch (err) {
      setStatus("Image error: " + (err.message || err), "var(--danger)");
    }
  };

  if (cameraInput) cameraInput.addEventListener("change", (e) => onFile(e.target.files?.[0]));
  if (galleryInput) galleryInput.addEventListener("change", (e) => onFile(e.target.files?.[0]));

  if (btnSubmit) {
    btnSubmit.addEventListener("click", async () => {
      if (!optimizedBlob && !optimizedDataUrl) {
        setStatus("Please take or select a photo first.", "var(--danger)");
        return;
      }

      btnSubmit.disabled = true;
      if (btnRetake) btnRetake.disabled = true;
      if (btnChange) btnChange.disabled = true;
      setStatus("Uploading photo to gym server…", "var(--muted)");

      try {
        let uploadBody = optimizedBlob;
        let contentType = "image/jpeg";
        if (!uploadBody && optimizedDataUrl) {
          const binStr = atob(optimizedDataUrl.split(",")[1]);
          const u8arr = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i++) u8arr[i] = binStr.charCodeAt(i);
          contentType = optimizedDataUrl.startsWith("data:image/webp") ? "image/webp" : "image/jpeg";
          uploadBody = new Blob([u8arr], { type: contentType });
        }

        if (uploadBody.size > 150 * 1024) {
          throw new Error("Photo exceeds 150 KB limit. Please choose another photo.");
        }

        const res = await fetch(`/api/member-photo-upload/${token}/photo`, {
          method: "POST",
          headers: { "Content-Type": contentType },
          body: uploadBody
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Failed to upload photo (" + res.status + ")");

        const compRes = await fetch(`/api/member-photo-upload/${token}/complete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" }
        });
        const compData = await compRes.json().catch(() => ({}));
        if (!compRes.ok) throw new Error(compData.error || "Failed to confirm upload session.");

        if (successAvatar) successAvatar.src = optimizedDataUrl;
        if (contentFlow) contentFlow.style.display = "none";
        if (successFlow) successFlow.style.display = "block";
      } catch (err) {
        btnSubmit.disabled = false;
        if (btnRetake) btnRetake.disabled = false;
        if (btnChange) btnChange.disabled = false;
        setStatus("Upload error: " + (err.message || err), "var(--danger)");
      }
    });
  }
}

function initPhotoCapture(modal, member = null) {
  const root = modal.root;
  const widget = root.querySelector("#member-photo-widget");
  if (!widget) return;

  const photoInput = root.querySelector("#member-photo-input");
  const previewBox = root.querySelector("#member-photo-preview-box");
  const openCamBtn = root.querySelector("#btn-open-camera");
  const qrBtn = root.querySelector("#btn-capture-qr");
  const fileInput = root.querySelector("#member-file-upload-input");
  const removeBtn = root.querySelector("#btn-remove-photo");
  const statusNotice = root.querySelector("#member-photo-status-notice");
  const streamContainer = root.querySelector("#camera-stream-container");
  const video = root.querySelector("#camera-stream-video");
  const snapBtn = root.querySelector("#btn-snap-photo");
  const cancelBtn = root.querySelector("#btn-cancel-camera");

  let mediaStream = null;
  let qrPollInterval = null;
  let activeSessionToken = null;

  function setStatus(msg, type = "info") {
    if (!statusNotice) return;
    if (!msg) {
      statusNotice.style.display = "none";
      statusNotice.innerHTML = "";
      return;
    }
    statusNotice.style.display = "block";
    const colors = {
      info: "color:var(--muted)",
      success: "color:var(--green)",
      error: "color:var(--danger)"
    };
    statusNotice.setAttribute("style", `margin-top:10px;font-size:12px;${colors[type] || colors.info}`);
    statusNotice.innerHTML = msg;
  }

  function stopCamera() {
    if (mediaStream) {
      mediaStream.getTracks().forEach(t => t.stop());
      mediaStream = null;
    }
    if (streamContainer) streamContainer.style.display = "none";
    if (video) video.srcObject = null;
  }

  function stopQrPolling() {
    if (qrPollInterval) {
      clearInterval(qrPollInterval);
      qrPollInterval = null;
    }
    if (activeSessionToken) {
      // Best-effort cancel session on the backend
      api(`/api/member-photo-upload/${activeSessionToken}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" })
      }).catch(() => {});
      activeSessionToken = null;
    }
  }

  function setPhoto(dataUrl) {
    if (photoInput) photoInput.value = dataUrl || "";
    if (previewBox) {
      if (dataUrl) {
        previewBox.innerHTML = `<img src="${esc(dataUrl)}" class="member-photo-avatar-img" id="member-photo-preview-img" alt="Member Avatar">`;
      } else {
        previewBox.innerHTML = `<span class="member-photo-avatar-placeholder" id="member-photo-placeholder">👤</span>`;
      }
    }
    if (removeBtn) removeBtn.style.display = dataUrl ? "inline-block" : "none";
  }

  // --- Option A: Upload from Gallery ---
  if (fileInput) {
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setStatus("Optimizing gallery photo to 512×512 (<= 150 KB)…", "info");
      try {
        const result = await optimizeMemberPhoto(file);
        setPhoto(result.dataUrl);
        setStatus(`✓ Photo optimized (${result.sizeKb} KB · ${result.width}×${result.height}). Click Save to commit.`, "success");
      } catch (err) {
        alert(err.message || "Failed to process photo.");
        fileInput.value = "";
        setStatus("Photo optimization failed: " + (err.message || err), "error");
      }
    });
  }

  // --- Option B: Capture via QR ---
  if (qrBtn) {
    qrBtn.addEventListener("click", async () => {
      stopCamera();
      qrBtn.disabled = true;
      setStatus("Generating secure mobile photo session…", "info");

      try {
        const memberParam = member && member.id ? member.id : "new";
        const sessionRes = await api(`/api/members/${memberParam}/photo-session`, {
          method: "POST"
        });

        if (!sessionRes || !sessionRes.token) {
          throw new Error("Failed to generate upload session.");
        }

        activeSessionToken = sessionRes.token;
        const uploadUrl = sessionRes.uploadUrl || `${window.location.origin}/p/${activeSessionToken}`;
        const expiresAt = sessionRes.expiresAt || (Math.floor(Date.now() / 1000) + 600);

        // Open QR Modal
        const qrModalBack = document.createElement("div");
        qrModalBack.className = "modal-backdrop";
        qrModalBack.innerHTML = `
          <div class="modal modal-md">
            <div class="modal-header">
              <h3>📱 Member Selfie Capture via QR</h3>
              <button class="modal-close" id="btn-close-qr-modal" type="button">✕</button>
            </div>
            <div class="modal-body qr-photo-modal-card">
              <p class="muted" style="margin-bottom:12px;font-size:14px">
                Ask the member to scan this code with their phone camera and take a selfie.
              </p>
              <div class="qr-canvas-container">
                <canvas id="qr-modal-canvas" width="220" height="220"></canvas>
              </div>
              <div id="qr-modal-status-badge" class="qr-status-badge waiting">
                <span class="spinner-inline" style="width:12px;height:12px;border-width:2px"></span>
                <span>Waiting for member to take selfie…</span>
              </div>
              <div class="qr-countdown-text" id="qr-modal-countdown">Session expires in 10:00</div>
              <div style="margin-top:16px;display:flex;justify-content:center;gap:10px">
                <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-qr-modal">Cancel Session</button>
                <button type="button" class="btn btn-outline-green btn-sm" id="btn-regen-qr-modal" style="display:none">Regenerate QR</button>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(qrModalBack);

        const canvas = qrModalBack.querySelector("#qr-modal-canvas");
        renderQrCodeToCanvas(canvas, uploadUrl);

        const badge = qrModalBack.querySelector("#qr-modal-status-badge");
        const countdownEl = qrModalBack.querySelector("#qr-modal-countdown");
        const regenBtn = qrModalBack.querySelector("#btn-regen-qr-modal");

        function closeQrModal() {
          stopQrPolling();
          qrModalBack.remove();
          qrBtn.disabled = false;
        }

        qrModalBack.querySelector("#btn-close-qr-modal").addEventListener("click", closeQrModal);
        qrModalBack.querySelector("#btn-cancel-qr-modal").addEventListener("click", closeQrModal);

        regenBtn.addEventListener("click", () => {
          closeQrModal();
          qrBtn.click();
        });

        // Polling loop & countdown timer
        qrPollInterval = setInterval(async () => {
          const nowSec = Math.floor(Date.now() / 1000);
          const remainingSec = Math.max(0, expiresAt - nowSec);
          const mins = Math.floor(remainingSec / 60);
          const secs = remainingSec % 60;
          if (countdownEl) {
            countdownEl.textContent = `Session expires in ${mins}:${secs < 10 ? '0' : ''}${secs}`;
          }

          if (remainingSec <= 0) {
            clearInterval(qrPollInterval);
            qrPollInterval = null;
            if (badge) {
              badge.className = "qr-status-badge expired";
              badge.innerHTML = "<span>⚠️ QR session expired</span>";
            }
            if (regenBtn) regenBtn.style.display = "inline-block";
            setStatus("QR upload session expired. Please generate a new QR code.", "error");
            return;
          }

          try {
            const statusRes = await api(`/api/member-photo-upload/${activeSessionToken}/status`);
            if (statusRes.status === "completed") {
              clearInterval(qrPollInterval);
              qrPollInterval = null;

              if (badge) {
                badge.className = "qr-status-badge uploaded";
                badge.innerHTML = "<span>✓ Photo uploaded by member!</span>";
              }

              // Update photo preview in form automatically
              if (statusRes.photoUrl) {
                setPhoto(statusRes.photoUrl);
                setStatus("✓ Member selfie captured and verified! Click Save to finish registration.", "success");
              }

              setTimeout(() => {
                closeQrModal();
              }, 1200);
            } else if (statusRes.status === "expired" || statusRes.status === "cancelled") {
              clearInterval(qrPollInterval);
              qrPollInterval = null;
              if (badge) {
                badge.className = "qr-status-badge expired";
                badge.innerHTML = `<span>Session ${esc(statusRes.status)}</span>`;
              }
              if (regenBtn) regenBtn.style.display = "inline-block";
            }
          } catch (pollErr) {
            console.warn("QR status check failed:", pollErr);
          }
        }, 2000);

      } catch (err) {
        alert("Could not start QR photo session: " + (err.message || err));
        setStatus("Failed to generate QR session.", "error");
        qrBtn.disabled = false;
      }
    });
  }

  // Webcam fallback for front-desk reception PC
  if (openCamBtn) {
    openCamBtn.addEventListener("click", async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          alert("Webcam is not supported in this browser. Please use 'Upload from Gallery' or 'Capture via QR'.");
          return;
        }
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false
        });
        if (video) {
          video.srcObject = mediaStream;
          video.play();
        }
        if (streamContainer) streamContainer.style.display = "block";
      } catch (err) {
        alert("Camera access denied or unavailable: " + (err.message || err));
      }
    });
  }

  if (snapBtn) {
    snapBtn.addEventListener("click", () => {
      if (!video || !video.videoWidth) return;
      const canvas = document.createElement("canvas");
      const MAX_DIM = 512;
      const MAX_BYTES = 150 * 1024;
      let w = video.videoWidth;
      let h = video.videoHeight;
      if (w > MAX_DIM || h > MAX_DIM) {
        if (w >= h) { h = Math.round((h * MAX_DIM) / w); w = MAX_DIM; }
        else { w = Math.round((w * MAX_DIM) / h); h = MAX_DIM; }
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(video, 0, 0, w, h);

      const isWebp = canvas.toDataURL("image/webp").startsWith("data:image/webp");
      const mime = isWebp ? "image/webp" : "image/jpeg";
      let quality = 0.92;
      let dataUrl = "";
      let byteLength = 0;
      while (quality >= 0.40) {
        dataUrl = canvas.toDataURL(mime, quality);
        const head = dataUrl.indexOf(",");
        byteLength = Math.round((dataUrl.length - (head + 1)) * 3 / 4);
        if (byteLength <= MAX_BYTES) break;
        quality -= 0.08;
      }
      setPhoto(dataUrl);
      const sizeKb = Math.round((byteLength / 1024) * 10) / 10;
      setStatus(`✓ Photo snapped and optimized (${sizeKb} KB · ${w}×${h}). Click Save to commit.`, "success");
      stopCamera();
    });
  }

  if (cancelBtn) cancelBtn.addEventListener("click", stopCamera);

  if (removeBtn) {
    removeBtn.addEventListener("click", () => {
      setPhoto("");
      if (fileInput) fileInput.value = "";
      setStatus("Photo removed. A placeholder avatar will be used.", "info");
    });
  }

  // Cleanup camera stream and active QR session when main member modal is closed
  modal.root.querySelectorAll("[data-close-modal]").forEach(b => {
    b.addEventListener("click", () => {
      stopCamera();
      stopQrPolling();
    });
  });
}

async function memberModal(member=null) {
  const fetches = [];
  if (!state.plans?.length) {
    fetches.push(getCachedPlans().then(p => { state.plans = p || []; }).catch(() => {}));
  }
  if (!state.trainers?.length) {
    fetches.push(getCachedTrainers().then(t => { state.trainers = t || []; }).catch(() => {}));
  }
  let m = member||{};
  if (member && member.id) {
    fetches.push(api(`/api/members/${member.id}`).then(fullProfile => {
      if (fullProfile && fullProfile.id) m = { ...m, ...fullProfile };
    }).catch(e => console.warn("Could not prefetch member profile:", e)));
  }
  let nextNum = "";
  if (!member) {
    fetches.push(api("/api/members/next-number").then(nextRes => {
      if (nextRes && nextRes.ok && nextRes.nextNumber) nextNum = nextRes.nextNumber;
    }).catch(() => {}));
  }
  if (fetches.length) await Promise.all(fetches);

  const fields = [];
  if (m.legacy_id) {
    fields.push({
      name: "legacy_id",
      label: "LEGACY MEMBER ID",
      value: m.legacy_id,
      span: true,
      required: false,
      readOnly: true
    });
  }

  const assignedId = !member ? (nextNum || "0001") : (m.member_number || m.member_code || "0001");

  fields.push(
    {
      type: "photo-capture",
      name: "photo_url",
      value: m.photo_url || "",
      isNew: !member,
      assignedId: assignedId,
      customGymNumber: m.custom_gym_number || ""
    },
    {type: "section", label: "👤 Personal Details"},
    {name:"full_name",label:"FULL NAME",value:m.full_name||"",span:true,maxLength:120,placeholder:"e.g. Rahul Sharma"},
    {name:"phone",label:"PHONE NUMBER",value:m.phone||"",maxLength:30,placeholder:"10-digit mobile number"},
    {name:"email",label:"EMAIL (OPTIONAL)",type:"email",value:m.email||"",required:false,maxLength:254,placeholder:"member@example.com"},
    
    {type: "section", label: "🏋️ Membership Details", help: "Set membership start date, end date, and status."},
    {name:"start_date",label:"START DATE",type:"date",value:m.start_date||today()},
    {name:"end_date",label:"END DATE",type:"date",value:m.end_date||addCalendarMonths(today(), 1)},
    {name:"status",label:"STATUS",type:"select",options:[{value:"active",label:"🟢 Active"},{value:"paused",label:"🟠 Paused"},{value:"expired",label:"🔴 Expired"}],value:m.status||"active"},
    {name:"trainer_id",label:"PERSONAL TRAINER (OPTIONAL)",type:"select",options:trainerOptions(),value:m.trainer_id||""}
  );

  if (!member) {
    fields.push(
      {type:"section",label:"💳 Fee Collection",help:"Manually enter how much fee was collected from the member (in ₹)."},
      {name:"fee_amount_rupees",label:"FEES COLLECTED (₹)",type:"number",min:0,step:1,value:"",placeholder:"e.g. 1500 (or leave blank if unpaid)",required:false},
      {
        name:"fee_payment_method",
        label:"PAYMENT METHOD",
        type:"select",
        options:[
          {value:"upi",label:"UPI"},
          {value:"cash",label:"Cash"},
          {value:"card",label:"Card"},
          {value:"bank_transfer",label:"Bank transfer"},
          {value:"other",label:"Other"}
        ],
        value:"upi"
      }
    );
  }

  fields.push(
    // Residential Address (Optional)
    {type:"section",label:"📍 Residential Address (Optional)",help:"Personal residence details. Optional for walk-in member registration."},
    {type:"location-detector"},
    {name:"address_line1",label:"HOUSE / FLAT / BUILDING",value:m.address_line1||"",required:false,maxLength:200,placeholder:"Flat 402, Sunshine Heights"},
    {name:"address_line2",label:"ADDRESS LINE 2 (OPTIONAL)",value:m.address_line2||"",required:false,maxLength:200,placeholder:"Block B, Near Community Center"},
    {name:"street_locality",label:"STREET / LOCALITY",value:m.street_locality||"",required:false,maxLength:150,placeholder:"Main Ring Road / Sector 14"},
    {name:"city",label:"CITY / TOWN",value:m.city||"",required:false,maxLength:100,placeholder:"e.g. Chandigarh, Mumbai"},
    {name:"state",label:"STATE",value:m.state||"",required:false,maxLength:100,placeholder:"e.g. Punjab, Maharashtra"},
    {name:"pincode",label:"PIN CODE",value:m.pincode||"",required:false,maxLength:20,placeholder:"e.g. 160017"},
    {name:"country",label:"COUNTRY",value:m.country||"India",required:false,maxLength:100,placeholder:"e.g. India"},

    {type:"section",label:"📝 Additional Notes & Privacy"},
    {name:"notes",label:"NOTES (OPTIONAL)",type:"textarea",value:m.notes||"",required:false,span:true,placeholder:"Health conditions, personal fitness goals, referral notes..."},
    {name:"share_history",label:"Member explicitly agrees to share their membership history with other participating GymLedger gyms",type:"checkbox",value:Number(m.share_history)===1,help:"Leave unchecked unless the member has given clear permission. Only a limited history summary is shared; phone, email, notes, address, and individual payment details stay private."}
  );

  const modal = openModal(
    member ? "⚡ Edit Member Profile" : "⚡ New Member Enrollment",
    fields,
    member ? "Save changes ↗" : "Enroll Member ↗",
    {},
    "modal-lg"
  );
  initLocationDetection(modal);
  initPhotoCapture(modal, m);

  const startDateInput = modal.form.querySelector('input[name="start_date"]');
  const endDateInput = modal.form.querySelector('input[name="end_date"]');
  startDateInput?.addEventListener("change", () => {
    if (startDateInput.value && endDateInput) {
      endDateInput.value = addCalendarMonths(startDateInput.value, 1);
    }
  });

  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const submitBtn = modal.form.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(modal.form));
    delete b.member_code;
    delete b.member_number;
    delete b.legacy_id;
    if (b.custom_gym_number && !b.custom_gym_number.trim()) {
      delete b.custom_gym_number;
    }

    if (!member) {
      const feeAmt = Number(b.fee_amount_rupees || 0);
      if (feeAmt > 0) {
        b.fee_status = "paid";
        b.amount_paise = Math.round(feeAmt * 100);
        b.paid_on = today();
        b.due_on = b.start_date || today();
        b.payment_method = b.fee_payment_method || "upi";
        b.payment_note = "Initial membership fee";
        b.idempotency_key = crypto.randomUUID();
      } else {
        b.fee_status = "none";
      }
      delete b.fee_amount_rupees;
      delete b.fee_due_on;
      delete b.fee_paid_on;
      delete b.fee_payment_method;
      delete b.fee_note;
    }

    try {
      await withSaveToggle(submitBtn, async () => {
        await api(member?`/api/members/${member.id}`:"/api/members",{method:member?"PUT":"POST",body:JSON.stringify(b)});
      }, { savedLabel: member ? "Changes Saved" : "Member Saved" });
      modal.root.remove();
      state.page = "members";
      await refreshPage();
      if (!member) {
        const passMsg = res?.passNote ? ` (${res.passNote})` : "";
        toast(`Member added successfully.${passMsg}`);
      } else {
        toast("Member and address updated.");
      }
    } catch(err) {
      const errBox = $("#modal-error",modal.root);
      if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      else toast(err.message, true);
    }
  });
}

async function memberProfileModal(memberId) {
  try {
    const m = await api(`/api/members/${memberId}`);
    if (!m || !m.id) throw new Error("Member not found.");

    const isExpired = m.end_date < today() || m.status === "expired";
    const isExpiringSoon = !isExpired && m.end_date <= new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const statusClass = isExpired ? "expired" : (m.status === "paused" ? "paused" : (isExpiringSoon ? "expiring-soon" : ""));
    const statusLabel = isExpired ? "expired" : (isExpiringSoon ? "expiring soon" : m.status);

    const fullAddressParts = [
      m.address_line1,
      m.address_line2,
      m.street_locality,
      m.city,
      m.state,
      m.pincode,
      m.country
    ].filter(Boolean);

    const hasAddress = fullAddressParts.length > 0;

    const hasDues = (m.outstandingDuesPaise || 0) > 0;
    const openInvs = m.openInvoices || [];
    const overdueInv = openInvs.find(inv => inv.is_overdue || (inv.due_on && inv.due_on < today()));
    const isOverdue = Boolean(overdueInv);
    const oldestDueOn = overdueInv?.due_on || openInvs[0]?.due_on || m.start_date || today();
    const daysOverdue = overdueInv?.days_overdue || (oldestDueOn < today() ? Math.max(1, Math.round((new Date(today() + "T00:00:00Z") - new Date(oldestDueOn + "T00:00:00Z")) / 86400000)) : 0);

    const isSuperAdmin = state.user?.role === "super_admin";

    document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
    const modalBack = document.createElement("div");
    modalBack.className = "modal-backdrop";
    modalBack.innerHTML = `
      <section class="modal modal-lg" role="dialog" aria-modal="true" aria-label="${esc(m.full_name)}">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <h3 style="margin:0">${esc(m.full_name)}</h3>
            <span class="member-id-badge"><span class="mono-code">#${esc(m.member_number || m.member_code || "—")}</span><button type="button" class="copy-btn" data-copy="${esc(m.member_number || m.member_code || "")}" title="Copy Member Number">⎘</button></span>${m.legacy_id ? `<span class="badge" title="Legacy Member ID" style="font-size:11px;opacity:0.8;margin-left:4px">${esc(m.legacy_id)}</span>` : ""}
            <span class="badge ${statusClass}">${esc(statusLabel.toUpperCase())}</span>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
        </div>

        <div class="modal-scroll-body">
          ${hasDues ? `
            <div class="alert" style="background:${isOverdue ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)'};border:1px solid ${isOverdue ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)'};color:${isOverdue ? '#fca5a5' : '#fef3c7'};padding:12px 16px;border-radius:8px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
              <div>
                <div style="display:flex;align-items:center;gap:8px">
                  ${isOverdue ? `<span class="badge badge-overdue">OVERDUE</span>` : `<span class="badge dues">DUE</span>`}
                  <strong style="color:${isOverdue ? 'var(--danger)' : '#f59e0b'};font-size:14px">Outstanding Amount: ${money(m.outstandingDuesPaise)}</strong>
                </div>
                <div style="font-size:11px;margin-top:4px;color:${isOverdue ? '#fca5a5' : '#fde68a'}">
                  Original due date: <strong>${esc(oldestDueOn)}</strong> ${isOverdue ? `· <span style="font-weight:700">${daysOverdue} days overdue</span>` : '· Outstanding membership fee'}
                </div>
              </div>
              ${isSuperAdmin ? "" : `<button class="btn btn-primary btn-sm" data-record-member-payment="${esc(m.id)}">Record Payment / Clear Due →</button>`}
            </div>
          ` : ""}

          <div class="actions" style="margin-bottom:16px;gap:8px">
            ${isSuperAdmin ? "" : (state.openVisits && state.openVisits[m.id]
              ? `<button class="btn btn-warning btn-sm" data-confirm-checkout="${esc(m.id)}" data-member-name="${esc(m.full_name)}">Check Out ↗</button>`
              : `<button class="btn btn-primary btn-sm" data-quick-checkin-member="${esc(m.id)}" data-member-name="${esc(m.full_name)}">Check In ↵</button>`
            )}
            ${isSuperAdmin ? "" : `<button class="btn btn-primary btn-sm" data-renew-member="${esc(m.id)}">Renew membership</button>`}
            ${hasDues && !isSuperAdmin ? `<button class="btn btn-outline-green btn-sm" data-record-member-payment="${esc(m.id)}">Record fee payment</button>` : ""}
            <button class="btn btn-ghost btn-sm" data-edit-member="${esc(m.id)}">Edit member & address</button>
            <button class="btn btn-ghost btn-sm" data-member-card="${esc(m.id)}">Print pass & QR</button>
            <button class="btn btn-ghost btn-sm" data-portal-member="${esc(m.id)}">Portal link</button>
            ${isSuperAdmin ? "" : `<button class="btn btn-ghost btn-sm" data-attendance-qr="${esc(m.id)}">Check-in QR</button>`}
            <button class="btn btn-ghost btn-sm" data-toggle-status="${esc(m.id)}" data-current-status="${esc(m.status)}">${m.status === "paused" ? "Activate" : "Pause"}</button>
            ${isSuperAdmin ? "" : `<button class="btn btn-danger btn-sm" data-delete="members" data-id="${esc(m.id)}" data-name="${esc(m.full_name)}">Delete member</button>`}
          </div>

          <div class="profile-grid">
          <!-- Personal Information Card -->
          <div class="profile-card">
            <h4>👤 Personal Information</h4>
            ${m.photo_url ? `
              <div style="text-align:center;margin-bottom:12px">
                <img src="${esc(m.photo_url)}" style="width:96px;height:96px;border-radius:16px;object-fit:cover;border:2px solid var(--green);box-shadow:0 8px 24px rgba(16,185,129,0.2)" alt="Member Profile Picture">
              </div>
            ` : ""}
            <div class="profile-item"><span class="label">Full Name:</span><span class="val"><strong>${esc(m.full_name)}</strong></span></div>
            <div class="profile-item"><span class="label">Gym Member Number:</span><span class="val mono-code">#${esc(m.member_number || m.member_code || "—")}</span></div>
            ${m.legacy_id ? `<div class="profile-item"><span class="label">Legacy Member ID:</span><span class="val mono-code">${esc(m.legacy_id)}</span></div>` : ""}
            <div class="profile-item"><span class="label">Mobile Phone:</span><span class="val">${esc(m.phone)}</span></div>
            <div class="profile-item"><span class="label">Email:</span><span class="val">${esc(m.email || "Not provided")}</span></div>
            <div class="profile-item"><span class="label">Joined On:</span><span class="val">${esc(m.created_at ? m.created_at.slice(0, 10) : (m.start_date || "—"))}</span></div>
            <div class="profile-item"><span class="label">History Sharing:</span><span class="val">${Number(m.share_history) === 1 ? '<span class="badge">Opted-in</span>' : '<span class="muted">Private</span>'}</span></div>
            ${m.notes ? `<div class="profile-item" style="flex-direction:column;align-items:flex-start;gap:4px"><span class="label">Staff Notes:</span><span class="val" style="text-align:left;color:var(--text-muted)">${esc(m.notes)}</span></div>` : ""}
          </div>

          <!-- Residential Address Card -->
          <div class="profile-card">
            <h4>🏠 Residential Address</h4>
            ${hasAddress ? `
              <div class="profile-address-box">
                ${m.address_line1 ? `<div><strong>${esc(m.address_line1)}</strong></div>` : ""}
                ${m.address_line2 ? `<div>${esc(m.address_line2)}</div>` : ""}
                ${m.street_locality ? `<div>${esc(m.street_locality)}</div>` : ""}
                <div>${[m.city, m.state].filter(Boolean).map(esc).join(", ")}${m.pincode ? ` - ${esc(m.pincode)}` : ""}</div>
                ${m.country ? `<div style="color:var(--muted);font-size:11px;margin-top:2px">${esc(m.country)}</div>` : ""}
              </div>
              <div style="margin-top:10px;font-size:11px;color:var(--muted)">Saved in secure tenant storage. Click "Edit member & address" to update.</div>
            ` : `
              <div class="empty" style="padding:20px 0">
                No residential address on file.
                <div style="margin-top:8px"><button class="btn btn-ghost btn-sm" data-edit-member="${esc(m.id)}">Add residential address</button></div>
              </div>
            `}
          </div>

          <!-- Membership & Billing Details Card -->
          <div class="profile-card">
            <h4>💳 Membership & Billing</h4>
            <div class="profile-item"><span class="label">Current Plan:</span><span class="val"><strong>${esc(m.plan_name || "Custom plan")}</strong></span></div>
            <div class="profile-item"><span class="label">Start Date:</span><span class="val">${esc(m.start_date || "—")}</span></div>
            <div class="profile-item"><span class="label">Expiry Date:</span><span class="val"><strong>${esc(m.end_date || "—")}</strong></span></div>
            <div class="profile-item"><span class="label">Status:</span><span class="val"><span class="badge ${statusClass}">${esc(statusLabel)}</span></span></div>
            <div class="profile-item"><span class="label">Billing Status:</span><span class="val">${isOverdue ? `<span class="badge badge-overdue">OVERDUE: ${money(m.outstandingDuesPaise)}</span>` : (hasDues ? `<span class="badge dues">Dues: ${money(m.outstandingDuesPaise)}</span>` : '<span class="badge paid">All Dues Clear</span>')}</span></div>
          </div>

          <!-- Trial Customer Origin Card (if applicable) -->
          ${m.trial ? `
            <div class="profile-card">
              <h4>⏱ Trial Customer Origin</h4>
              <div class="profile-item"><span class="label">Trial Code:</span><span class="val mono-code">${esc(m.trial.trial_code || m.trial.id)}</span></div>
              <div class="profile-item"><span class="label">Trial Type:</span><span class="val">${esc(m.trial.trial_type === "multi_day" ? "Multi-Day Trial" : "Single Session")}</span></div>
              <div class="profile-item"><span class="label">Trial Registered:</span><span class="val">${esc(m.trial.created_at ? m.trial.created_at.slice(0, 10) : "—")}</span></div>
              <div class="profile-item"><span class="label">Converted On:</span><span class="val">${esc(m.trial.converted_at ? m.trial.converted_at.slice(0, 10) : "—")}</span></div>
            </div>
          ` : ""}
        </div>

        <!-- Attendance History Section -->
        <div style="margin-top:20px">
          <div class="section-title">
            <h4 style="margin:0;font:700 14px 'Space Grotesk',sans-serif;color:var(--text)">Recent Attendance Visits (${(m.recentAttendance || []).length})</h4>
          </div>
          ${(m.recentAttendance && m.recentAttendance.length) ? `
            <div class="table-wrap" style="max-height:180px">
              <table>
                <thead><tr><th>Date</th><th>Time</th><th>Method / Source</th></tr></thead>
                <tbody>
                  ${m.recentAttendance.map(a => `
                    <tr>
                      <td>${esc(a.checkin_date || (a.checkin_time ? a.checkin_time.slice(0, 10) : "—"))}</td>
                      <td style="font-family:'DM Mono',monospace;color:var(--green)">${esc(a.checkin_time ? (a.checkin_time.includes("T") ? new Date(a.checkin_time).toLocaleTimeString() : a.checkin_time) : "—")}</td>
                      <td class="muted">${esc(a.source || "Reception desk")}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="empty" style="padding:15px 0">No recent check-in visits recorded for this member.</div>
          `}
        </div>

        <!-- Payment History Section -->
        <div style="margin-top:20px">
          <div class="section-title">
            <h4 style="margin:0;font:700 14px 'Space Grotesk',sans-serif;color:var(--text)">Recent Payments & Receipts (${(m.recentPayments || []).length})</h4>
          </div>
          ${(m.recentPayments && m.recentPayments.length) ? `
            <div class="table-wrap" style="max-height:180px">
              <table>
                <thead><tr><th>Paid On</th><th>Method</th><th>Amount</th><th>Status</th><th>Note</th><th>Receipt</th></tr></thead>
                <tbody>
                  ${m.recentPayments.map(p => `
                    <tr>
                      <td><span class="mono-code">${esc(p.paid_on)}</span></td>
                      <td><span class="badge">${esc((p.method || "").replace("_", " "))}</span></td>
                      <td><strong style="color:var(--green)">${money(p.amount_paise)}</strong></td>
                      <td>
                        ${(p.is_late || p.isLate) ? `
                          <span class="badge badge-late">PAID — LATE</span>
                          <div class="muted" style="font-size:10px;margin-top:2px">Due: ${esc(p.due_on || "—")} · <span style="color:#fbbf24;font-weight:600">${p.days_late || p.daysLate || 0}d late</span></div>
                        ` : `
                          <span class="badge paid">PAID</span>
                          ${p.due_on ? `<div class="muted" style="font-size:10px;margin-top:2px">Due: ${esc(p.due_on)}</div>` : ""}
                        `}
                      </td>
                      <td class="muted">${esc(p.note || "—")}</td>
                      <td><button class="btn btn-ghost btn-sm" data-receipt="${esc(p.id)}">Receipt / PDF</button></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="empty" style="padding:15px 0">No payments recorded yet for this member.</div>
          `}
        </div>

          <div class="actions" style="justify-content:flex-end;margin-top:24px">
            <button type="button" class="btn btn-ghost" data-close-modal>Close</button>
          </div>
        </div>
      </section>
    `;

    document.body.append(modalBack);
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");

    const origRemove = modalBack.remove.bind(modalBack);
    modalBack.remove = () => {
      origRemove();
      if (!document.querySelector(".modal-backdrop")) {
        document.body.classList.remove("modal-open");
        document.documentElement.classList.remove("modal-open");
      }
    };

    modalBack.addEventListener("click", e => {
      if (e.target === modalBack || e.target.closest("[data-close-modal]")) {
        modalBack.remove();
        return;
      }
      if (e.target.closest("[data-edit-member], [data-renew-member], [data-member-card], [data-portal-member], [data-attendance-qr], [data-receipt], [data-toggle-status], [data-record-member-payment]")) {
        modalBack.remove();
      }
    });
  } catch (err) {
    toast(err.message, true);
  }
}

function planModal(plan=null) {
  const p = plan||{};
  const modal = openModal(plan?"Edit plan":"Add membership plan",[
    {name:"name",label:"PLAN NAME",value:p.name||"",span:true,maxLength:120},
    {name:"duration_days",label:"DURATION (DAYS)",type:"number",min:1,max:3650,value:p.duration_days||30},
    {name:"price_paise",label:"PRICE (₹)",type:"number",min:0,step:0.01,value:p.price_paise!=null?(p.price_paise/100).toFixed(2):"500"}
  ],plan?"Save changes":"Save plan");
  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const submitBtn = modal.form.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(modal.form));
    b.duration_days = Number(b.duration_days);
    b.price_paise = Math.round(Number(b.price_paise)*100);
    try {
      await withSaveToggle(submitBtn, async () => {
        await api(plan?`/api/plans/${plan.id}`:"/api/plans",{method:plan?"PUT":"POST",body:JSON.stringify(b)});
      }, { savedLabel: plan ? "Plan Updated" : "Plan Saved" });
      invalidatePlansCache();
      modal.root.remove();
      state.page = "plans";
      await refreshPage();
      toast(plan?"Plan updated.":"Plan created.");
    } catch(err) {
      const errBox = $("#modal-error", modal.root);
      if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      toast(err.message, true);
    }
  });
}

async function renewalModal(memberId) {
  try {
    if (!state.plans?.length) state.plans = (await api("/api/plans").catch(() => ({ items: [] }))).items || [];
    let member = (state.members || []).find(m => m.id === memberId);
    if (!member) {
      try { member = await api(`/api/members/${memberId}`); } catch {}
    }
    if (!member) { toast("Member not found. Refresh and try again.", true); return; }
    const plan = state.plans.find(p => p.id === member.plan_id);
    if (!plan) { toast("Assign a membership plan to this member before renewing.", true); await memberModal(member); return; }
    const renewalFields = [
      {name:"amount_rupees",label:"AMOUNT COLLECTED (₹) — ENTER 0 IF UNPAID",type:"number",min:0,step:0.01,value:(plan.price_paise/100).toFixed(2),span:true},
      {name:"paid_on",label:"PAYMENT DATE",type:"date",value:today()},
      {name:"method",label:"PAYMENT METHOD",type:"select",options:[{value:"cash",label:"Cash"},{value:"upi",label:"UPI"},{value:"bank_transfer",label:"Bank transfer"},{value:"card",label:"Card"},{value:"other",label:"Other"}],value:"upi"},
      {name:"note",label:"NOTE (OPTIONAL)",type:"text",required:false,span:true,maxLength:500,value:"Membership renewal"}
    ];
    if (member.email) {
      renewalFields.push({
        name: "regenerate_pass",
        label: "Regenerate & email new QR pass upon renewal",
        type: "checkbox",
        help: "Check this only if the member requested a new pass. Unchecked by default to avoid routine renewal emails."
      });
    }
    const modal = openModal(`Renew membership · ${member.full_name}`, renewalFields, "Renew membership");
    modal.form.addEventListener("submit", async e => {
      e.preventDefault();
      const submitBtn = modal.form.querySelector('button[type="submit"]');
      const b = Object.fromEntries(new FormData(modal.form));
      b.amount_paise = Math.round(Number(b.amount_rupees)*100);
      delete b.amount_rupees;
      b.idempotency_key = crypto.randomUUID();
      try {
        let result;
        await withSaveToggle(submitBtn, async () => {
          result = await api(`/api/members/${member.id}/renew`,{method:"POST",body:JSON.stringify(b)});
        }, { savedLabel: "Renewed ✓" });
        modal.root.remove();
        state.page = "members";
        await refreshPage();
        toast(`Membership renewed until ${result.endDate}${result.paymentRecorded?" · payment recorded":" · no payment recorded"}.`);
      } catch(err) {
        const errBox = $("#modal-error", modal.root);
        if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
        toast(err.message, true);
      }
    });
  } catch (err) {
    toast(err.message, true);
  }
}

async function paymentModal(preselectedMemberId = null) {
  if (!state.members || !state.members.length) {
    state.members = (await api("/api/members?limit=200").catch(() => ({ items: [] }))).items || [];
  }
  if (!state.members.length) { toast("Add a member before recording a payment.",true); return; }

  const selectedMember = preselectedMemberId ? state.members.find(m => m.id === preselectedMemberId) : state.members[0];
  const initialAmountRupees = selectedMember && Number(selectedMember.outstanding_dues_paise || 0) > 0
    ? (Number(selectedMember.outstanding_dues_paise) / 100).toFixed(0)
    : "500";
  const initialDueOn = selectedMember?.oldest_due_on || today();

  const modal = openModal("Record fee payment",[
    {
      name:"member_id",
      label:"MEMBER",
      type:"select",
      options:state.members.map(m => {
        const duesNotice = Number(m.outstanding_dues_paise || 0) > 0 ? ` (Dues: ${money(m.outstanding_dues_paise)})` : "";
        return { value: m.id, label: `${m.full_name} · ${m.phone}${duesNotice}` };
      }),
      value: preselectedMemberId || state.members[0]?.id,
      span: true
    },
    {name:"amount_rupees",label:"AMOUNT (₹)",type:"number",min:0.01,step:0.01,value:initialAmountRupees},
    {name:"paid_on",label:"PAYMENT DATE",type:"date",value:today()},
    {name:"due_on",label:"FEE DUE DATE (FOR LATE TRACKING)",type:"date",value:initialDueOn,required:false},
    {name:"method",label:"PAYMENT METHOD",type:"select",options:[{value:"cash",label:"Cash"},{value:"upi",label:"UPI"},{value:"bank_transfer",label:"Bank transfer"},{value:"card",label:"Card"},{value:"other",label:"Other"}],value:"upi"},
    {name:"note",label:"NOTE (OPTIONAL)",type:"text",required:false,span:true,maxLength:1000,placeholder:"e.g. Monthly membership fee"}
  ],"Save payment");

  const memberSelect = modal.form.querySelector('select[name="member_id"]');
  const amountInput = modal.form.querySelector('input[name="amount_rupees"]');
  const dueOnInput = modal.form.querySelector('input[name="due_on"]');

  memberSelect?.addEventListener("change", () => {
    const curM = state.members.find(x => x.id === memberSelect.value);
    if (curM) {
      if (Number(curM.outstanding_dues_paise || 0) > 0 && amountInput) {
        amountInput.value = (Number(curM.outstanding_dues_paise) / 100).toFixed(0);
      }
      if (curM.oldest_due_on && dueOnInput) {
        dueOnInput.value = curM.oldest_due_on;
      }
    }
  });

  const submitPayment = async (payload) => {
    const submitBtn = modal.form.querySelector('button[type="submit"]');
    try {
      await withSaveToggle(submitBtn, async () => {
        await api("/api/payments",{method:"POST",body:JSON.stringify(payload)});
      }, { savedLabel: "Recorded ✓" });
      modal.root.remove();
      state.page = "payments";
      await refreshPage();
      toast("Payment recorded.");
    } catch(err) {
      if (err.duplicate) {
        $("#modal-error",modal.root).innerHTML = `
          <div class="alert" style="border-color:#f59e0b;background:var(--surface);color:#fef3c7;padding:12px;border-radius:8px">
            <p style="margin:0 0 8px;font-size:13px;line-height:1.4">${esc(err.message)}</p>
            <button type="button" class="btn btn-warning" id="confirm-duplicate-btn" style="background:#f59e0b;color:var(--bg);font-weight:600;padding:6px 12px;font-size:12px;border-radius:6px;cursor:pointer;border:none">
              Confirm & Proceed Anyway
            </button>
          </div>
        `;
        const confirmBtn = $("#confirm-duplicate-btn", modal.root);
        if (confirmBtn) {
          confirmBtn.onclick = async () => {
            confirmBtn.disabled = true;
            confirmBtn.textContent = "Processing…";
            const retryPayload = { ...payload, allow_duplicate: true, idempotency_key: crypto.randomUUID() };
            await submitPayment(retryPayload);
          };
        }
      } else {
        const errBox = $("#modal-error", modal.root);
        if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
        toast(err.message, true);
      }
    }
  };

  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(modal.form));
    b.amount_paise = Math.round(Number(b.amount_rupees)*100);
    delete b.amount_rupees;
    b.idempotency_key = crypto.randomUUID();
    await submitPayment(b);
  });
}

async function receiptQrModal(paymentId) {
  const data = await api(`/api/payments/${paymentId}/receipt-link`, { method: "POST", body: "{}" });
  let chosenLang = "en";
  const modal = openModal("Payment receipt", [], "Close");

  const updateModalContent = () => {
    const sep = data.url.includes("?") ? "&" : "?";
    const receiptUrlWithLang = `${data.url}${sep}lang=${chosenLang}`;
    modal.form.innerHTML = `
      <div class="panel" style="text-align:center;padding:18px">
        <h3 style="margin-top:0">Download Payment Receipt</h3>
        <p class="muted">Download or share this official payment receipt. Keep the link private.</p>

        <div style="margin:14px auto;display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">
          <span style="font-size:11.5px;color:var(--text-muted);font-weight:600">Receipt Language:</span>
          <button type="button" class="btn btn-xs ${chosenLang === 'en' ? 'btn-primary' : 'btn-ghost'}" id="receipt-lang-opt-en" style="padding:4px 8px;font-size:11px">English</button>
          <button type="button" class="btn btn-xs ${chosenLang === 'hi' ? 'btn-primary' : 'btn-ghost'}" id="receipt-lang-opt-hi" style="padding:4px 8px;font-size:11px">हिन्दी</button>
          <button type="button" class="btn btn-xs ${chosenLang === 'both' ? 'btn-primary' : 'btn-ghost'}" id="receipt-lang-opt-both" style="padding:4px 8px;font-size:11px">English & हिन्दी</button>
        </div>

        <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:16px;margin:16px auto;max-width:320px;text-align:center">
          <div style="color:var(--accent);font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Receipt Ready</div>
          <div style="font-size:17px;font-weight:700;margin:6px 0 2px">Official Fee Receipt</div>
          <div class="muted" style="font-size:12px">Link generated securely (${esc(chosenLang.toUpperCase())})</div>
        </div>
        <p class="muted" style="font-size:11px;overflow-wrap:anywhere">${esc(receiptUrlWithLang)}</p>
        <div class="actions" style="justify-content:center;flex-wrap:wrap">
          <a class="btn btn-primary" href="${esc(receiptUrlWithLang)}" target="_blank" rel="noopener noreferrer">Download PDF</a>
          <button type="button" class="btn btn-ghost" id="copy-receipt-link">Copy receipt link</button>
        </div>
        <p class="muted" style="font-size:11px;margin-bottom:0">Generating a new link revokes the previous link for this receipt.</p>
      </div>
    `;

    $("#receipt-lang-opt-en", modal.root)?.addEventListener("click", () => { chosenLang = "en"; updateModalContent(); });
    $("#receipt-lang-opt-hi", modal.root)?.addEventListener("click", () => { chosenLang = "hi"; updateModalContent(); });
    $("#receipt-lang-opt-both", modal.root)?.addEventListener("click", () => { chosenLang = "both"; updateModalContent(); });
    $("#copy-receipt-link", modal.root)?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(receiptUrlWithLang);
        toast("Receipt link copied.");
      } catch {
        toast("Copy failed. Select and copy the link above.", true);
      }
    });
  };

  updateModalContent();
  modal.form.addEventListener("submit", e => { e.preventDefault(); modal.root.remove(); });
}

async function attendanceModal() {
  state.members = (await api("/api/members?limit=200")).items || [];
  if (!state.members.length) { toast("Add a member before checking attendance.",true); return; }
  const modal = openModal("Check in member",[
    {name:"member_id",label:"MEMBER",type:"select",options:state.members.map(m=>({value:m.id,label:`${m.full_name} · ${m.phone}`})),span:true},
    {name:"attended_on",label:"ATTENDANCE DATE",type:"date",value:today(),span:true}
  ],"Record attendance");
  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const submitBtn = modal.form.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(modal.form));
    try {
      await withSaveToggle(submitBtn, async () => {
        await api("/api/attendance",{method:"POST",body:JSON.stringify(b)});
      }, { savedLabel: "Recorded ✓" });
      modal.root.remove();
      state.page = "dashboard";
      await refreshPage();
      toast("Attendance recorded.");
    } catch(err) {
      const errBox = $("#modal-error", modal.root);
      if (errBox) errBox.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      toast(err.message, true);
    }
  });
}

function forgotPasswordModal(prefilledToken = "", prefilledEmail = "") {
  const modal = openModal("Reset Password", [], "Email Reset Link ↗");

  const renderStep2 = (token, email) => {
    modal.form.innerHTML = `
      <div class="modal-scroll-body">
        <div class="alert alert-success" style="margin-top:0;margin-bottom:16px;line-height:1.5">
          <strong>Create New Password</strong><br>
          Enter your new password below. It must be at least 10 characters and cannot be a common password.
        </div>
        <div id="modal-error"></div>
        <div class="form-grid">
          <input type="hidden" name="email" value="${esc(email)}">
          <input type="hidden" name="token" value="${esc(token)}">
          ${!token ? `
            <div class="field span-2">
              <label for="reset-token-input">RESET TOKEN / CODE</label>
              <input type="text" name="manualToken" id="reset-token-input" required placeholder="Paste reset token from email" style="font-family:'DM Mono',monospace">
            </div>
          ` : ''}
          <div class="field span-2">
            <label for="reset-new-password">NEW PASSWORD</label>
            <div style="position:relative;display:flex;align-items:center">
              <input type="password" name="newPassword" id="reset-new-password" required minlength="10" placeholder="At least 10 characters" autocomplete="new-password" style="padding-right:42px;width:100%">
              <button type="button" class="btn-toggle-pw" data-target="reset-new-password" style="position:absolute;right:8px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;padding:4px" aria-label="Show password">👁</button>
            </div>
            <div id="reset-pw-strength-container" style="margin-top:8px">
              <div style="height:4px;width:100%;background:var(--line);border-radius:2px;overflow:hidden">
                <div id="reset-pw-strength-bar" style="height:100%;width:0%;background:var(--danger);transition:width 0.3s, background 0.3s"></div>
              </div>
              <div style="display:flex;justify-content:space-between;margin-top:4px">
                <small id="reset-pw-strength-label" class="muted" style="font-size:11px">Password strength</small>
                <small class="muted" style="font-size:11px">Min. 10 chars</small>
              </div>
            </div>
          </div>
          <div class="field span-2">
            <label for="reset-confirm-password">CONFIRM NEW PASSWORD</label>
            <div style="position:relative;display:flex;align-items:center">
              <input type="password" name="confirmPassword" id="reset-confirm-password" required minlength="10" placeholder="Re-enter your new password" autocomplete="new-password" style="padding-right:42px;width:100%">
              <button type="button" class="btn-toggle-pw" data-target="reset-confirm-password" style="position:absolute;right:8px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;padding:4px" aria-label="Show password">👁</button>
            </div>
          </div>
        </div>
      </div>
      <div class="actions modal-actions" style="margin-top:16px">
        <button type="button" class="btn btn-ghost" id="btn-back-step1">← Re-enter Email</button>
        <button type="submit" class="btn btn-primary" id="btn-confirm-reset">Reset Password &amp; Login</button>
      </div>
    `;

    modal.form.querySelectorAll(".btn-toggle-pw").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const inp = document.getElementById(targetId);
        if (!inp) return;
        if (inp.type === "password") {
          inp.type = "text";
          btn.textContent = "🙈";
        } else {
          inp.type = "password";
          btn.textContent = "👁";
        }
      });
    });

    const newPwInp = document.getElementById("reset-new-password");
    if (newPwInp) {
      newPwInp.addEventListener("input", () => {
        const res = evaluatePasswordStrength(newPwInp.value);
        const bar = document.getElementById("reset-pw-strength-bar");
        const label = document.getElementById("reset-pw-strength-label");
        if (bar) { bar.style.width = res.percent + "%"; bar.style.background = res.color; }
        if (label) { label.textContent = res.label; label.style.color = res.color; }
      });
    }

    $("#btn-back-step1", modal.root)?.addEventListener("click", () => {
      renderStep1();
    });

    modal.form.onsubmit = async ev => {
      ev.preventDefault();
      const step2Data = Object.fromEntries(new FormData(modal.form));
      const usedToken = token || step2Data.manualToken || "";
      const newPassword = String(step2Data.newPassword || "");
      const confirmPassword = String(step2Data.confirmPassword || "");
      const step2Error = $("#modal-error", modal.root);

      if (!usedToken) {
        if (step2Error) step2Error.innerHTML = `<div class="alert alert-danger">Please provide the reset token.</div>`;
        return;
      }
      if (newPassword.length < 10) {
        if (step2Error) step2Error.innerHTML = `<div class="alert alert-danger">New password must be at least 10 characters long.</div>`;
        return;
      }
      if (newPassword !== confirmPassword) {
        if (step2Error) step2Error.innerHTML = `<div class="alert alert-danger">Passwords do not match. Please re-type them.</div>`;
        return;
      }

      const confirmBtn = $("#btn-confirm-reset", modal.root);
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = "Updating password…";
      }

      try {
        await api("/api/auth/password-reset/confirm", {
          method: "POST",
          body: JSON.stringify({ email, token: usedToken, otp: usedToken, newPassword })
        });

        modal.form.innerHTML = `
          <div class="modal-scroll-body" style="text-align:center;padding:28px 16px">
            <div style="font-size:48px;margin-bottom:12px">✅</div>
            <h3 style="color:var(--green);margin:0 0 8px;font-size:22px">Password Reset Successful!</h3>
            <p style="color:var(--text-muted);font-size:14px;line-height:1.6;margin-bottom:20px">
              Your password has been securely updated. You can now log in to your account with your new credentials.
            </p>
          </div>
          <div class="actions modal-actions" style="justify-content:center">
            <button type="button" class="btn btn-primary" id="btn-done-reset" style="min-width:200px">Back to Login</button>
          </div>
        `;

        const loginInput = $("#loginIdentifier") || $("#admin-email");
        if (loginInput && email) loginInput.value = email;

        $("#btn-done-reset", modal.root)?.addEventListener("click", () => {
          modal.root.remove();
        });
        toast("Password reset successfully! Please log in.");
      } catch (err2) {
        if (step2Error) step2Error.innerHTML = `<div class="alert alert-danger">${esc(err2.message)}</div>`;
        if (confirmBtn) {
          confirmBtn.disabled = false;
          confirmBtn.textContent = "Reset Password & Login";
        }
      }
    };
  };

  const renderStep1 = () => {
    modal.form.innerHTML = `
      <div class="modal-scroll-body">
        <p class="muted" style="margin-top:0;margin-bottom:14px;font-size:13px;line-height:1.5">
          Enter your registered email address. We'll send a single-use password reset link expiring in 30 minutes.
        </p>
        <div id="modal-error"></div>
        <div class="field span-2">
          <label for="reset-email-input">REGISTERED EMAIL ADDRESS</label>
          <input type="email" name="email" id="reset-email-input" required placeholder="owner@example.com" value="${esc(prefilledEmail)}">
        </div>
      </div>
      <div class="actions modal-actions" style="margin-top:16px;justify-content:space-between">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-have-token">I have a reset code/token →</button>
        <button type="submit" class="btn btn-primary">Email Reset Link ↗</button>
      </div>
    `;

    $("#btn-have-token", modal.root)?.addEventListener("click", () => {
      renderStep2("", $("#reset-email-input", modal.root)?.value || prefilledEmail);
    });

    modal.form.onsubmit = async e => {
      e.preventDefault();
      const b = Object.fromEntries(new FormData(modal.form));
      const email = String(b.email || "").trim();
      const errorBox = $("#modal-error", modal.form);
      if (!email) {
        if (errorBox) errorBox.innerHTML = `<div class="alert alert-danger">Please enter your registered email address.</div>`;
        return;
      }

      const btn = $("button[type=submit]", modal.form);
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Sending reset link…";
      }

      try {
        await api("/api/auth/password-reset/request", { method: "POST", body: JSON.stringify({ email }) });
        modal.form.innerHTML = `
          <div class="modal-scroll-body">
            <div class="alert alert-success" style="margin-top:0;margin-bottom:16px;line-height:1.5">
              <strong>Check Your Inbox!</strong><br>
              If an account with <strong>${esc(email)}</strong> exists, a single-use password reset link has been emailed. It expires in 30 minutes.
            </div>
            <p class="muted" style="font-size:13px;line-height:1.5">
              Click the link in your email to choose a new password, or click below if you want to enter the reset token manually.
            </p>
          </div>
          <div class="actions modal-actions" style="margin-top:16px;justify-content:space-between">
            <button type="button" class="btn btn-ghost" id="btn-close-forgot">Close</button>
            <button type="button" class="btn btn-primary" id="btn-enter-token-step">Enter Reset Token →</button>
          </div>
        `;

        $("#btn-close-forgot", modal.root)?.addEventListener("click", () => modal.root.remove());
        $("#btn-enter-token-step", modal.root)?.addEventListener("click", () => renderStep2("", email));
      } catch (err) {
        if (errorBox) errorBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Email Reset Link ↗";
        }
      }
    };
  };

  if (prefilledToken) {
    renderStep2(prefilledToken, prefilledEmail);
  } else {
    renderStep1();
  }
}

async function mfaSetupModal() {
  try {
    const data = await api("/api/auth/mfa/setup", { method: "POST", body: "{}" });
    const modal = openModal("Set up Two-Factor Authentication (MFA)", [], "Close");
    modal.form.innerHTML = `
      <div style="display:grid;gap:14px">
        <p class="muted" style="font-size:12px;margin:0">
          Scan this QR code using Google Authenticator, 1Password, or Authy, then enter the 6-digit code below to activate.
        </p>
        <div id="mfa-qr-holder" style="display:flex;justify-content:center;background:#ffffff;padding:12px;margin:6px auto;border-radius:10px;width:max-content;max-width:100%"></div>
        <div style="background:var(--input-bg);border:1px solid var(--border);border-radius:10px;padding:10px 14px;font-size:11px">
          <span class="muted" style="display:block;margin-bottom:4px">Manual entry key:</span>
          <strong style="font-family:'DM Mono',monospace;letter-spacing:.08em;color:var(--green)">${esc(data.secret)}</strong>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 14px;font-size:11px">
          <span style="display:block;margin-bottom:6px;font-weight:700;color:var(--amber)">Emergency Backup Codes (Single Use)</span>
          <p class="muted" style="margin:0 0 8px">Store these codes securely. Each can be used once if you lose access to your device.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-family:'DM Mono',monospace;color:#fde68a">
            ${data.backupCodes.map(c => `<div>${esc(c)}</div>`).join("")}
          </div>
        </div>
        <div class="field">
          ${renderSplitOtpField({ id: "mfa-verify-code", name: "code", label: "Enter 6 digit code to verify & activate" })}
        </div>
        <div class="actions" style="justify-content:flex-end">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>
          <button type="button" class="btn btn-primary" id="mfa-enable-submit">Activate 2FA ↗</button>
        </div>
      </div>
    `;
    initSplitOtpField(modal.root, { autoFocus: true });
    const holder = $("#mfa-qr-holder", modal.root);
    try {
      const qr = new window.GymLedgerQRCode(-1, 1);
      qr.addData(data.uri);
      qr.make();
      const n = qr.getModuleCount(), scale = 4, pad = 3, canvas = document.createElement("canvas");
      canvas.width = canvas.height = (n + pad * 2) * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#000000";
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (qr.isDark(y, x)) ctx.fillRect((x + pad) * scale, (y + pad) * scale, scale, scale);
        }
      }
      holder.append(canvas);
    } catch {
      holder.textContent = "QR render failed. Use manual entry key.";
    }

    $("#mfa-enable-submit", modal.root)?.addEventListener("click", async () => {
      const code = $("#mfa-verify-code", modal.root)?.value.trim();
      if (!code) { toast("Please enter the 6-digit code.", true); return; }
      try {
        await api("/api/auth/mfa/enable", { method: "POST", body: JSON.stringify({ code }) });
        modal.root.remove();
        state.user.mfaEnabled = true;
        renderPage();
        toast("Two-factor authentication successfully enabled!");
      } catch(err) {
        $("#modal-error", modal.root).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      }
    });
  } catch(err) {
    toast(err.message, true);
  }
}

function mfaDisableModal() {
  const modal = openModal("Disable Two-Factor Authentication", [
    { name: "password", label: "YOUR CURRENT PASSWORD", type: "password", required: true, span: true },
    { name: "code", label: "6-DIGIT AUTHENTICATOR OR BACKUP CODE", required: true, span: true, placeholder: "e.g. 123456 or 8-char backup code" }
  ], "Disable 2FA");
  modal.form.addEventListener("submit", async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(modal.form));
    try {
      await api("/api/auth/mfa/disable", { method: "POST", body: JSON.stringify(b) });
      modal.root.remove();
      state.user.mfaEnabled = false;
      renderPage();
      toast("Two-factor authentication disabled.");
    } catch(err) {
      $("#modal-error", modal.root).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  });
}

async function refreshPage() {
  render();
  if (!state.user) return;
  try {
    await loadData();
    renderPage();
  } catch(err) {
    toast(err.message, true);
  }
}

// -------------------------------------------------------------
// Authentication and History/Deep-Linking Boot
// -------------------------------------------------------------
async function checkAuth() {
  const currentPath = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (currentPath === "p" || currentPath.startsWith("p/")) {
    const rawToken = currentPath.startsWith("p/") ? currentPath.slice(2).replace(/^\/+/, "") : "";
    state.page = "public-photo-upload";
    state.photoUploadToken = rawToken;
    render();
    return;
  }
  const isApp = currentPath === "app" || currentPath.startsWith("app/");
  const initialLegalPage = LEGAL_PAGES.includes(currentPath) ? currentPath : null;
  const initialAuthPage = ["login", "signup", "request-account", "request-access"].includes(currentPath) ? currentPath : null;
  const isSetupPassword = currentPath === "setup-password";
  const isGyms = currentPath === "gyms" || currentPath === "registered-gyms";
  const isPublicPricing = currentPath === "pricing" || currentPath === "pricing.html";
  const is404 = currentPath === "404";

  try {
    const data = await api("/api/auth/me");
    state.user = data.user;
    const urlParams = new URLSearchParams(window.location.search);
    const paramPage = urlParams.get("page");
    let savedActivePage = null;
    try { savedActivePage = sessionStorage.getItem("gl_active_page"); } catch {}
    const requestedPage = titles[currentPath]
      ? currentPath
      : (paramPage && titles[paramPage]
        ? paramPage
        : (savedActivePage && titles[savedActivePage] ? savedActivePage : null));

    if (is404) {
      state.page = "404";
    } else if (isSetupPassword) {
      state.page = "setup-password";
    } else if (isPublicPricing) {
      state.page = "pricing";
    } else if (isGyms) {
      state.page = "gyms";
    } else if (initialLegalPage) {
      state.page = initialLegalPage;
    } else if (requestedPage) {
      if (state.user.role === "super_admin" && OWNER_ONLY_PAGES.includes(requestedPage)) {
        state.page = "dashboard";
        window.history.replaceState(null, "", "/");
      } else if (state.user.gymStatus === "suspended" && requestedPage !== "owner-controls") {
        state.page = "owner-controls";
      } else {
        state.page = requestedPage;
      }
    } else if (currentPath && currentPath !== "index.html" && !isApp) {
      state.page = "404";
    } else {
      state.page = state.user.gymStatus==="suspended" ? "owner-controls" : "dashboard";
    }
  } catch (err) {
    if (err && err.status === 401) {
      state.user = null;
      try { sessionStorage.removeItem("gl_active_page"); } catch {}
      if (is404) {
        state.page = "404";
      } else if (isSetupPassword) {
        state.page = "setup-password";
      } else if (isPublicPricing) {
        state.page = "pricing";
      } else if (isGyms) {
        state.page = "gyms";
      } else if (initialLegalPage) {
        state.page = initialLegalPage;
      } else if (initialAuthPage === "request-account" || initialAuthPage === "request-access") {
        state.page = "request-account";
      } else if (initialAuthPage || isApp || titles[currentPath]) {
        state.page = "login";
      } else if (!currentPath || currentPath === "index.html") {
        state.page = "home";
      } else {
        state.page = "404";
      }
    } else {
      // Network error, 5xx, or temporary connection glitch: DO NOT log user out!
      console.warn("Session check encountered non-401 error:", err);
      if (isPublicPricing) {
        state.page = "pricing";
      } else if (isGyms) {
        state.page = "gyms";
      } else if (initialLegalPage) {
        state.page = initialLegalPage;
      } else if (initialAuthPage) {
        state.page = initialAuthPage === "request-account" || initialAuthPage === "request-access" ? "request-account" : "login";
      } else {
        state.page = "dashboard";
        setTimeout(() => toast("Connection notice: Reconnecting to workspace...", true), 500);
      }
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const isDemoUrl = currentPath === "demo" || urlParams.get("demo") === "true" || urlParams.get("demo") === "1";
  if (isDemoUrl && (!state.user || state.user.role !== "demo")) {
    try {
      const res = await api("/api/demo-login", { method: "POST" });
      if (res.user) {
        state.user = res.user;
        state.page = "dashboard";
        window.history.replaceState(null, "", "/");
        render();
        await refreshPage();
        toast("Welcome to GymLedger Demo Mode! You have 30 minutes to explore.");
        return;
      }
    } catch {}
  }

  render();
  try {
    const exitToast = sessionStorage.getItem("fl_exit_demo_toast");
    if (exitToast) {
      sessionStorage.removeItem("fl_exit_demo_toast");
      toast(exitToast);
    }
  } catch {}

  const resetTokenParam = urlParams.get("reset_token");
  if (resetTokenParam) {
    forgotPasswordModal(resetTokenParam, urlParams.get("email") || "");
  }

  if (state.page === "gyms") {
    loadPublicGymsData(1, "");
    return;
  }
  if (state.user && !LEGAL_PAGES.includes(state.page) && state.page !== "admin-login" && state.page !== "setup-password") {
    try {
      await loadData();
      renderPage();
      if (state.user.mustChangePassword && state.user.role === "gym_owner") {
        ownerChangePasswordModal();
      }
    } catch(err) {
      toast(err.message, true);
    }
  }
}

// -------------------------------------------------------------
// Global Event Delegations
// -------------------------------------------------------------
window.addEventListener("popstate", () => {
  const currentPath = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (currentPath === "p" || currentPath.startsWith("p/")) {
    const rawToken = currentPath.startsWith("p/") ? currentPath.slice(2).replace(/^\/+/, "") : "";
    state.page = "public-photo-upload";
    state.photoUploadToken = rawToken;
    render();
    return;
  }
  if (currentPath === "setup-password") {
    state.page = "setup-password";
    render();
  } else if (currentPath === "gyms" || currentPath === "registered-gyms") {
    state.page = "gyms";
    render();
    loadPublicGymsData(1, state.publicGymsSearch || "");
  } else if (LEGAL_PAGES.includes(currentPath)) {
    state.page = currentPath;
    render();
  } else if (["login", "signup"].includes(currentPath)) {
    state.page = currentPath;
    render();
  } else if (!state.user) {
    state.page = "home";
    render();
  } else if (state.user.role === "super_admin" && OWNER_ONLY_PAGES.includes(currentPath)) {
    state.page = "dashboard";
    window.history.replaceState(null, "", "/");
    refreshPage();
  } else if (titles[currentPath]) {
    state.page = (state.user.gymStatus === "suspended" && currentPath !== "owner-controls") ? "owner-controls" : currentPath;
    refreshPage();
  } else {
    state.page = "dashboard";
    refreshPage();
  }
});

let savedScrollY = 0;
let isBodyScrollLocked = false;

function lockBodyScroll() {
  if (isBodyScrollLocked) return;
  savedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
  document.body.style.position = "fixed";
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.width = "100%";
  document.body.style.overflow = "hidden";
  document.body.classList.add("mobile-drawer-open");
  isBodyScrollLocked = true;
}

function unlockBodyScroll() {
  if (!isBodyScrollLocked) return;
  const scrollY = savedScrollY;
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.width = "";
  document.body.style.overflow = "";
  document.body.classList.remove("mobile-drawer-open");
  isBodyScrollLocked = false;
  window.scrollTo(0, scrollY);
}

function toggleMobileNav() {
  const drawer = document.getElementById("mobile-nav-drawer");
  const backdrop = document.getElementById("mobile-nav-backdrop");
  const btn = document.querySelector(".mobile-header-menu-btn");
  if (!drawer || !backdrop) return;
  const isOpen = drawer.classList.contains("open");
  if (isOpen) {
    closeMobileNav();
  } else {
    lockBodyScroll();
    drawer.classList.add("open");
    backdrop.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }
}

function closeMobileNav() {
  const drawer = document.getElementById("mobile-nav-drawer");
  const backdrop = document.getElementById("mobile-nav-backdrop");
  const btn = document.querySelector(".mobile-header-menu-btn");
  if (drawer) {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }
  if (backdrop) {
    backdrop.classList.remove("open");
  }
  if (btn) {
    btn.setAttribute("aria-expanded", "false");
  }

  const siteMobilePanel = document.getElementById("site-mobile-panel");
  const siteHamburger = document.getElementById("site-hamburger");
  if (siteMobilePanel) {
    siteMobilePanel.classList.remove("open");
    siteMobilePanel.setAttribute("aria-hidden", "true");
  }
  if (siteHamburger) {
    siteHamburger.classList.remove("is-active");
    siteHamburger.setAttribute("aria-expanded", "false");
  }
  document.body.classList.remove("nav-open");
  unlockBodyScroll();
}

window.addEventListener("pagehide", unlockBodyScroll);
window.addEventListener("beforeunload", unlockBodyScroll);
window.addEventListener("popstate", closeMobileNav);

// -------------------------------------------------------------
// Demo Mode Helpers & Modals
// -------------------------------------------------------------
function openDemoRestrictedModal() {
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
  const back = document.createElement("div");
  back.className = "modal-backdrop demo-restricted-backdrop";
  back.innerHTML = `
    <section class="modal demo-restricted-modal" role="dialog" aria-modal="true" aria-label="Demo Mode Notice">
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:20px">🔒</span>
          <h3 style="margin:0">Action Disabled in Demo</h3>
        </div>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div style="padding:24px 20px;text-align:center">
        <p style="font-size:16px;color:var(--text);margin:0 0 8px;font-weight:700">This is a demo. Register your gym to use it.</p>
        <p class="muted" style="font-size:13px;line-height:1.5;margin:0 0 20px">
          You are viewing a live preview sandbox loaded with realistic sample data. Changes are disabled to protect data isolation and keep the demo pristine.
        </p>
        <div style="display:flex;flex-direction:column;gap:10px">
          <a href="/login" class="btn btn-primary" data-action="signup-notice" style="width:100%;text-align:center;padding:12px;font-weight:700">Register your gym ↗</a>
          <button type="button" class="btn btn-ghost" data-close-modal>Continue exploring demo</button>
        </div>
      </div>
    </section>
  `;
  document.body.append(back);
  document.body.classList.add("modal-open");
  back.querySelector("[data-close-modal]")?.focus();
}

function openDemoTourModal(step = 1) {
  if (typeof closeMobileNav === "function") {
    closeMobileNav();
  }
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
  const curStep = Math.max(1, Math.min(Number(step) || 1, 4));

  const stepsData = [
    {
      num: 1,
      badge: "FRONT DESK & CHECK-IN",
      title: "Lightning-Fast Enter-to-Check-In",
      desc: "Designed specifically for busy reception desks. Look up members by their permanent Gym Member ID (e.g. ABC-1234), 4-digit number, or phone and record visits in a fraction of a second.",
      features: [
        "Unique, permanent Gym Member IDs with quick clipboard copy",
        "Instant Enter-key check-in confirmation and duplicate visit detection",
        "Scannable member passes with private attendance QR codes"
      ]
    },
    {
      num: 2,
      badge: "FEES & EXPIRIES",
      title: "Automated Expiries & Instant Receipts",
      desc: "Never let a membership lapse unnoticed. GymLedger automatically calculates renewal dates, highlights expiring memberships, and records fees with verifiable digital receipts.",
      features: [
        "Color-coded status tracking (Active, Expiring Soon, Expired, Paused)",
        "Overdue fee and outstanding dues tracking per member",
        "Verifiable digital receipts for cash, UPI, and bank transfers"
      ]
    },
    {
      num: 3,
      badge: "DATA OWNERSHIP",
      title: "Zero Lock-In, 1-Click Backups & Exports",
      desc: "Your data belongs completely to your gym. Full multi-tenant isolation ensures zero cross-contamination. Download your complete records anytime in standardized formats.",
      features: [
        "Full database exports in human-readable JSON at any time",
        "Direct SQLite database snapshot downloads",
        "Strict tenant isolation running on Cloudflare D1 distributed SQLite"
      ]
    },
    {
      num: 4,
      badge: "PUBLIC PRESENCE",
      title: "Verified Public Gyms & Coaches Directory",
      desc: "Gain local visibility with a dedicated listing on GymLedger's public directory. Allow prospective members nearby to discover your facilities and reach out via Instagram.",
      features: [
        "SEO-optimized public gym directory at /gyms with SSR metadata",
        "Showcase certified coaching staff and trainer specialties",
        "On-demand GPS and neighborhood search for fitness enthusiasts"
      ]
    }
  ];

  const current = stepsData[curStep - 1];

  const back = document.createElement("div");
  back.className = "modal-backdrop demo-tour-backdrop";
  back.style.zIndex = "10001";
  back.innerHTML = `
    <section class="modal demo-tour-modal" style="max-width:540px" role="dialog" aria-modal="true" aria-label="GymLedger Guided Tour">
      <div class="modal-head">
        <div>
          <h3 style="margin:0">GymLedger Guided Tour</h3>
        </div>
        <button class="btn btn-ghost btn-sm" type="button" data-close-modal aria-label="Close tour">✕</button>
      </div>

      <div style="padding:16px 20px 20px">
        <!-- Step progress indicators -->
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:18px">
          ${stepsData.map(s => `
            <button type="button" class="btn btn-sm ${s.num === curStep ? 'btn-primary' : 'btn-ghost'}" data-tour-step="${s.num}" style="font-size:11px;padding:6px 0;text-align:center">
              ${s.num === curStep ? '●' : '○'} Step ${s.num}
            </button>
          `).join('')}
        </div>

        <!-- Step Content Card -->
        <div class="demo-tour-card" style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:18px;margin-bottom:18px">
          <span class="badge" style="background:rgba(5,200,3,0.15);color:var(--brand,#05c803);border:1px solid rgba(5,200,3,0.3);font-size:10px;font-weight:700;margin-bottom:8px;display:inline-block">${esc(current.badge)}</span>
          <h4 style="font:700 17px 'Space Grotesk',sans-serif;margin:0 0 8px;color:var(--text)">${esc(current.title)}</h4>
          <p class="muted" style="font-size:13px;line-height:1.5;margin:0 0 14px">${esc(current.desc)}</p>
          <ul style="margin:0;padding-left:18px;font-size:12.5px;color:var(--text);line-height:1.7">
            ${current.features.map(f => `<li>✓ ${esc(f)}</li>`).join('')}
          </ul>
        </div>

        <!-- Navigation Actions -->
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            ${curStep > 1 ? `
              <button type="button" class="btn btn-ghost btn-sm" data-tour-step="${curStep - 1}">← Previous</button>
            ` : `
              <button type="button" class="btn btn-ghost btn-sm" data-close-modal>Skip Tour</button>
            `}
          </div>
          <div style="display:flex;gap:8px">
            ${curStep < 4 ? `
              <button type="button" class="btn btn-primary btn-sm" data-tour-step="${curStep + 1}">Next: Step ${curStep + 1} →</button>
            ` : `
              <a href="/login" class="btn btn-primary btn-sm" data-action="signup-notice">Register your gym ↗</a>
            `}
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>Close</button>
          </div>
        </div>
      </div>
    </section>
  `;

  document.body.append(back);
  document.body.classList.add("modal-open");
}

async function handleDemoLogin() {
  const btn = document.querySelector("[data-action='demo-login']");
  const origText = btn ? btn.textContent : "";
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Entering Demo…";
  }
  try {
    const res = await api("/api/demo-login", { method: "POST" });
    if (res.user) {
      state.user = res.user;
      state.page = "dashboard";
      window.history.pushState(null, "", "/");
      await refreshPage();
      toast("Welcome to GymLedger Demo Mode! You have 30 minutes to explore.");
    }
  } catch (err) {
    toast(err.message || "Failed to start demo session. Please try again.", true);
    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }
}

async function handleExitDemo() {
  closeMobileNav();
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch {}
  clearSensitiveClientData();
  try {
    document.cookie = "fl_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0";
    document.cookie = "demo=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0";
  } catch {}
  try {
    sessionStorage.clear();
    localStorage.clear();
    sessionStorage.setItem("fl_exit_demo_toast", "Exited demo mode. Thank you for exploring GymLedger!");
  } catch {}
  window.location.replace("/");
}

document.addEventListener("click", async e => {
  // Copy TV Display Link
  const copyTvBtn = e.target.closest("#btn-copy-tv-link");
  if (copyTvBtn) {
    e.preventDefault();
    const urlInput = document.getElementById("tv-display-url-input");
    if (urlInput && urlInput.value) {
      try {
        await navigator.clipboard.writeText(urlInput.value);
        const originalText = copyTvBtn.textContent;
        copyTvBtn.textContent = "Copied! ✓";
        setTimeout(() => { copyTvBtn.textContent = originalText; }, 2000);
        toast("TV Display link copied to clipboard!");
      } catch {
        toast("Could not copy link automatically. Please select and copy manually.", true);
      }
    }
    return;
  }

  // Regenerate TV Display Link Secret
  const regenTvBtn = e.target.closest("#btn-regenerate-tv-key");
  if (regenTvBtn) {
    e.preventDefault();
    const confirmed = confirm("Are you sure you want to regenerate the TV Display link?\n\nAny TV currently showing the check-in screen will be disconnected immediately.");
    if (!confirmed) return;

    try {
      regenTvBtn.disabled = true;
      regenTvBtn.textContent = "Regenerating...";
      const res = await api("/api/settings/tv-checkin/regenerate-key", { method: "POST" });
      if (res?.tvDisplayUrl) {
        const urlInput = document.getElementById("tv-display-url-input");
        if (urlInput) urlInput.value = res.tvDisplayUrl;
        const openLink = document.getElementById("btn-open-tv-display");
        if (openLink) openLink.href = res.tvDisplayUrl;
        if (state.user) state.user.tvDisplaySecret = res.tvDisplaySecret;
        toast(res.message || "TV Display Link regenerated successfully!");
      }
    } catch (err) {
      toast(err.message || "Failed to regenerate TV link.", true);
    } finally {
      regenTvBtn.disabled = false;
      regenTvBtn.textContent = "🔄 " + t("tv.btn_regenerate_key", "Revoke & Regenerate Link");
    }
    return;
  }
  // Accordion Toggle for FAQ Section
  const faqTrigger = e.target.closest(".faq-accordion-trigger");
  if (faqTrigger) {
    e.preventDefault();
    toggleFaqAccordion(faqTrigger);
    return;
  }

  // Solutions Info Modal Trigger
  const solTrigger = e.target.closest("[data-solution]");
  if (solTrigger) {
    e.preventDefault();
    openSolutionModal(solTrigger.dataset.solution, solTrigger);
    return;
  }

  // Solutions Info Modal Close Button
  const solClose = e.target.closest("[data-close-solution]");
  if (solClose) {
    e.preventDefault();
    closeSolutionModal(true);
    return;
  }

  // Solutions Info Modal Backdrop Click
  if (e.target.classList.contains("solution-modal-backdrop")) {
    closeSolutionModal(true);
    return;
  }

  // Solutions Modal Bottom CTA Click
  if (e.target.closest(".solution-modal-cta")) {
    closeSolutionModal(false);
  }

  // Close any open member action menus if clicking outside
  if (!e.target.closest(".member-actions-dropdown")) {
    document.querySelectorAll(".member-actions-menu").forEach(m => m.style.display = "none");
    document.querySelectorAll(".member-actions-trigger.open").forEach(d => d.classList.remove("open"));
    document.querySelectorAll("td.col-actions").forEach(t => t.style.zIndex = "");
  }

  // Owner Login Password Visibility Toggle
  const passToggle = e.target.closest("#toggle-owner-login-pass");
  if (passToggle) {
    e.preventDefault();
    const passInput = document.getElementById("password");
    if (passInput) {
      const isPass = passInput.type === "password";
      passInput.type = isPass ? "text" : "password";
      const eyeIcon = passToggle.querySelector(".wm-eye-icon");
      const eyeOffIcon = passToggle.querySelector(".wm-eye-off-icon");
      if (eyeIcon && eyeOffIcon) {
        eyeIcon.style.display = isPass ? "none" : "block";
        eyeOffIcon.style.display = isPass ? "block" : "none";
      }
    }
    return;
  }

  const bulkPassBtn = e.target.closest("#btn-send-bulk-passes");
  if (bulkPassBtn) {
    showBulkPassModal();
    return;
  }
  const target = e.target.closest("a[href],[data-action],[data-page],[data-dashboard-card],[data-member-filter-status],[data-record-member-payment],[data-edit-member],[data-edit-plan],[data-renew-member],[data-delete],[data-delete-attendance],[data-receipt],[data-portal-member],[data-attendance-qr],[data-freeze-member],[data-revoke-portal],[data-revoke-attendance-qr],[data-copy],[data-confirm-checkin],[data-confirm-checkout],[data-quick-checkin-member],[data-member-card],[data-close-modal],[data-trial-checkin],[data-trial-convert],[data-trial-history],[data-delete-trial],[data-member-profile],[data-toggle-status],[data-demo-disabled],[data-tour-step],[data-edit-trainer],[data-delete-trainer],[data-shop-tab],[data-shop-add-id],[data-shop-dec-id],[data-cart-inc-idx],[data-cart-dec-idx],[data-cart-remove-idx],[data-shop-pay],[data-edit-shop-product],[data-toggle-quick-item],[data-reorder-product],[data-delete-shop-product],[data-select-member-id],#attendance-checkout-btn,#attendance-filter-apply,#attendance-filter-reset,#trials-filter-apply,#trials-filter-reset,#all-members-apply,#all-members-reset,#all-members-prev,#all-members-next");
  if (!target) return;

  try {
    // Close member actions menu when clicking an item inside it
    if (e.target.closest(".member-menu-item")) {
      document.querySelectorAll(".member-actions-menu").forEach(m => m.style.display = "none");
      document.querySelectorAll(".member-actions-trigger.open").forEach(d => d.classList.remove("open"));
      document.querySelectorAll("td.col-actions").forEach(t => t.style.zIndex = "");
    }

    if (target.dataset.action === "set-lang") {
      e.preventDefault();
      const lang = target.dataset.lang;
      if (lang) setLanguagePreference(lang);
      return;
    }

    if (target.dataset.action === "open-quick-member") {
      e.preventDefault();
      const memberId = target.dataset.memberId;
      if (memberId) {
        const dropdown = document.getElementById("quick-member-search-dropdown");
        if (dropdown) dropdown.style.display = "none";
        await memberProfileModal(memberId);
      }
      return;
    }

    if (target.dataset.action === "toggle-member-menu") {
      e.preventDefault();
      e.stopPropagation();
      const menuId = target.dataset.menuId;
      const menu = document.getElementById(`actions-menu-${menuId}`);
      const isVisible = menu && menu.style.display !== "none";
      const td = target.closest("td.col-actions");

      document.querySelectorAll(".member-actions-menu").forEach(m => m.style.display = "none");
      document.querySelectorAll(".member-actions-trigger.open").forEach(d => d.classList.remove("open"));
      document.querySelectorAll("td.col-actions").forEach(t => t.style.zIndex = "");

      if (menu && !isVisible) {
        menu.style.display = "flex";
        target.classList.add("open");
        if (td) td.style.zIndex = "30";

        const rect = target.getBoundingClientRect();
        const wrap = target.closest(".member-directory-table-wrap") || target.closest(".table-wrap");
        const wrapRect = wrap ? wrap.getBoundingClientRect() : null;
        const spaceBelowWrap = wrapRect ? wrapRect.bottom - rect.bottom : 999;
        const spaceBelowWin = window.innerHeight - rect.bottom;
        if (spaceBelowWrap < 185 || spaceBelowWin < 185) {
          menu.classList.add("open-upward");
        } else {
          menu.classList.remove("open-upward");
        }
      }
      return;
    }
    // Intercept demo disabled elements or mutating actions in demo mode
    const demoDisabledEl = target.closest("[data-demo-disabled='true'], .demo-disabled");
    if (demoDisabledEl || target.dataset.demoDisabled === "true") {
      e.preventDefault();
      e.stopPropagation();
      openDemoRestrictedModal();
      return;
    }

    if (target.dataset.action === "dismiss-demo-banner") {
      e.preventDefault();
      const banner = document.querySelector(".demo-sticky-banner");
      if (banner) {
        banner.style.display = "none";
      }
      return;
    }

    // Shop Tab Navigation
    if (target.dataset.shopTab) {
      e.preventDefault();
      state.shop.activeTab = target.dataset.shopTab;
      if (state.shop.activeTab === "collections" && state.user?.role !== "receptionist") {
        api("/api/shop/collections").then(res => {
          if (res && res.ok) state.shop.collections = res;
          renderPage();
        }).catch(() => {});
      }
      renderPage();
      return;
    }

    // Shop Quick Product Add
    const shopAddEl = target.closest("[data-shop-add-id]");
    if (shopAddEl) {
      e.preventDefault();
      const pId = shopAddEl.dataset.shopAddId;
      const p = (state.shop.billing?.allProducts || []).find(x => x.id === pId) ||
                (state.shop.products || []).find(x => x.id === pId);
      if (p) addShopItemToCart(p);
      return;
    }

    // Shop Quick Product Decrement
    const shopDecEl = target.closest("[data-shop-dec-id]");
    if (shopDecEl) {
      e.preventDefault();
      e.stopPropagation();
      decrementShopItem(shopDecEl.dataset.shopDecId);
      return;
    }

    // Cart Item Increment
    if (target.dataset.cartIncIdx !== undefined) {
      e.preventDefault();
      const idx = parseInt(target.dataset.cartIncIdx, 10);
      const it = state.shop.cart[idx];
      if (it) {
        if (it.stock !== null && it.stock !== undefined && it.quantity + 1 > it.stock) {
          toast(`⚠️ Only ${it.stock} units available in stock.`, true);
          return;
        }
        it.quantity++;
        renderPage();
      }
      return;
    }

    // Cart Item Decrement
    if (target.dataset.cartDecIdx !== undefined) {
      e.preventDefault();
      const idx = parseInt(target.dataset.cartDecIdx, 10);
      const it = state.shop.cart[idx];
      if (it) {
        if (it.quantity > 1) {
          it.quantity--;
        } else {
          state.shop.cart.splice(idx, 1);
        }
        renderPage();
      }
      return;
    }

    // Cart Item Remove
    if (target.dataset.cartRemoveIdx !== undefined) {
      e.preventDefault();
      const idx = parseInt(target.dataset.cartRemoveIdx, 10);
      state.shop.cart.splice(idx, 1);
      renderPage();
      return;
    }

    // Clear Cart
    if (target.dataset.action === "clear-shop-cart") {
      e.preventDefault();
      state.shop.cart = [];
      renderPage();
      return;
    }

    // Open Numpad Modal
    if (target.dataset.action === "open-shop-numpad") {
      e.preventDefault();
      openShopNumpadModal();
      return;
    }

    // Toggle Member Search in Cart
    if (target.dataset.action === "toggle-shop-member-search") {
      e.preventDefault();
      const box = document.getElementById("shop-member-search-container");
      if (box) {
        box.style.display = box.style.display === "none" ? "block" : "none";
        if (box.style.display === "block") {
          document.getElementById("shop-member-search-input")?.focus();
        }
      }
      return;
    }

    // Select Member from Search
    const selMemberEl = target.closest("[data-select-member-id]");
    if (selMemberEl) {
      e.preventDefault();
      const mId = selMemberEl.dataset.selectMemberId;
      const mem = (state.members || []).find(x => x.id === mId);
      if (mem) {
        state.shop.selectedMember = {
          id: mem.id,
          fullName: mem.full_name || mem.name,
          phone: mem.phone || ""
        };
        renderPage();
      }
      return;
    }

    // Clear Selected Member
    if (target.dataset.action === "clear-shop-member") {
      e.preventDefault();
      state.shop.selectedMember = null;
      renderPage();
      return;
    }

    // One-Tap Payment Button
    const shopPayEl = target.closest("[data-shop-pay]");
    if (shopPayEl && !shopPayEl.disabled) {
      e.preventDefault();
      executeShopSale(shopPayEl.dataset.shopPay);
      return;
    }

    // Undo Sale
    if (target.dataset.action === "undo-shop-sale") {
      e.preventDefault();
      const sId = target.dataset.saleId;
      if (sId) undoShopSale(sId);
      return;
    }

    // Add Product Modal
    if (target.dataset.action === "add-shop-product") {
      e.preventDefault();
      openShopProductModal();
      return;
    }

    // Edit Product Modal
    if (target.dataset.editShopProduct) {
      e.preventDefault();
      const p = (state.shop.products || []).find(x => x.id === target.dataset.editShopProduct);
      if (p) openShopProductModal(p);
      return;
    }

    // Toggle Quick Item
    if (target.dataset.toggleQuickItem) {
      e.preventDefault();
      toggleShopQuickItem(target.dataset.toggleQuickItem);
      return;
    }

    // Reorder Product
    if (target.dataset.reorderProduct) {
      e.preventDefault();
      reorderShopProduct(target.dataset.reorderProduct, target.dataset.dir);
      return;
    }

    // Delete Product
    if (target.dataset.deleteShopProduct) {
      e.preventDefault();
      deleteShopProduct(target.dataset.deleteShopProduct);
      return;
    }

    // View Past Receipt
    if (target.dataset.action === "view-shop-receipt") {
      e.preventDefault();
      const sId = target.dataset.saleId;
      if (sId) {
        api(`/api/shop/receipt/${sId}`).then(res => {
          if (res && res.ok) openShopReceiptModal(res.sale, res.items, res.gym);
        }).catch(err => toast(err.message, true));
      }
      return;
    }

    if (target.dataset.action === "open-page-help") {
      e.preventDefault();
      openPageHelpModal(state.page || "dashboard");
      return;
    }

    if (target.dataset.action === "dismiss-checklist") {
      e.preventDefault();
      const gymKey = state.user?.gymId || state.user?.id || "default";
      localStorage.setItem(`gymledger_checklist_dismissed_${gymKey}`, "true");
      render();
      return;
    }

    if (target.dataset.action === "reopen-checklist") {
      e.preventDefault();
      const gymKey = state.user?.gymId || state.user?.id || "default";
      localStorage.removeItem(`gymledger_checklist_dismissed_${gymKey}`);
      render();
      return;
    }

    if (target.dataset.action === "load-sample-data") {
      e.preventDefault();
      const originalText = target.textContent;
      target.disabled = true;
      target.textContent = "Loading...";
      try {
        const res = await api("/api/sample-data/load", { method: "POST" });
        invalidatePlansCache();
        invalidateTrainersCache();
        toast(res.message || "Sample members, plans, and check-in loaded!");
        await loadData();
        render();
      } catch (err) {
        toast(err.message || "Failed to load sample data.", true);
      } finally {
        target.disabled = false;
        target.textContent = originalText;
      }
      return;
    }

    if (target.dataset.action === "clear-sample-data") {
      e.preventDefault();
      if (!confirm("Are you sure you want to remove all sample members, plans, trainers, and check-ins? Real gym data will remain completely intact.")) {
        return;
      }
      const originalText = target.textContent;
      target.disabled = true;
      target.textContent = "Clearing...";
      try {
        const res = await api("/api/sample-data/clear", { method: "POST" });
        invalidatePlansCache();
        invalidateTrainersCache();
        toast(res.message || "Sample data cleared successfully.");
        await loadData();
        render();
      } catch (err) {
        toast(err.message || "Failed to clear sample data.", true);
      } finally {
        target.disabled = false;
        target.textContent = originalText;
      }
      return;
    }

    if (state.user?.role === "demo") {
      if (
        (target.dataset.action && (target.dataset.action.startsWith("add-") || target.dataset.action.startsWith("export-") || target.dataset.action === "delete-workspace")) ||
        target.dataset.editMember || target.dataset.renewMember || target.dataset.toggleStatus ||
        target.dataset.delete || target.dataset.deleteAttendance || target.dataset.deleteTrial ||
        target.dataset.recordMemberPayment || target.dataset.revokePortal || target.dataset.revokeAttendanceQr ||
        target.dataset.freezeMember || target.dataset.editTrainer || target.dataset.deleteTrainer
      ) {
        e.preventDefault();
        e.stopPropagation();
        openDemoRestrictedModal();
        return;
      }
    }

        if (target.dataset.action === "scroll-to-plans") {
      e.preventDefault();
      const el = document.getElementById("gl-plans-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (target.dataset.action === "select-sub-plan" || target.closest('[data-action="select-sub-plan"]')) {
      const btn = target.dataset.action === "select-sub-plan" ? target : target.closest('[data-action="select-sub-plan"]');
      const plan = btn?.dataset.plan;
      if (plan === "monthly" || plan === "yearly") {
        state.selectedSubPlan = plan;
        renderPage();
      }
      return;
    }

    if (target.dataset.action === "toggle-sub-features") {
      e.preventDefault();
      state.showAllSubFeatures = !state.showAllSubFeatures;
      renderPage();
      return;
    }

    if (target.dataset.action === "subscribe-plan") {
      e.preventDefault();
      const plan = target.dataset.glPlan || "monthly";
      handleSubscribe(plan, target);
      return;
    }

    if (target.dataset.action === "open-claim-coupon") {
      e.preventDefault();
      openClaimCouponModal();
      return;
    }

    if (target.dataset.action === "open-import-modal" || target.closest('[data-action="open-import-modal"]')) {
      e.preventDefault();
      openImportModal();
      return;
    }

    if (target.dataset.action === "download-import-template" || target.closest('[data-action="download-import-template"]')) {
      e.preventDefault();
      downloadImportTemplate();
      return;
    }

    if (target.dataset.action === "open-import-modal-from-add") {
      e.preventDefault();
      document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
      openImportModal();
      return;
    }

    // Demo Mode Actions
    if (target.dataset.action === "demo-login") {
      e.preventDefault();
      await handleDemoLogin();
      return;
    }
    if (target.dataset.action === "exit-demo") {
      e.preventDefault();
      await handleExitDemo();
      return;
    }
    if (target.dataset.action === "open-demo-tour") {
      e.preventDefault();
      openDemoTourModal(1);
      return;
    }
    if (target.dataset.tourStep) {
      e.preventDefault();
      openDemoTourModal(Number(target.dataset.tourStep));
      return;
    }
    if (target.dataset.action === "signup-notice") {
      document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
      document.body.classList.remove("modal-open");
      state.page = "signup";
      window.history.pushState(null, "", "/signup");
      render();
      window.scrollTo(0, 0);
      return;
    }
    // Dashboard Summary Cards Navigation (Part B Requirements 5–10)
    if (target.dataset.dashboardCard) {
      const cardType = target.dataset.dashboardCard;
      if (cardType === "total-members") {
        state.page = "members";
        state.memberFilters.status = "all";
        state.memberFilters.q = "";
        state.memberFilters.page = 1;
        state.dashboardReturn = true;
        await refreshPage();
        return;
      }
      if (cardType === "active-members") {
        state.page = "members";
        state.memberFilters.status = "active";
        state.memberFilters.q = "";
        state.memberFilters.page = 1;
        state.dashboardReturn = true;
        await refreshPage();
        return;
      }
      if (cardType === "collected-this-month") {
        if (state.user?.role === "super_admin") return;
        state.page = "monthly-collections";
        state.monthlyCurrentMonth = today().slice(0, 7);
        state.dashboardReturn = true;
        await refreshPage();
        return;
      }
      if (cardType === "expiring-soon") {
        state.page = "members";
        state.memberFilters.status = "expiring_soon";
        state.memberFilters.q = "";
        state.memberFilters.page = 1;
        state.dashboardReturn = true;
        await refreshPage();
        return;
      }
      if (cardType === "expired-members") {
        state.page = "members";
        state.memberFilters.status = "expired";
        state.memberFilters.q = "";
        state.memberFilters.page = 1;
        state.dashboardReturn = true;
        await refreshPage();
        return;
      }
      if (cardType === "today-checkins") {
        if (state.user?.role === "super_admin") return;
        state.attendanceFilters = { from: today(), to: today(), q: "" };
        const el = document.getElementById("attendance-receptionist-panel");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          const inp = document.getElementById("attendance-member-input");
          if (inp) inp.focus();
        } else {
          state.page = "dashboard";
          await refreshPage();
          const targetEl = document.getElementById("attendance-receptionist-panel");
          if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }
      if (cardType === "absent-members") {
        if (state.user?.role === "super_admin") return;
        if (state.page !== "dashboard") {
          state.page = "dashboard";
          await refreshPage();
        }
        const el = document.getElementById("absent-members-panel");
        if (el) el.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (cardType === "live-members") {
        if (state.user?.role === "super_admin") return;
        await showLiveMembersModal();
        return;
      }
    }

    if (target.dataset.action === "back-to-dashboard") {
      state.page = "dashboard";
      state.dashboardReturn = false;
      await refreshPage();
      return;
    }

    if (target.dataset.action === "open-monthly-collections") {
      if (state.user?.role === "super_admin") return;
      state.page = "monthly-collections";
      state.monthlyCurrentMonth = today().slice(0, 7);
      state.dashboardReturn = true;
      await refreshPage();
      return;
    }

    if (target.dataset.memberFilterStatus) {
      state.memberFilters.status = target.dataset.memberFilterStatus;
      state.memberFilters.page = 1;
      await loadData();
      renderPage();
      return;
    }

    if (target.dataset.recordMemberPayment) {
      await paymentModal(target.dataset.recordMemberPayment);
      return;
    }

    // Mobile navigation drawer toggle and close
    if (target.dataset.action === "toggle-mobile-nav" || target.dataset.action === "menu") {
      toggleMobileNav();
      return;
    }
    if (target.dataset.action === "close-mobile-nav") {
      closeMobileNav();
      return;
    }

    // Member ID copy
    if (target.dataset.copy) {
      try {
        await navigator.clipboard.writeText(target.dataset.copy);
        toast(`ID ${target.dataset.copy} copied.`);
      } catch {
        toast(target.dataset.copy);
      }
      return;
    }


    // Quick Check-out Confirm
    if (target.dataset.confirmCheckout) {
      await confirmMemberCheckout(target.dataset.confirmCheckout, target.dataset.attendanceId, target.dataset.memberName, target);
      return;
    }

    // Quick Check-in (Single-click manual check-in)
    if (target.dataset.quickCheckinMember) {
      await quickCheckinMemberById(target.dataset.quickCheckinMember, target.dataset.memberName, target);
      return;
    }

    // View Live Members Action
    if (target.dataset.action === "view-live-members") {
      if (state.user?.role === "super_admin") return;
      await showLiveMembersModal();
      return;
    }

    // Attendance Tab: Checkout Button
    if (target.id === "attendance-checkout-btn") {
      const form = $("#attendance-checkin-form");
      const input = $("#attendance-member-input", form);
      const raw = (input?.value || "").trim();
      if (!raw) {
        toast("Enter a Gym Member Number, Trial ID, or phone to check out.", true);
        input?.focus();
        return;
      }
      await confirmMemberCheckout(null, null, raw, target, raw);
      return;
    }

    // Member Pass & QR Modal
    if (target.dataset.memberCard) {
      await memberCardModal(target.dataset.memberCard);
      return;
    }

    // Close Modal
    if (target.hasAttribute("data-close-modal")) {
      const m = target.closest(".modal-backdrop") || target.closest(".modal");
      if (m) m.remove();
      return;
    }


    // Attendance Tab: Filter Apply
    if (target.id === "attendance-filter-apply") {
      state.attendanceFilters.q = ($("#attendance-filter-q")?.value || "").trim();
      state.attendanceFilters.from = $("#attendance-filter-from")?.value || "";
      state.attendanceFilters.to = $("#attendance-filter-to")?.value || "";
      await loadData();
      renderPage();
      return;
    }

    // Attendance Tab: Filter Reset
    if (target.id === "attendance-filter-reset") {
      state.attendanceFilters = { from: "", to: "", q: "" };
      await loadData();
      renderPage();
      return;
    }

    // Trial Customers Tab: Filter Apply
    if (target.id === "trials-filter-apply") {
      state.trialFilters.q = ($("#trials-filter-q")?.value || "").trim();
      state.trialFilters.status = $("#trials-filter-status")?.value || "all";
      state.trialFilters.from = $("#trials-filter-from")?.value || "";
      state.trialFilters.to = $("#trials-filter-to")?.value || "";
      await loadData();
      renderPage();
      return;
    }

    // Trial Customers Tab: Filter Reset
    if (target.id === "trials-filter-reset") {
      state.trialFilters = { from: "", to: "", q: "", status: "all" };
      await loadData();
      renderPage();
      return;
    }

    // All Members Directory Tab: Filter Apply
    if (target.id === "all-members-apply") {
      state.memberFilters.q = ($("#all-members-search")?.value || "").trim();
      state.memberFilters.status = $("#all-members-status")?.value || "all";
      state.memberFilters.sortBy = $("#all-members-sort")?.value || "created_at";
      state.memberFilters.limit = Number($("#all-members-limit")?.value || 15);
      state.memberFilters.page = 1;
      await loadData();
      renderPage();
      return;
    }

    // All Members Directory Tab: Filter Reset
    if (target.id === "all-members-reset") {
      state.memberFilters = { q: "", status: "all", sortBy: "created_at", sortOrder: "desc", page: 1, limit: 15 };
      await loadData();
      renderPage();
      return;
    }

    // All Members Directory Tab: Pagination Prev
    if (target.id === "all-members-prev") {
      if (state.memberFilters.page > 1) {
        state.memberFilters.page--;
        await loadData();
        renderPage();
      }
      return;
    }

    // All Members Directory Tab: Pagination Next
    if (target.id === "all-members-next") {
      const dir = state.memberDirectory;
      const totalPages = dir?.totalPages || 1;
      if (state.memberFilters.page < totalPages) {
        state.memberFilters.page++;
        await loadData();
        renderPage();
      }
      return;
    }


    // Trial Customers: Direct Check-In button
    if (target.dataset.trialCheckin) {
      const trialId = target.dataset.trialCheckin;
      const trialCode = target.dataset.trialCode || trialId;
      const custName = target.dataset.customerName || "Trial visitor";
      const origHtml = target.innerHTML;
      target.disabled = true;
      target.innerHTML = `<span class="spinner-sm"></span> Checking in…`;
      try {
        const res = await api(`/api/trials/${trialId}/check-in`, { method: "POST", body: "{}" });
        toast(`Check-in recorded for trial customer ${custName} (${trialCode})! Visits today: #${res.checkInsToday || 1}`);
        await loadData();
        renderPage();
      } catch (err) {
        target.disabled = false;
        target.innerHTML = origHtml;
        toast(err.message, true);
      }
      return;
    }

    // Trial Customers: Convert to Member modal
    if (target.dataset.trialConvert) {
      await convertTrialModal(target.dataset.trialConvert);
      return;
    }

    // Trial Customers: View Profile & History modal
    if (target.dataset.trialHistory) {
      await trialHistoryModal(target.dataset.trialHistory);
      return;
    }

    // Trial Customers: Delete record
    if (target.dataset.deleteTrial) {
      const custName = target.dataset.customerName || "trial customer";
      if (!confirm(`Delete trial customer record for ${custName}? This will also remove any trial attendance history.`)) return;
      target.disabled = true;
      const origHtml = target.innerHTML;
      target.innerHTML = `<span class="spinner-sm"></span> Deleting…`;
      try {
        await api(`/api/trials/${target.dataset.deleteTrial}`, { method: "DELETE" });
        await loadData();
        renderPage();
        toast("Trial customer record deleted.");
      } catch (err) {
        target.disabled = false;
        target.innerHTML = origHtml;
        toast(err.message || "Failed to delete trial record.", true);
      }
      return;
    }

    // Attendance Tab: Delete Attendance Record with Confirmation & Server Audit Trail
    if (target.dataset.deleteAttendance) {
      const memberName = target.dataset.memberName || "member";
      if (!confirm(`Remove check-in record for ${memberName}? This correction will be logged in the attendance audit trail.`)) return;
      target.disabled = true;
      const origHtml = target.innerHTML;
      target.innerHTML = `<span class="spinner-sm"></span> Deleting…`;
      try {
        await api(`/api/attendance/${target.dataset.deleteAttendance}`, { method: "DELETE" });
        await loadData();
        renderPage();
        toast("Attendance record deleted and correction logged.");
      } catch (err) {
        target.disabled = false;
        target.innerHTML = origHtml;
        toast(err.message || "Failed to delete attendance record.", true);
      }
      return;
    }

    // Attendance Tab: Export Attendance Records to CSV
    // Export Absent Members CSV
    if (target.dataset.action === "export-absent-csv") {
      e.preventDefault();
      const rows = state.absentMembers || [];
      if (!rows.length) {
        toast("No absent members to export.", true);
        return;
      }
      const csvRows = [
        ["Member ID", "Full Name", "Phone", "Plan", "Start Date", "End Date", "Last Attended On", "Days Absent"]
      ];
      rows.forEach(m => {
        csvRows.push([
          m.memberCode || "",
          m.fullName || "",
          m.phone || "",
          m.planName || "",
          m.startDate || "",
          m.endDate || "",
          m.lastAttendedOn || "Never",
          String(m.daysAbsent)
        ]);
      });
      const csvContent = csvRows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `gymledger-absent-members-${state.absentFilterDays || 7}d-${today()}.csv`;
      link.click();
      toast(`Exported ${rows.length} absent members.`);
      return;
    }

    // Absent Members Days Filter Pill Click
    const absentDaysBtn = target.closest("[data-absent-days]");
    if (absentDaysBtn) {
      e.preventDefault();
      const d = parseInt(absentDaysBtn.dataset.absentDays, 10) || 7;
      state.absentFilterDays = d;
      api(`/api/attendance/absent?days=${d}`).then(res => {
        if (res && res.ok) {
          state.absentMembers = res.items || [];
          state.absentTotal = res.total;
          const panel = document.getElementById("absent-members-panel");
          if (panel) {
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = absentMembersSection();
            const newSection = tempDiv.firstElementChild;
            panel.replaceWith(newSection);
          }
        }
      }).catch(() => {});
      return;
    }

    // Export Attendance CSV
    if (target.dataset.action === "export-attendance-csv") {
      exportAttendanceCsv();
      toast("Attendance records exported to CSV.");
      return;
    }

    // Attendance Tab: View Audit Log
    if (target.dataset.action === "view-attendance-audit") {
      await attendanceAuditModal();
      return;
    }

    // Anchor scrolling for in-page marketing links (#how-it-works, #faq)
    const href = target.getAttribute("href");
    if (href && href.startsWith("#")) {
      e.preventDefault();
      if (state.page !== "home" && !state.user) {
        state.page = "home";
        window.history.pushState(null, "", "/");
        render();
      }
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    // Direct /login and /signup link handling
    if (href === "/login" || target.dataset.action === "login") {
      e.preventDefault();
      if (typeof window.closePricingModal === "function") window.closePricingModal(true);
      state.page = "login";
      window.history.pushState(null, "", "/login");
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (href === "/request-account" || target.dataset.action === "request-account" || target.dataset.page === "request-account") {
      e.preventDefault();
      if (typeof window.closePricingModal === "function") window.closePricingModal(true);
      state.page = "request-account";
      window.history.pushState(null, "", "/request-account");
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (href === "/signup" || target.dataset.action === "signup") {
      e.preventDefault();
      if (typeof window.closePricingModal === "function") window.closePricingModal(true);
      state.page = "signup";
      window.history.pushState(null, "", "/signup");
      render();
      window.scrollTo(0, 0);
      return;
    }

    // Registered Gyms SPA navigation (prevent page reload!)
    if (href === "/gyms" || href === "/registered-gyms" || target.dataset.action === "gyms" || target.dataset.page === "gyms" || target.dataset.page === "registered-gyms") {
      e.preventDefault();
      closeMobileNav();
      state.page = "gyms";
      window.history.pushState(null, "", "/gyms");
      render();
      window.scrollTo(0, 0);
      loadPublicGymsData(1, state.publicGymsSearch || "");
      return;
    }

    if (target.dataset.action === "public-gyms-prev") {
      const cur = Number(state.publicGymsPagination?.page || 1);
      if (cur > 1) loadPublicGymsData(cur - 1, state.publicGymsSearch || "");
      return;
    }
    if (target.dataset.action === "public-gyms-next") {
      const cur = Number(state.publicGymsPagination?.page || 1);
      const total = Number(state.publicGymsPagination?.totalPages || 1);
      if (cur < total) loadPublicGymsData(cur + 1, state.publicGymsSearch || "");
      return;
    }
    if (target.dataset.action === "public-gyms-clear-search") {
      state.publicGymsSearch = "";
      loadPublicGymsData(1, "");
      return;
    }

    // Legal / Public Pages navigation
    if (target.dataset.page && LEGAL_PAGES.includes(target.dataset.page)) {
      e.preventDefault();
      closeMobileNav();
      state.page = target.dataset.page;
      window.history.pushState(null, "", "/" + target.dataset.page);
      render();
      window.scrollTo(0, 0);
      return;
    }

    // Public links with href matching legal pages
    if (href && href.startsWith("/")) {
      const candidate = href.slice(1);
      if (LEGAL_PAGES.includes(candidate)) {
        e.preventDefault();
        closeMobileNav();
        state.page = candidate;
        window.history.pushState(null, "", href);
        render();
        window.scrollTo(0, 0);
        return;
      }
    }

    // Home / Auth Actions
    if (href === "/" || target.dataset.action === "home") {
      e.preventDefault();
      state.page = "home";
      window.history.pushState(null, "", "/");
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (target.dataset.action === "dashboard") {
      state.page = "dashboard";
      window.history.pushState(null, "", "/");
      await refreshPage();
      return;
    }
    if (target.dataset.action === "forgot-password") {
      forgotPasswordModal();
      return;
    }
    if (target.dataset.action === "setup-mfa") {
      await mfaSetupModal();
      return;
    }
    if (target.dataset.action === "disable-mfa") {
      mfaDisableModal();
      return;
    }
    if (target.dataset.action === "terminate-sessions") {
      if (!confirm("Terminate all other active sessions across other browsers and devices? You will remain signed in on this device.")) return;
      await api("/api/auth/sessions/terminate-all", { method: "POST", body: "{}" });
      toast("All other active sessions have been terminated.");
      return;
    }
    if (target.dataset.action === "toggle-trainer-visibility") {
      const trainerId = target.dataset.id;
      const current = target.dataset.current === "1";
      const nextVal = !current;
      try {
        const res = await api(`/api/trainers/${trainerId}`, {
          method: "PUT",
          body: JSON.stringify({ showPublicly: nextVal })
        });
        const t = (state.trainers || []).find(x => x.id === trainerId);
        if (t) t.showPublicly = res.showPublicly;
        renderPage();
        toast(res.showPublicly ? "Trainer is now shown publicly." : "Trainer is now hidden from public directory.");
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    if (target.dataset.editTrainer) {
      const trainerId = target.dataset.editTrainer;
      let t = (state.trainers || []).find(x => x.id === trainerId);
      if (!t) {
        try {
          const res = await api("/api/trainers");
          state.trainers = res.items || [];
          t = state.trainers.find(x => x.id === trainerId);
        } catch {}
      }
      if (t) await trainerModal(t);
      else toast("Trainer not found.", true);
      return;
    }
    if (target.dataset.deleteTrainer || target.dataset.action === "delete-trainer") {
      const trainerId = target.dataset.deleteTrainer || target.dataset.id;
      await deleteTrainer(trainerId, target);
      return;
    }
    if (target.dataset.action === "logout") {
      await handleLogout();
      return;
    }
    if (target.dataset.action === "menu") {
      toggleMobileNav();
      return;
    }

    // Modals with Concept 2 Apple Liquid & Tuned Orbital Loading Animation (Snappy 180ms)
    if (target.dataset.action === "add-trial" || target.closest('[data-action="add-trial"]')) {
      const btn = target.dataset.action === "add-trial" ? target : target.closest('[data-action="add-trial"]');
      await runWithButtonLoading(btn, () => addTrialModal(), 180);
      return;
    }
    if (target.dataset.action === "add-member" || target.closest('[data-action="add-member"]')) {
      const btn = target.dataset.action === "add-member" ? target : target.closest('[data-action="add-member"]');
      await runWithButtonLoading(btn, () => memberModal(), 180);
      return;
    }
    if (target.dataset.action === "add-plan" || target.closest('[data-action="add-plan"]')) {
      const btn = target.dataset.action === "add-plan" ? target : target.closest('[data-action="add-plan"]');
      await runWithButtonLoading(btn, () => planModal(), 180);
      return;
    }
    if (target.dataset.action === "add-trainer" || target.closest('[data-action="add-trainer"]')) {
      const btn = target.dataset.action === "add-trainer" ? target : target.closest('[data-action="add-trainer"]');
      await runWithButtonLoading(btn, () => trainerModal(), 180);
      return;
    }
    if (target.dataset.action === "add-payment" || target.closest('[data-action="add-payment"]')) {
      const btn = target.dataset.action === "add-payment" ? target : target.closest('[data-action="add-payment"]');
      await runWithButtonLoading(btn, () => paymentModal(), 180);
      return;
    }
    if (target.dataset.receipt) {
      await runWithButtonLoading(target, () => receiptQrModal(target.dataset.receipt), 180);
      return;
    }

    if (target.dataset.portalMember) {
      const data = await api(`/api/members/${target.dataset.portalMember}/portal-link`, { method: "POST", body: "{}" });
      const modal = openModal("Member portal link", [{ name: "url", label: "PRIVATE MEMBER PORTAL LINK", value: data.url, span: true, required: false }], "Close");
      modal.form.addEventListener("submit", ev => { ev.preventDefault(); modal.root.remove(); });
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn btn-ghost";
      copy.textContent = "Copy link";
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(data.url); toast("Member portal link copied."); }
        catch { toast("Select and copy the link manually.", true); }
      };
      $(".modal-head", modal.root).after(copy);
    }

    if (target.dataset.attendanceQr) {
      const data = await api(`/api/members/${target.dataset.attendanceQr}/attendance-qr`, { method: "POST", body: "{}" });
      const modal = openModal("Member attendance QR", [{ name: "url", label: "CHECK-IN LINK", value: data.url, span: true, required: false }], "Close");
      modal.form.addEventListener("submit", ev => { ev.preventDefault(); modal.root.remove(); });
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn btn-ghost";
      copy.textContent = "Copy check-in link";
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(data.url); toast("Attendance link copied."); }
        catch { toast("Select and copy the link manually.", true); }
      };
      $(".modal-head", modal.root).after(copy);
    }

    if (target.dataset.revokePortal) {
      if (!confirm("Revoke all member portal links for this member?")) return;
      await api(`/api/members/${target.dataset.revokePortal}/portal-link/revoke`, { method: "POST", body: "{}" });
      toast("Member portal links revoked.");
    }

    if (target.dataset.revokeAttendanceQr) {
      if (!confirm("Revoke all attendance QR codes for this member?")) return;
      await api(`/api/members/${target.dataset.revokeAttendanceQr}/attendance-qr/revoke`, { method: "POST", body: "{}" });
      toast("Attendance QR codes revoked.");
    }

    if (target.dataset.freezeMember) {
      const modal = openModal("Freeze membership", [
        { name: "start_date", label: "FREEZE START", type: "date", value: today() },
        { name: "end_date", label: "FREEZE END", type: "date", value: today() },
        { name: "reason", label: "REASON (OPTIONAL)", span: true, required: false, maxLength: 300 }
      ], "Apply freeze");
      modal.form.addEventListener("submit", async ev => {
        ev.preventDefault();
        const submitBtn = modal.form.querySelector('button[type="submit"]');
        const b = Object.fromEntries(new FormData(modal.form));
        try {
          let result;
          await withSaveToggle(submitBtn, async () => {
            result = await api(`/api/members/${target.dataset.freezeMember}/freeze`, { method: "POST", body: JSON.stringify(b) });
          }, { savedLabel: "Frozen ✓" });
          modal.root.remove();
          await refreshPage();
          toast(`Membership frozen. Expiry extended to ${result.newEndDate}.`);
        } catch(err) {
          $("#modal-error", modal.root).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
        }
      });
    }

    if (target.dataset.renewMember) await renewalModal(target.dataset.renewMember);
    if (target.dataset.action === "add-attendance") await attendanceModal();

    if (target.dataset.action === "export-business") {
      const data = await api("/api/operations/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = "gymledger-business-export.json";
      a.click();
      URL.revokeObjectURL(u);
      toast("Business data export ready.");
    }

    if (target.dataset.action === "export-data") {
      const data = await api("/api/owner/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gymledger-${(state.user.gymName||"gym").toLowerCase().replace(/[^a-z0-9]+/g,"-")}-export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Your gym data export is ready.");
    }

    if (target.dataset.action === "delete-workspace") {
      const modal = openModal("Permanently delete gym workspace", [
        { name: "confirmation", label: "TYPE DELETE GYM TO CONFIRM", span: true, maxLength: 20 },
        { name: "password", label: state.user?.authProvider === "google" ? "YOUR REGISTERED GOOGLE EMAIL OR PASSWORD" : "YOUR ACCOUNT PASSWORD", type: "password", span: true, maxLength: 128 }
      ], "Delete everything");
      modal.form.addEventListener("submit", async ev => {
        ev.preventDefault();
        const b = Object.fromEntries(new FormData(modal.form));
        try {
          await api("/api/owner/delete", { method: "DELETE", body: JSON.stringify(b) });
          modal.root.remove();
          state.user = null;
          state.page = "home";
          window.history.pushState(null, "", "/");
          render();
          toast("Gym workspace and associated data deleted.");
        } catch(err) {
          $("#modal-error", modal.root).innerHTML = `<div class="alert">${esc(err.message)}</div>`;
        }
      });
    }

    if (target.dataset.action === "admin-switch-tab") {
      state.adminActiveTab = target.dataset.tab || "gyms";
      renderPage();
      return;
    }

    if (target.dataset.action === "admin-review-request") {
      adminReviewAccountRequestModal(target.dataset.requestId);
      return;
    }

    if (target.dataset.action === "admin-quick-approve-request") {
      adminCreateWorkspaceModal({
        email: target.dataset.email,
        gymName: target.dataset.gymName,
        realName: target.dataset.realName,
        phone: target.dataset.phone,
        requestId: target.dataset.requestId
      });
      return;
    }

    if (target.dataset.action === "admin-delete-request") {
      if (!confirm("Are you sure you want to delete this account application request?")) return;
      try {
        await api(`/api/super-admin/account-requests/${target.dataset.requestId}`, { method: "DELETE" });
        state.adminAccountRequests = (state.adminAccountRequests || []).filter(r => r.id !== target.dataset.requestId);
        renderPage();
        toast("Account request deleted.");
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }

    if (target.dataset.action === "refresh-admin") {
      state.adminGyms = (await api("/api/super-admin/gyms")).items;
      try {
        const ar = await api("/api/super-admin/account-requests");
        state.adminAccountRequests = ar.items || [];
      } catch {}
      try {
        const cp = await api("/api/coupons");
        state.adminCoupons = cp.coupons || [];
      } catch {}
      renderPage();
    }

    if (target.dataset.action === "audit-log") {
      try {
        const data = await api("/api/admin/audit-logs");
        const box = $("#audit-results");
        if (box) {
          box.innerHTML = data.items.length
            ? `<div class="table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Status</th><th>Actor</th><th>IP Address</th><th>Details</th></tr></thead><tbody>${data.items.map(a=>`<tr><td>${esc(a.created_at)}</td><td><strong>${esc(a.action)}</strong></td><td><span class="badge ${a.status==='success'?'active':'expired'}">${esc(a.status)}</span></td><td>${esc(a.actor_email||a.actor_user_id||"—")}</td><td><code>${esc(a.ip_address||"—")}</code></td><td style="font-size:11px">${esc(a.details||"—")}</td></tr>`).join("")}</tbody></table></div>`
            : `<div class="empty">No security audit entries recorded yet.</div>`;
        }
      } catch (err) {
        toast(err.message, true);
      }
    }

    if (target.dataset.action === "admin-deselect-all") {
      state.adminSelectedGymIds = [];
      renderPage();
      return;
    }

    if (target.dataset.action === "admin-page-prev") {
      state.adminGymPage = Math.max(1, (state.adminGymPage || 1) - 1);
      renderPage();
      return;
    }

    if (target.dataset.action === "admin-page-next") {
      state.adminGymPage = (state.adminGymPage || 1) + 1;
      renderPage();
      return;
    }

    if (target.dataset.action === "admin-create-coupon") {
      adminCreateCouponModal();
      return;
    }

    if (target.dataset.action === "admin-toggle-coupon") {
      const couponId = target.dataset.id;
      const nextActive = parseInt(target.dataset.active, 10);
      (async () => {
        try {
          const res = await api(`/api/coupons/${couponId}`, {
            method: "PATCH",
            body: JSON.stringify({ is_active: nextActive })
          });
          toast(res.message || `Coupon ${nextActive ? "activated" : "disabled"}.`);
          const cpn = await api("/api/coupons");
          state.adminCoupons = cpn.coupons || [];
          renderPage();
        } catch (err) {
          toast(err.message || "Failed to update coupon.", true);
        }
      })();
      return;
    }

    if (target.dataset.action === "admin-delete-coupon") {
      const couponId = target.dataset.id;
      const couponCode = target.dataset.code || "this coupon";
      if (!confirm(`Are you sure you want to permanently delete coupon "${couponCode}"?`)) return;
      (async () => {
        try {
          await api(`/api/coupons/${couponId}`, { method: "DELETE" });
          toast(`Coupon "${couponCode}" deleted.`);
          state.adminCoupons = (state.adminCoupons || []).filter(c => c.id !== couponId);
          renderPage();
        } catch (err) {
          toast(err.message || "Failed to delete coupon.", true);
        }
      })();
      return;
    }

    if (target.dataset.action === "admin-create-workspace") {
      adminCreateWorkspaceModal();
      return;
    }

    if (target.dataset.action === "admin-reissue-invite") {
      adminReissueInviteModal(
        target.dataset.gymId,
        target.dataset.gymName,
        target.dataset.ownerEmail
      );
      return;
    }

    if (target.dataset.action === "admin-reset-owner-pass-prompt") {
      adminResetOwnerPassModal(
        target.dataset.gymId,
        target.dataset.gymName,
        target.dataset.ownerEmail
      );
      return;
    }

    if (target.dataset.action === "admin-single-delete-prompt") {
      adminSingleDeleteModal(
        target.dataset.gymId,
        target.dataset.gymName,
        Number(target.dataset.memberCount || 0),
        Number(target.dataset.paymentCount || 0)
      );
      return;
    }

    if (target.dataset.action === "admin-bulk-delete-prompt") {
      adminBulkDeleteModal();
      return;
    }

    if (target.dataset.action === "logout-admin") {
      try {
        await api("/api/admin/logout", { method: "POST" });
      } catch {}
      clearSensitiveClientData();
      state.page = "login";
      window.history.pushState({}, "", "/login");
      render();
      toast("Super Admin logged out.");
      return;
    }

    if (target.dataset.action === "reset-admin-2fa") {
      const pwd = prompt("Enter your Super Admin password to confirm 2FA re-enrollment:");
      if (!pwd) return;
      try {
        const res = await api("/api/admin/2fa/reset", {
          method: "POST",
          body: JSON.stringify({ password: pwd })
        });
        if (res.ok && res.totp) {
          openModal("⚡ Re-enrolled 2FA Authenticator", [
            { type: "section", label: "New Authenticator Secrets", help: "Scan this new QR code in your authenticator app and save your new recovery codes." }
          ], "Done", {}, "modal-md");
          const mRoot = document.querySelector(".modal-body") || document.querySelector(".modal");
          if (mRoot) {
            const div = document.createElement("div");
            div.style.padding = "10px 0";
            div.innerHTML = `
              <div style="text-align:center;padding:12px;background:var(--bg);border-radius:8px;border:1px solid rgba(16,185,129,0.3);margin-bottom:12px">
                <canvas id="modal-qr-canvas"></canvas>
              </div>
              <div style="margin-bottom:12px">
                <label style="font-size:10px;color:var(--muted)">NEW MANUAL SETUP KEY:</label>
                <input type="text" readonly value="${esc(res.totp.manualKey || res.totp.secret)}" style="font-family:'DM Mono',monospace;font-size:12px;background:var(--bg);color:var(--accent);width:100%">
              </div>
              <label style="font-size:10px;color:var(--muted)">NEW 8 SINGLE-USE RECOVERY CODES:</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--bg);padding:8px;border-radius:6px;margin-top:4px">
                ${(res.recoveryCodes || []).map(c => `<div style="font-family:'DM Mono',monospace;font-size:11px;color:var(--text);text-align:center;background:var(--surface);padding:4px;border-radius:4px">${esc(c)}</div>`).join("")}
              </div>
            `;
            mRoot.prepend(div);
            const canvas = document.getElementById("modal-qr-canvas");
            if (canvas && res.totp.otpauthUrl) {
              renderQrCodeToCanvas(canvas, res.totp.otpauthUrl);
            }
          }
          toast("2FA re-enrolled successfully.");
        }
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }

    if (target.dataset.gymStatus) {
      if (!confirm(`${target.dataset.gymStatus==="suspended"?"Suspend":"Reactivate"} this gym workspace?`)) return;
      await api(`/api/super-admin/gyms/${target.dataset.gymId}/status`, { method: "PATCH", body: JSON.stringify({ status: target.dataset.gymStatus }) });
      state.adminGyms = (await api("/api/super-admin/gyms")).items;
      renderPage();
      toast(`Gym ${target.dataset.gymStatus}.`);
    }

    if (target.dataset.page && !LEGAL_PAGES.includes(target.dataset.page)) {
      closeMobileNav();
      const nextPage = target.dataset.page;
      if ((state.user?.role === "super_admin" && OWNER_ONLY_PAGES.includes(nextPage)) || nextPage === "attendance") {
        state.page = "dashboard";
        window.history.replaceState(null, "", "/");
      } else {
        state.page = nextPage;
      }
      try { sessionStorage.setItem("gl_active_page", state.page); } catch {}
      state.search = "";
      if (state.page === "member-history") state.historyResults = null;
      await refreshPage();
      return;
    }

    if (target.dataset.memberProfile) {
      await memberProfileModal(target.dataset.memberProfile);
      return;
    }

    if (target.dataset.toggleStatus) {
      const memberId = target.dataset.toggleStatus;
      const current = target.dataset.currentStatus;
      const nextStatus = current === "paused" ? "active" : "paused";
      if (!confirm(`${nextStatus === "paused" ? "Pause" : "Reactivate"} membership for this member?`)) return;
      target.disabled = true;
      const origHtml = target.innerHTML;
      target.innerHTML = `<span class="spinner-sm"></span> ${nextStatus === "paused" ? "Pausing…" : "Activating…"}`;
      try {
        await api(`/api/members/${memberId}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus })
        });
        toast(`Member status set to ${nextStatus}.`);
        await loadData();
        renderPage();
      } catch (err) {
        target.disabled = false;
        target.innerHTML = origHtml;
        toast(err.message || "Failed to update member status.", true);
      }
      return;
    }

    if (target.dataset.editMember) {
      let m = state.members.find(x => x.id === target.dataset.editMember);
      if (!m) {
        try { m = await api(`/api/members/${target.dataset.editMember}`); } catch {}
      }
      if (m) await memberModal(m);
      return;
    }

    if (target.dataset.editPlan) {
      const p = state.plans.find(x => x.id === target.dataset.editPlan);
      if (p) planModal(p);
    }

    if (target.dataset.delete === "members" || target.dataset.deleteMember) {
      const memberId = target.dataset.id || target.dataset.deleteMember;
      let m = (state.members || []).find(x => x.id === memberId);
      const name = target.dataset.name || m?.full_name || "this member";
      if (!confirm(`Delete ${name}? This can't be undone.`)) return;
      target.disabled = true;
      const origHtml = target.innerHTML;
      target.innerHTML = `<span class="spinner-sm"></span> Deleting…`;

      // Optimistic update: instantly fade out and disable row on user confirmation
      const row = target.closest("tr") || target.closest(".member-mobile-card");
      if (row) {
        row.style.transition = "opacity 0.2s ease, transform 0.2s ease";
        row.style.opacity = "0.3";
        row.style.pointerEvents = "none";
      }

      try {
        await api(`/api/members/${memberId}`, { method: "DELETE" });
        document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
        document.body.classList.remove("modal-open");
        document.documentElement.classList.remove("modal-open");
        state.members = (state.members || []).filter(x => x.id !== memberId);
        if (state.memberDirectory && state.memberDirectory.stats) {
          if (typeof state.memberDirectory.stats.total === "number") state.memberDirectory.stats.total--;
          if (m && m.status === "active" && typeof state.memberDirectory.stats.active === "number") state.memberDirectory.stats.active--;
        }
        if (row) row.remove();
        await loadData();
        renderPage();
        toast("Member deleted successfully.");
      } catch (err) {
        target.disabled = false;
        target.innerHTML = origHtml;
        if (row) {
          row.style.opacity = "1";
          row.style.pointerEvents = "auto";
        }
        toast(err.message || "Failed to delete member.", true);
      }
      return;
    }

    if (target.dataset.delete) {
      const entityName = target.dataset.delete === "plans" ? "membership plan" : target.dataset.delete === "payments" ? "payment record" : "record";
      const recordName = target.dataset.name || `this ${entityName}`;
      if (!confirm(`Delete ${recordName}? This can't be undone.`)) return;
      target.disabled = true;
      const origHtml = target.innerHTML;
      target.innerHTML = `<span class="spinner-sm"></span> Deleting…`;
      try {
        await api(`/api/${target.dataset.delete}/${target.dataset.id}`, { method: "DELETE" });
        if (target.dataset.delete === "plans") invalidatePlansCache();
        await refreshPage();
        toast("Record deleted successfully.");
      } catch (err) {
        target.disabled = false;
        target.innerHTML = origHtml;
        toast(err.message || "Failed to delete record.", true);
      }
      return;
    }
  } catch(err) {
    toast(err.message, true);
  }
});

// Input filtering and debounced search
document.addEventListener("input", e => {
  if (e.target.id === "member-search") {
    state.search = e.target.value;
    const body = $("#member-rows");
    if (body) body.innerHTML = memberRows();
  }
  if (e.target.id === "absent-filter-q") {
    state.absentFilterQ = e.target.value;
    const panel = document.getElementById("absent-members-panel");
    if (panel) {
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = absentMembersSection();
      const newSection = tempDiv.firstElementChild;
      panel.replaceWith(newSection);
      const newInp = document.getElementById("absent-filter-q");
      if (newInp) {
        newInp.focus();
        newInp.setSelectionRange(newInp.value.length, newInp.value.length);
      }
    }
  }
});

// Part A Requirement: Enter-to-Check-In on Attendance page input
document.addEventListener("keydown", async e => {
  if ((e.key === "Enter" || e.key === " ") && e.target && e.target.closest) {
    const row = e.target.closest(".member-directory-row[data-member-profile]");
    if (row && !e.target.closest("button, a, input, select")) {
      e.preventDefault();
      await memberProfileModal(row.dataset.memberProfile);
      return;
    }
  }
  // Solutions Info Modal Escape & Tab trapping
  const openSolModal = document.querySelector(".solution-modal-backdrop.open");
  if (openSolModal) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeSolutionModal(true);
      return;
    }
    if (e.key === "Tab") {
      const focusables = Array.from(
        openSolModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter(el => el.offsetParent !== null);
      if (focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !openSolModal.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !openSolModal.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }
  }

  // Keyboard Navigation for FAQ Accordion
  if (e.target && e.target.closest && e.target.closest(".faq-accordion-trigger")) {
    const trigger = e.target.closest(".faq-accordion-trigger");
    const list = trigger.closest(".faq-accordion-list");
    if (list) {
      const triggers = Array.from(list.querySelectorAll(".faq-accordion-trigger"));
      const idx = triggers.indexOf(trigger);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = triggers[(idx + 1) % triggers.length];
        if (next) next.focus();
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = triggers[(idx - 1 + triggers.length) % triggers.length];
        if (prev) prev.focus();
        return;
      }
      if (e.key === "Home") {
        e.preventDefault();
        if (triggers[0]) triggers[0].focus();
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        if (triggers[triggers.length - 1]) triggers[triggers.length - 1].focus();
        return;
      }
    }
  }

  if (e.key === "Escape") {
    closeMobileNav();
    const openM = document.querySelector(".modal-backdrop");
    if (openM) openM.remove();
  }
  if ((e.key === "Enter" || e.key === " ") && e.target && e.target.closest && e.target.closest(".metric.clickable, [data-dashboard-card]")) {
    e.preventDefault();
    const card = e.target.closest(".metric.clickable, [data-dashboard-card]");
    card.click();
    return;
  }
  if (e.key === "Enter" && e.target.id === "attendance-member-input") {
    e.preventDefault();
    handleAttendanceCheckIn(e);
  }
  if (e.key === "Enter" && e.target.id === "attendance-filter-q") {
    e.preventDefault();
    state.attendanceFilters.q = (e.target.value || "").trim();
    state.attendanceFilters.from = $("#attendance-filter-from")?.value || "";
    state.attendanceFilters.to = $("#attendance-filter-to")?.value || "";
    await loadData();
    renderPage();
  }
  if (e.key === "Enter" && e.target.id === "trials-filter-q") {
    e.preventDefault();
    state.trialFilters.q = (e.target.value || "").trim();
    state.trialFilters.status = $("#trials-filter-status")?.value || "all";
    state.trialFilters.from = $("#trials-filter-from")?.value || "";
    state.trialFilters.to = $("#trials-filter-to")?.value || "";
    await loadData();
    renderPage();
  }
  if (e.key === "Enter" && e.target.id === "all-members-search") {
    e.preventDefault();
    state.memberFilters.q = (e.target.value || "").trim();
    state.memberFilters.status = $("#all-members-status")?.value || "all";
    state.memberFilters.sortBy = $("#all-members-sort")?.value || "created_at";
    state.memberFilters.limit = Number($("#all-members-limit")?.value || 15);
    state.memberFilters.page = 1;
    await loadData();
    renderPage();
  }
});

// Form Submissions
document.addEventListener("submit", async e => {
  const f = e.target;

  // Request Account Form Submission
  if (f.id === "request-account-form") {
    e.preventDefault();
    const errBox = document.getElementById("req-error-box");
    const submitBtn = document.getElementById("btn-request-account-submit");
    const formView = document.getElementById("req-form-view");
    const successView = document.getElementById("req-success-view");

    if (errBox) { errBox.style.display = "none"; errBox.textContent = ""; }

    const gymName = (document.getElementById("req-gym-name")?.value || "").trim();
    const realName = (document.getElementById("req-real-name")?.value || "").trim();
    const contactNumber = (document.getElementById("req-contact-number")?.value || "").trim();
    const email = (document.getElementById("req-email")?.value || "").trim();

    if (!gymName || !realName || !contactNumber || !email) {
      if (errBox) {
        errBox.textContent = "Please fill in all required fields.";
        errBox.style.display = "block";
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting request…";
    }

    try {
      const res = await fetch("/api/request-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gymName, realName, contactNumber, email })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request. Please try again.");
      }

      if (document.getElementById("succ-gym-name")) document.getElementById("succ-gym-name").textContent = gymName;
      if (document.getElementById("succ-real-name")) document.getElementById("succ-real-name").textContent = realName;
      if (document.getElementById("succ-contact-number")) document.getElementById("succ-contact-number").textContent = contactNumber;
      if (document.getElementById("succ-email")) document.getElementById("succ-email").textContent = email;

      if (formView) formView.style.display = "none";
      if (successView) successView.style.display = "block";
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || "An error occurred. Please try again.";
        errBox.style.display = "block";
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Account Request ↗";
      }
    }
    return;
  }

  // Dedicated Attendance Check-In form
  if (f.id === "attendance-checkin-form") {
    e.preventDefault();
    await handleAttendanceCheckIn(e);
    return;
  }

  if (["branch-form","expense-form","staff-form","workout-form","assign-workout-form","progress-form","reminder-form","reminder-settings-form","invoice-form","invoice-pay-form"].includes(f.id)) {
    e.preventDefault();
    const submitBtn = f.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(f));
    try {
      await withSaveToggle(submitBtn, async () => {
        if (f.id === "branch-form") await api("/api/branches", { method: "POST", body: JSON.stringify(b) });
        if (f.id === "invoice-form") { b.amount_paise = Math.round(Number(b.amount_rupees)*100); delete b.amount_rupees; await api("/api/invoices", { method: "POST", body: JSON.stringify(b) }); }
        if (f.id === "invoice-pay-form") { const invoiceId = b.invoice_id; b.amount_paise = Math.round(Number(b.amount_rupees)*100); delete b.amount_rupees; delete b.invoice_id; b.idempotency_key = crypto.randomUUID(); await api(`/api/invoices/${invoiceId}/payments`, { method: "POST", body: JSON.stringify(b) }); }
        if (f.id === "expense-form") { b.amount_paise = Math.round(Number(b.amount_rupees)*100); delete b.amount_rupees; await api("/api/expenses", { method: "POST", body: JSON.stringify(b) }); }
        if (f.id === "staff-form") await api("/api/staff", { method: "POST", body: JSON.stringify(b) });
        if (f.id === "workout-form") { b.exercises = (b.exercises_text||"").split("\n").map(line => { const [name,sets,reps] = line.split("|").map(x => x.trim()); return { name, sets: Number(sets)||3, reps: reps||"10" }; }).filter(x => x.name); delete b.exercises_text; await api("/api/workouts", { method: "POST", body: JSON.stringify(b) }); }
        if (f.id === "assign-workout-form") await api("/api/workouts/assign", { method: "POST", body: JSON.stringify(b) });
        if (f.id === "progress-form") await api("/api/progress", { method: "POST", body: JSON.stringify(b) });
        if (f.id === "reminder-form") { b.consent_confirmed = b.consent_confirmed==="1"; await api("/api/reminders", { method: "POST", body: JSON.stringify(b) }); }
        if (f.id === "reminder-settings-form") await api("/api/reminders/settings", { method: "PUT", body: JSON.stringify({ reminder_opt_in: b.reminder_opt_in==="1" }) });
      }, { savedLabel: "Saved ✓" });
      await refreshPage();
      toast("Saved successfully.");
    } catch(err) {
      toast(err.message, true);
    }
    return;
  }

  if (f.id === "history-search-form") {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(f));
    const btn = $("button[type=submit]", f);
    btn.disabled = true;
    btn.textContent = "Searching…";
    try {
      const data = await api("/api/member-history/search", { method: "POST", body: JSON.stringify(b) });
      state.historyResults = data.items;
      renderPage();
    } catch(err) {
      toast(err.message, true);
    } finally {
      if (btn.isConnected) { btn.disabled = false; btn.textContent = "Search history ↗"; }
    }
    return;
  }

  if (f.id === "owner-profile-form") {
    e.preventDefault();
    const submitBtn = f.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(f));
    try {
      let data;
      await withSaveToggle(submitBtn, async () => {
        data = await api("/api/owner/profile", { method: "PUT", body: JSON.stringify(b) });
      }, { savedLabel: "Saved ✓" });
      state.user.gymName = data.gymName;
      state.user.ownerName = data.ownerName;
      state.user.gymPhone = data.phone;
      state.user.gymCity = data.city;
      state.user.gymState = data.state;
      state.user.gymPin = data.pin;
      state.user.gymCountry = data.country;
      state.user.gymDialCode = data.dialCode;
      state.user.gymAddress = data.address;
      render();
      toast("Workspace profile updated.");
    } catch(err) {
      const box = $("#owner-profile-error");
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
    return;
  }

  if (f.id === "receipt-language-form") {
    e.preventDefault();
    const submitBtn = f.querySelector('button[type="submit"]');
    const b = Object.fromEntries(new FormData(f));
    try {
      await withSaveToggle(submitBtn, async () => {
        const res = await api("/api/gym/receipt-settings", { method: "PUT", body: JSON.stringify(b) });
        state.user.receiptLanguage = res.receiptLanguage;
      }, { savedLabel: "Saved ✓" });
      toast("Receipt language preference saved.");
    } catch(err) {
      const box = $("#receipt-language-feedback");
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
    return;
  }

  if (f.id === "public-listing-form") {
    e.preventDefault();
    const box = $("#public-listing-error");
    if (box) box.innerHTML = "";
    const publicListing = Boolean(f.elements.publicListing?.checked);
    let instagram = f.elements.instagram?.value || "";
    try {
      instagram = validateClientInstagram(instagram);
    } catch (err) {
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      return;
    }
    const btn = $("button[type=submit]", f);
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/gym/public-profile", {
          method: "PUT",
          body: JSON.stringify({ publicListing, instagram })
        });
      }, { savedLabel: "Settings Saved ✓" });
      state.publicProfile = res;
      renderPage();
      toast(res.publicListing ? "Your gym is now listed in the public directory." : "Gym removed from public directory immediately.");
    } catch(err) {
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
    return;
  }

  if (f.id === "checkin-mode-settings-form") {
    e.preventDefault();
    const box = $("#checkin-mode-feedback");
    if (box) box.innerHTML = "";
    const selectedMode = f.elements.checkinMode?.value || "manual";
    const allowSelfCheckin = f.elements.allowSelfCheckin?.checked ? 1 : 0;
    const autoCheckoutHours = Number(f.elements.autoCheckoutHours?.value || 4);
    const btn = $("#btn-save-checkin-mode", f) || $("button[type=submit]", f);
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/settings/checkin-mode", {
          method: "PUT",
          body: JSON.stringify({
            checkinMode: selectedMode,
            allowSelfCheckin,
            autoCheckoutHours
          })
        });
      }, { savedLabel: "Settings Saved ✓" });
      if (state.user) {
        state.user.checkinMode = selectedMode;
        state.user.allowSelfCheckin = allowSelfCheckin;
        state.user.autoCheckoutHours = autoCheckoutHours;
      }
      const badge = $("#checkin-mode-badge");
      if (badge) badge.textContent = selectedMode === "qr_auto" ? t("settings.badge_current_qr", "Current: QR Auto") : t("settings.badge_current_manual", "Current: Manual");
      const unsaved = $("#checkin-mode-unsaved");
      if (unsaved) unsaved.style.display = "none";
      const cards = f.querySelectorAll(".settings-choice-card");
      cards.forEach(card => {
        const input = card.querySelector('input[type="radio"], input[type="checkbox"]');
        if (input) card.classList.toggle("is-selected", !!input.checked);
      });
      const scannerPanel = document.getElementById("scanner-setup-panel");
      if (scannerPanel) {
        scannerPanel.style.display = selectedMode === "qr_auto" ? "block" : "none";
      }
      if (typeof updateScannerChecklist === "function") {
        updateScannerChecklist();
      }
      toast(res?.message || "Attendance settings updated successfully.");
    } catch (err) {
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      toast(err.message, true);
    }
    return;
  }

  if (f.id === "tv-checkin-settings-form") {
    e.preventDefault();
    const box = $("#tv-settings-feedback");
    if (box) box.innerHTML = "";

    const enabled = f.elements.tvSelfCheckinEnabled?.checked ? 1 : 0;
    const verifyMethod = f.elements.tvVerifyMethod?.value || "gym_id_and_phone4";
    const expirySeconds = Number(f.elements.tvQrExpirySeconds?.value || 60);
    const oncePerDay = f.elements.tvOncePerDay?.checked ? 1 : 0;
    const rememberMember = f.elements.tvRememberMember?.checked ? 1 : 0;

    const btn = $("#btn-save-tv-settings", f) || $("button[type=submit]", f);
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/settings/tv-checkin", {
          method: "PUT",
          body: JSON.stringify({
            tvSelfCheckinEnabled: enabled,
            tvVerifyMethod: verifyMethod,
            tvQrExpirySeconds: expirySeconds,
            tvOncePerDay: oncePerDay,
            tvRememberMember: rememberMember
          })
        });
      }, { savedLabel: "Settings Saved ✓" });

      if (state.user) {
        state.user.tvSelfCheckinEnabled = enabled;
        state.user.tvVerifyMethod = verifyMethod;
        state.user.tvQrExpirySeconds = expirySeconds;
        state.user.tvOncePerDay = oncePerDay;
        state.user.tvRememberMember = rememberMember;
        if (res?.settings?.tvDisplaySecret) {
          state.user.tvDisplaySecret = res.settings.tvDisplaySecret;
        }
      }

      const badge = $("#tv-checkin-badge");
      if (badge) {
        badge.textContent = enabled === 1 ? t("tv.badge_enabled", "Status: Enabled") : t("tv.badge_disabled", "Status: Disabled (Default Off)");
        badge.classList.toggle("badge-active", enabled === 1);
      }

      const unsaved = $("#tv-settings-unsaved");
      if (unsaved) unsaved.style.display = "none";

      const cards = f.querySelectorAll(".settings-choice-card");
      cards.forEach(card => {
        const input = card.querySelector('input[type="radio"], input[type="checkbox"]');
        if (input) card.classList.toggle("is-selected", !!input.checked);
      });

      const optionsContainer = document.getElementById("tv-options-container");
      if (optionsContainer) {
        optionsContainer.style.display = enabled ? "block" : "none";
      }

      if (res?.settings?.tvDisplayUrl) {
        const urlInput = document.getElementById("tv-display-url-input");
        if (urlInput) urlInput.value = res.settings.tvDisplayUrl;
        const openLink = document.getElementById("btn-open-tv-display");
        if (openLink) openLink.href = res.settings.tvDisplayUrl;
      }

      toast(res?.message || "TV QR Self Check-in settings saved successfully.");
    } catch (err) {
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      toast(err.message, true);
    }
    return;
  }

  if (f.id === "whatsapp-otp-settings-form") {
    e.preventDefault();
    const box = $("#whatsapp-otp-feedback");
    if (box) box.innerHTML = "";
    const enabled = Boolean(f.elements.whatsappOtpEnabled?.checked);
    const btn = $("button[type=submit]", f);
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/settings/whatsapp-otp", {
          method: "PUT",
          body: JSON.stringify({ whatsappOtpEnabled: enabled })
        });
      }, { savedLabel: "Settings Saved ✓" });
      state.whatsappOtpEnabled = Boolean(res?.whatsappOtpEnabled);
      const statusBadge = $("#whatsapp-otp-status-badge");
      if (statusBadge) statusBadge.textContent = enabled ? "✓ Currently Active" : "Disabled";
      toast(enabled ? "WhatsApp OTP verification has been enabled for your gym." : "WhatsApp OTP verification disabled.");
    } catch(err) {
      if (box) box.innerHTML = `<div class="alert alert-danger" style="margin-top:10px">${esc(err.message)}</div>`;
    }
    return;
  }

  if (f.id === "trainer-add-form") {
    e.preventDefault();
    const box = $("#trainer-add-error");
    if (box) box.innerHTML = "";
    const rawName = (f.elements.name?.value || "").replace(/[\x00-\x1F\x7F]/g, "").replace(/\s+/g, " ").trim();
    if (rawName.length < 2) {
      if (box) box.innerHTML = `<div class="alert">Trainer name must be at least 2 characters.</div>`;
      return;
    }
    if (rawName.length > 50) {
      if (box) box.innerHTML = `<div class="alert">Trainer name cannot exceed 50 characters.</div>`;
      return;
    }
    let instagram = f.elements.instagram?.value || "";
    try {
      instagram = validateClientInstagram(instagram);
    } catch (err) {
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
      return;
    }
    const showPublicly = Boolean(f.elements.showPublicly?.checked);
    const btn = $("button[type=submit]", f);
    try {
      let res;
      await withSaveToggle(btn, async () => {
        res = await api("/api/trainers", {
          method: "POST",
          body: JSON.stringify({ name: rawName, instagram, showPublicly })
        });
      }, { savedLabel: "Trainer Added ✓" });
      if (!state.trainers) state.trainers = [];
      state.trainers.push(res);
      renderPage();
      toast("Trainer added successfully.");
    } catch (err) {
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
    return;
  }

  if (f.id === "public-dir-search-form") {
    e.preventDefault();
    const q = (f.elements.q?.value || "").trim();
    state.publicGymsSearch = q;
    loadPublicGymsData(1, q);
    return;
  }

  if (f.id === "bootstrap-form") {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(f));
    try {
      await api("/api/super-admin/bootstrap", { method: "POST", body: JSON.stringify(b) });
      const me = await api("/api/auth/me");
      state.user = me.user;
      state.page = "super-admin";
      await refreshPage();
      toast("Super Admin enabled. Remove bootstrap secret from Cloudflare now.");
    } catch(err) {
      const box = $("#bootstrap-error");
      if (box) box.innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
    return;
  }

  if (f.id !== "auth-form") return;
  e.preventDefault();
  const b = Object.fromEntries(new FormData(f));
  const rememberCheckbox = f.querySelector("#rememberMe");
  const isRemembered = rememberCheckbox ? rememberCheckbox.checked : true;
  b.rememberMe = isRemembered;

  try {
    if (isRemembered) {
      if (b.loginIdentifier) {
        localStorage.setItem("gymledger_remember_login", b.loginIdentifier);
      }
      localStorage.setItem("gymledger_remember_me", "true");
    } else {
      localStorage.removeItem("gymledger_remember_login");
      localStorage.setItem("gymledger_remember_me", "false");
    }
  } catch (_) {}

  const mode = f.dataset.mode;
  const btn = $("button[type=submit]", f);
  btn.disabled = true;
  btn.textContent = "Please wait…";
  let keepVerifyLabel = false;
  try {
    const data = await api(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(b) });
    if (data.mfaRequired) {
      $("#email-verify-code-field", f)?.remove();
      $("#auth-error").innerHTML = `<div class="alert" style="border-color:var(--border-strong);background:var(--surface-2);color:var(--text)"><strong>Two-Factor Authentication Required</strong><br>Enter the 6-digit code from your authenticator app or an 8-character emergency backup code to complete sign-in.</div>`;
      let mfaField = $("#mfa-code-field");
      if (!mfaField) {
        const div = document.createElement("div");
        div.id = "mfa-code-field";
        div.className = "wm-field";
        div.innerHTML = renderSplitOtpField({ id: "mfaCode", name: "mfaCode", label: "Enter 6 digit OTP" });
        $("#password", f)?.closest(".wm-field, .field")?.after(div);
        initSplitOtpField(div, { autoFocus: true });
      } else {
        mfaField.querySelector(".gl-otp-slot")?.focus();
      }
      keepVerifyLabel = true;
      btn.textContent = "Verify & Sign in ↗";
      btn.disabled = false;
      return;
    }
    state.user = data.user;
    state.page = state.user.gymStatus==="suspended" ? "owner-controls" : (state.user.role === "super_admin" ? "super-admin" : "dashboard");
    window.history.pushState(null, "", "/");
    await refreshPage();
    if (data.mustChangePassword || (data.user && data.user.mustChangePassword)) {
      ownerChangePasswordModal();
    } else {
      toast("Welcome back.");
    }
  } catch(err) {
    if (err && err.data && err.data.requiresEmailVerification) {
      let emailVerifyField = $("#email-verify-code-field");
      if (!emailVerifyField) {
        const div = document.createElement("div");
        div.id = "email-verify-code-field";
        div.className = "wm-field";
        div.innerHTML = renderSplitOtpField({ id: "emailVerificationCode", name: "emailVerificationCode", label: "Enter 6 digit email OTP" });
        $("#password", f)?.closest(".wm-field, .field")?.after(div);
        initSplitOtpField(div, { autoFocus: true });
      } else {
        emailVerifyField.querySelector(".gl-otp-slot")?.focus();
      }
      keepVerifyLabel = true;
      $("#auth-error").innerHTML = `<div class="alert" style="border-color:var(--border-strong);background:var(--surface-2);color:var(--text)"><strong>Email Verification Required</strong><br>${esc(err.message)}</div>`;
    } else {
      $("#auth-error").innerHTML = `<div class="alert">${esc(err.message)}</div>`;
    }
  } finally {
    if (btn.isConnected) {
      btn.disabled = false;
      if (keepVerifyLabel) {
        btn.textContent = "Verify & Sign in ↗";
      } else {
        btn.textContent = mode==="signup" ? "Create private workspace ↗" : "Sign in to dashboard";
      }
    }
  }
});

// Settings Check-in Mode form dynamic change listener
document.addEventListener("change", (e) => {
  const form = e.target.closest("#checkin-mode-settings-form");
  if (!form) return;

  const cards = form.querySelectorAll(".settings-choice-card");
  cards.forEach(card => {
    const input = card.querySelector('input[type="radio"], input[type="checkbox"]');
    if (input) card.classList.toggle("is-selected", !!input.checked);
  });

  const savedMode = state.user?.checkinMode === "qr_auto" ? "qr_auto" : "manual";
  const currentMode = form.elements.checkinMode?.value || "manual";
  const savedSelfCheckin = state.user?.allowSelfCheckin === 1 ? 1 : 0;
  const currentSelfCheckin = form.elements.allowSelfCheckin?.checked ? 1 : 0;
  const savedHours = Number(state.user?.autoCheckoutHours || 4);
  const currentHours = Number(form.elements.autoCheckoutHours?.value || 4);

  const isDirty = (currentMode !== savedMode) || (currentSelfCheckin !== savedSelfCheckin) || (currentHours !== savedHours);
  const unsavedEl = document.getElementById("checkin-mode-unsaved");
  if (unsavedEl) {
    unsavedEl.style.display = isDirty ? "inline-flex" : "none";
  }

  const scannerPanel = document.getElementById("scanner-setup-panel");
  if (scannerPanel) {
    scannerPanel.style.display = currentMode === "qr_auto" ? "block" : "none";
  }
});

// Settings TV QR Self Check-in form dynamic change listener
document.addEventListener("change", (e) => {
  const form = e.target.closest("#tv-checkin-settings-form");
  if (!form) return;

  const cards = form.querySelectorAll(".settings-choice-card");
  cards.forEach(card => {
    const input = card.querySelector('input[type="radio"], input[type="checkbox"]');
    if (input) card.classList.toggle("is-selected", !!input.checked);
  });

  const enabled = form.elements.tvSelfCheckinEnabled?.checked;
  const optionsContainer = document.getElementById("tv-options-container");
  if (optionsContainer) {
    optionsContainer.style.display = enabled ? "block" : "none";
  }

  const savedEnabled = Number(state.user?.tvSelfCheckinEnabled) === 1;
  const currentEnabled = Boolean(enabled);
  const savedMethod = state.user?.tvVerifyMethod || "gym_id_and_phone4";
  const currentMethod = form.elements.tvVerifyMethod?.value || "gym_id_and_phone4";
  const savedExpiry = Number(state.user?.tvQrExpirySeconds || 60);
  const currentExpiry = Number(form.elements.tvQrExpirySeconds?.value || 60);
  const savedOnce = state.user?.tvOncePerDay !== undefined ? Number(state.user.tvOncePerDay) === 1 : true;
  const currentOnce = Boolean(form.elements.tvOncePerDay?.checked);
  const savedRemember = state.user?.tvRememberMember !== undefined ? Number(state.user.tvRememberMember) === 1 : true;
  const currentRemember = Boolean(form.elements.tvRememberMember?.checked);

  const isDirty = (currentEnabled !== savedEnabled) || (currentMethod !== savedMethod) ||
                  (currentExpiry !== savedExpiry) || (currentOnce !== savedOnce) ||
                  (currentRemember !== savedRemember);

  const unsavedEl = document.getElementById("tv-settings-unsaved");
  if (unsavedEl) {
    unsavedEl.style.display = isDirty ? "inline-flex" : "none";
  }
});

function initSuperAdminEvents() {
  document.addEventListener("change", ev => {
    if (state.page !== "super-admin") return;

    if (ev.target.matches("#admin-select-all-checkbox")) {
      const allRows = state.adminGyms || [];
      const query = (state.adminGymSearch || "").toLowerCase().trim();
      const filterStatus = state.adminGymFilterStatus || "all";
      const filtered = allRows.filter(g => {
        if (filterStatus !== "all" && g.status !== filterStatus) return false;
        if (query) {
          const matchName = (g.name || "").toLowerCase().includes(query);
          const matchId = (g.id || "").toLowerCase().includes(query);
          const matchOwner = (g.owner_name || "").toLowerCase().includes(query);
          const matchEmail = (g.owner_email || "").toLowerCase().includes(query);
          if (!matchName && !matchId && !matchOwner && !matchEmail) return false;
        }
        return true;
      });
      const pageSize = Number(state.adminGymPageSize || 15);
      const startIndex = ((state.adminGymPage || 1) - 1) * pageSize;
      const pagedRows = filtered.slice(startIndex, startIndex + pageSize);
      const selectableOnPage = pagedRows.filter(g => g.id !== "gym_platform_system" && !g.is_system);

      const curSet = new Set(state.adminSelectedGymIds || []);
      if (ev.target.checked) {
        selectableOnPage.forEach(g => curSet.add(g.id));
      } else {
        selectableOnPage.forEach(g => curSet.delete(g.id));
      }
      state.adminSelectedGymIds = [...curSet];
      renderPage();
      return;
    }

    if (ev.target.matches(".admin-gym-checkbox")) {
      const gymId = ev.target.dataset.gymId;
      const curSet = new Set(state.adminSelectedGymIds || []);
      if (ev.target.checked) {
        curSet.add(gymId);
      } else {
        curSet.delete(gymId);
      }
      state.adminSelectedGymIds = [...curSet];
      renderPage();
      return;
    }

    if (ev.target.matches("#admin-gym-filter-select")) {
      state.adminGymFilterStatus = ev.target.value;
      state.adminGymPage = 1;
      renderPage();
      return;
    }

    if (ev.target.matches("#admin-gym-pagesize-select")) {
      state.adminGymPageSize = Number(ev.target.value);
      state.adminGymPage = 1;
      renderPage();
      return;
    }
  });

  let searchTimeout = null;
  document.addEventListener("input", ev => {
    if (state.page !== "super-admin") return;
    if (ev.target.matches("#admin-gym-search-input")) {
      clearTimeout(searchTimeout);
      const val = ev.target.value;
      searchTimeout = setTimeout(() => {
        state.adminGymSearch = val;
        state.adminGymPage = 1;
        renderPage();
        const input = $("#admin-gym-search-input");
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      }, 250);
    }
    if (ev.target.matches("#admin-coupon-search-input")) {
      clearTimeout(searchTimeout);
      const val = ev.target.value;
      searchTimeout = setTimeout(() => {
        state.adminCouponSearch = val;
        renderPage();
        const input = $("#admin-coupon-search-input");
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      }, 250);
    }
  });
}

initSuperAdminEvents();

// ─────────────────────────────────────────────
// QR Attendance 3-Steps Animated Section
// ─────────────────────────────────────────────
let __kioskShowcaseCleanup = null;
function initTvKioskShowcase() {
  if (typeof __kioskShowcaseCleanup === "function") {
    __kioskShowcaseCleanup();
    __kioskShowcaseCleanup = null;
  }
  const section = document.getElementById("tv-checkin");
  if (!section) return;

  const $id = (id) => document.getElementById(id);
  const PERIOD = 30;
  let left = PERIOD;
  let cancelled = false;
  const timers = [];

  function drawQR() {
    const el = $id("kiosk-qr");
    if (!el) return;
    const demoUrl = "https://gymledger.online/c/iron-pulse?t=" + Math.random().toString(36).slice(2, 10);
    if (window.GymLedgerQRCode) {
      try {
        const q = new window.GymLedgerQRCode(-1, 1);
        q.addData(demoUrl);
        q.make();
        const n = q.getModuleCount();
        let rects = "";
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (q.isDark(r, c)) {
              rects += `<rect x="${c}" y="${r}" width="1.03" height="1.03" fill="#000"/>`;
            }
          }
        }
        el.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-label="Demo Check-In QR">${rects}</svg>`;
      } catch (_) {}
    }
  }

  function tick() {
    if (cancelled) return;
    const clk = $id("kiosk-clk");
    const cd = $id("kiosk-cd");
    const arc = $id("kiosk-arc");
    if (!clk || !cd || !arc) return;
    const d = new Date();
    clk.textContent = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    left--;
    if (left <= 0) {
      left = PERIOD;
      drawQR();
    }
    cd.textContent = left + "s";
    arc.style.strokeDashoffset = String(308 * (1 - left / PERIOD));
  }

  drawQR();
  tick();
  const intervalId = setInterval(tick, 1000);

  const M = [
    { n: "Karan Sharma", p: "Quarterly · 32 days left", c: "ok", b: "✓ Check-in confirmed", i: "KS" },
    { n: "Priya Singh", p: "Monthly · expires in 3 days", c: "warn", b: "! Renew soon", i: "PS" },
    { n: "Rahul Verma", p: "Membership expired on 20 Nov", c: "bad", b: "✕ Not checked in", i: "RV", x: "Please renew at the front desk" },
    { n: "Anjali Gupta", p: "Annual · 214 days left", c: "ok", b: "✓ Check-in confirmed", i: "AG" }
  ];
  let recent = ["Rahul V. · 2 min ago", "Priya S. · 6 min ago"];
  let count = 48;
  let k = 0;

  function updateRecent() {
    const recEl = $id("kiosk-rec");
    if (recEl) recEl.textContent = "Recent: " + recent.slice(0, 2).join("  ·  ");
  }
  updateRecent();

  const wait = (ms) => new Promise((resolve) => {
    const tid = setTimeout(resolve, ms);
    timers.push(tid);
  });

  const showPane = (showId, hideId) => {
    $id(showId)?.classList.remove("kiosk-hide");
    $id(hideId)?.classList.add("kiosk-hide");
  };

  const setPhoneStep = (step) => {
    ["kiosk-s1", "kiosk-s2", "kiosk-s3"].forEach((id, idx) => {
      const el = $id(id);
      if (el) el.style.opacity = idx + 1 === step ? "1" : "0";
    });
  };

  async function loop() {
    while (!cancelled) {
      setPhoneStep(1);
      await wait(5500);
      if (cancelled) break;
      $id("kiosk-ph")?.classList.add("kiosk-scan");
      await wait(900);
      if (cancelled) break;
      setPhoneStep(2);
      await wait(1400);
      if (cancelled) break;

      const m = M[k++ % M.length];
      const resin = $id("kiosk-resin");
      if (resin) {
        resin.innerHTML = `<span class="kiosk-badge kiosk-${m.c}">${esc(m.b)}</span><div class="kiosk-av kiosk-${m.c}"><i>${esc(m.i)}</i></div><h3>${m.c === "bad" ? esc(m.n) : "Welcome, " + esc(m.n.split(" ")[0]) + "!"}</h3><p>${esc(m.p)}</p>${m.x ? `<p class="kiosk-${m.c}">${esc(m.x)}</p>` : ""}`;
      }
      setPhoneStep(3);
      showPane("kiosk-res", "kiosk-idle");
      if (m.c !== "bad") {
        count++;
        const cntEl = $id("kiosk-cnt");
        if (cntEl) cntEl.textContent = String(count);
        recent.unshift(m.n.split(" ")[0] + " " + m.n.split(" ")[1][0] + ". · just now");
        recent = recent.slice(0, 3);
        updateRecent();
      }
      await wait(4000);
      if (cancelled) break;
      showPane("kiosk-idle", "kiosk-res");
      $id("kiosk-ph")?.classList.remove("kiosk-scan");
    }
  }
  loop();

  __kioskShowcaseCleanup = () => {
    cancelled = true;
    clearInterval(intervalId);
    while (timers.length) {
      clearTimeout(timers.pop());
    }
  };
}

function initQrStepsSection() {
  const section = document.getElementById("qr-attendance");
  if (!section) return;

  // ── Tiny pure-JS QR builder (no CDN, no npm, demo data only) ──────────────
  // Generates a minimal 21×21 version-1 QR SVG adequate for a visual demo.
  // Data: "GL-0148|aman"
  function buildDemoQrSvg() {
    // Pre-computed module matrix for QR "GL-0148|aman" (version 1, M error correction)
    // 1 = dark, 0 = light
    const M = [
      [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1,0,0,1,1,1,0,0,1,0,0,0,0,0,1],
      [1,0,1,1,1,0,1,0,1,0,0,0,1,0,1,0,1,1,1,0,1],
      [1,0,1,1,1,0,1,0,0,1,0,1,0,0,1,0,1,1,1,0,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,1,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1],
      [0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0],
      [1,1,0,1,1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0],
      [0,0,1,0,1,0,0,1,1,0,1,0,0,1,0,1,0,1,1,0,1],
      [1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,0,1,0,1,1,0],
      [0,1,0,1,0,0,0,0,1,0,1,0,0,1,0,1,0,1,0,0,1],
      [1,0,1,0,1,0,1,1,0,0,1,1,0,0,1,0,1,0,1,0,1],
      [0,0,0,0,0,0,0,0,1,1,0,0,1,0,0,1,1,0,0,1,0],
      [1,1,1,1,1,1,1,0,0,1,1,0,1,1,0,0,1,0,0,1,1],
      [1,0,0,0,0,0,1,0,1,0,0,1,0,0,1,1,0,1,0,0,1],
      [1,0,1,1,1,0,1,0,0,1,0,0,1,0,0,1,1,0,1,0,0],
      [1,0,1,1,1,0,1,0,1,0,1,1,0,1,0,0,1,0,1,1,0],
      [1,0,1,1,1,0,1,0,0,0,1,0,1,0,0,1,0,1,0,0,1],
      [1,0,0,0,0,0,1,0,1,1,0,1,0,0,1,0,0,0,1,1,0],
      [1,1,1,1,1,1,1,0,0,1,0,0,1,1,0,1,0,1,0,0,1],
    ];
    const cell = 3, size = 21 * cell;
    let rects = "";
    for (let r = 0; r < 21; r++) {
      for (let c = 0; c < 21; c++) {
        if (M[r][c]) {
          rects += `<rect x="${c*cell}" y="${r*cell}" width="${cell}" height="${cell}"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" fill="#000"><rect width="${size}" height="${size}" fill="#fff"/>${rects}</svg>`;
  }

  // Inject QR into both pass card and scanner frame
  const qrSvg = buildDemoQrSvg();
  const q2 = document.getElementById("qrs-q2");
  const q3 = document.getElementById("qrs-q3");
  if (q2) q2.innerHTML = qrSvg;
  if (q3) q3.innerHTML = qrSvg;

  // ── Respect prefers-reduced-motion ────────────────────────────────────────
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Show a static final state: all 3 cards lit, bar full, results visible
    ["qrs-s1","qrs-s2","qrs-s3"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add("qrs-on");
    });
    const bar = document.getElementById("qrs-bar");
    if (bar) bar.style.width = "100%";
    const t1 = document.getElementById("qrs-t1"); if (t1) t1.textContent = "Aman Khanna";
    const t2 = document.getElementById("qrs-t2"); if (t2) t2.textContent = "98765 43210";
    const t3 = document.getElementById("qrs-t3"); if (t3) t3.textContent = "Quarterly · ₹2,400";
    const m1 = document.getElementById("qrs-m1"); if (m1) m1.classList.add("qrs-show");
    const wa = document.getElementById("qrs-wa"); if (wa) wa.classList.add("qrs-show");
    const tk = document.getElementById("qrs-tk"); if (tk) { tk.textContent = "✓✓ Delivered"; tk.classList.add("qrs-deliv"); }
    const out = document.getElementById("qrs-out");
    if (out) {
      out.className = "qrs-out qrs-ok qrs-show";
      out.innerHTML = "<b>✓ Checked in · 6:42 AM</b><span>Aman Khanna · 82 days left</span>";
    }
    return; // No loop for reduced-motion
  }

  // ── Loop state ─────────────────────────────────────────────────────────────
  let loopCancelled = false;
  let loopPaused = false;
  let outIndex = 0;
  const OUT_STATES = [
    { cls: "qrs-ok",  a: "✓ Checked in · 6:42 AM",   b: "Aman Khanna · 82 days left" },
    { cls: "qrs-bl",  a: "↩ Checked out · 7:58 AM",   b: "Workout time: 1h 16m" },
    { cls: "qrs-bad", a: "✕ Pass expired",             b: "Entry blocked · ask member to renew" },
  ];

  function wait(ms) {
    return new Promise(resolve => {
      const timer = setTimeout(resolve, ms);
      // Store so cleanup can reach it — simple approach: just rely on cancelled flag
      void timer;
    });
  }

  function g(id) { return document.getElementById(id); }

  function setActive(n) {
    [1, 2, 3].forEach(i => {
      const el = g("qrs-s" + i);
      if (el) el.classList.toggle("qrs-on", i === n);
    });
    const bar = g("qrs-bar");
    if (bar) bar.style.width = (n * 33.3) + "%";
  }

  async function typeText(id, txt) {
    const el = g(id);
    if (!el) return;
    el.classList.add("qrs-cur");
    for (let i = 1; i <= txt.length; i++) {
      if (loopCancelled) return;
      while (loopPaused && !loopCancelled) await wait(200);
      el.textContent = txt.slice(0, i);
      await wait(60);
    }
    el.classList.remove("qrs-cur");
  }

  async function loop() {
    while (!loopCancelled) {
      // Reset all state
      ["qrs-t1","qrs-t2","qrs-t3"].forEach(id => { const e = g(id); if (e) { e.textContent = ""; e.classList.remove("qrs-cur"); } });
      const m1 = g("qrs-m1"); if (m1) m1.classList.remove("qrs-show");
      const wa = g("qrs-wa"); if (wa) wa.classList.remove("qrs-show");
      const tk = g("qrs-tk"); if (tk) { tk.classList.remove("qrs-deliv"); tk.textContent = "✓ Sent"; }
      const out = g("qrs-out"); if (out) { out.classList.remove("qrs-show"); out.className = "qrs-out"; }
      const lb = g("qrs-lb"); if (lb) lb.innerHTML = "Hold the pass<br>near the scanner";

      // — Step 1 —
      setActive(1);
      await typeText("qrs-t1", "Aman Khanna");  if (loopCancelled) return;
      await typeText("qrs-t2", "98765 43210");   if (loopCancelled) return;
      await typeText("qrs-t3", "Quarterly · ₹2,400"); if (loopCancelled) return;
      await wait(300); if (loopCancelled) return;
      const btn = g("qrs-b1");
      if (btn) { btn.classList.add("qrs-press"); await wait(250); btn.classList.remove("qrs-press"); }
      if (m1) m1.classList.add("qrs-show");
      await wait(1800); if (loopCancelled) return;

      // — Step 2 —
      setActive(2);
      while (loopPaused && !loopCancelled) await wait(200);
      await wait(400); if (loopCancelled) return;
      if (wa) wa.classList.add("qrs-show");
      await wait(900); if (loopCancelled) return;
      if (tk) { tk.textContent = "✓✓ Delivered"; tk.classList.add("qrs-deliv"); }
      await wait(2600); if (loopCancelled) return;

      // — Step 3 —
      setActive(3);
      while (loopPaused && !loopCancelled) await wait(200);
      await wait(1800); if (loopCancelled) return;
      const o = OUT_STATES[outIndex % 3]; outIndex++;
      if (out) {
        out.className = "qrs-out " + o.cls;
        out.innerHTML = `<b>${o.a}</b><span>${o.b}</span>`;
        if (lb) lb.textContent = "Scanned";
        // Next frame to trigger transition
        requestAnimationFrame(() => { if (!loopCancelled && out) out.classList.add("qrs-show"); });
      }
      await wait(3600); if (loopCancelled) return;
    }
  }

  // ── Pause when off-screen (IntersectionObserver) ───────────────────────────
  const observer = new IntersectionObserver(entries => {
    loopPaused = !entries[0].isIntersecting;
  }, { threshold: 0.1 });
  observer.observe(section);

  // ── Pause when tab hidden ──────────────────────────────────────────────────
  function onVisChange() { loopPaused = document.hidden; }
  document.addEventListener("visibilitychange", onVisChange);

  // ── Start the loop ─────────────────────────────────────────────────────────
  loop();

  // ── Cleanup when section is removed from DOM (MutationObserver) ───────────
  const mo = new MutationObserver(() => {
    if (!document.getElementById("qr-attendance")) {
      loopCancelled = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

// Boot authentication check
checkAuth().catch(() => {});

// ===== GL3D SUB START: Subscription Client Hooks & GLSub API =====
(function() {
  function getSubBanner() { return document.getElementById('gl-sub-banner'); }
  function getSubBannerText() { return document.getElementById('gl-sub-banner-t'); }
  function getSubLock() { return document.getElementById('gl-sub-lock'); }
  function getSubCount() { return document.getElementById('gl-sub-n'); }
  function getSubOwnerRow() { return document.getElementById('gl-sub-owner'); }
  function getSubLockPrompt() { return document.getElementById('gl-sub-lp'); }
  function getSubExportLink() { return document.getElementById('gl-sub-exp'); }

  function banner(cls, txt) {
    const ban = getSubBanner();
    const bt = getSubBannerText();
    if (!ban || !bt) return;
    ban.className = 'gl-sub-banner ' + cls;
    bt.textContent = txt;
    ban.hidden = false;
    ban.style.display = 'flex';
  }

  window.GLSub = {
    showTrial: function(d) {
      const ban = getSubBanner();
      const lock = getSubLock();
      if (lock) {
        lock.style.display = 'none';
        lock.classList.remove('on');
      }
      if (!ban) return;
      if (d <= 7) {
        banner(d <= 2 ? 'bad' : 'warn', 'Free trial: ' + d + (d === 1 ? ' day' : ' days') + ' left.');
        ban.style.display = 'flex';
        ban.hidden = false;
      } else {
        ban.hidden = true;
        ban.style.display = 'none';
      }
    },
    showPastDue: function(d) {
      const lock = getSubLock();
      if (lock) {
        lock.style.display = 'none';
        lock.classList.remove('on');
      }
      banner('bad', 'Payment failed. Everything stays on for ' + d + (d === 1 ? ' more day.' : ' more days.'));
    },
    showExpired: function(o) {
      o = o || {};
      const lock = getSubLock();
      const n = getSubCount();
      const own = getSubOwnerRow();
      const lp = getSubLockPrompt();
      const exp = getSubExportLink();
      if (!lock) return;
      if (n) n.textContent = (o.members || 0).toLocaleString('en-IN');
      if (o.isOwner === false) {
        if (own) own.hidden = true;
        if (lp) lp.textContent = 'The subscription has ended. Please ask the gym owner to renew.';
      }
      if (o.exportUrl && exp) {
        exp.href = o.exportUrl;
        exp.hidden = false;
      }
      lock.style.display = 'grid';
      lock.classList.add('on');
    }
  };

  // Delegated click for plan subscription buttons
  document.addEventListener('click', function(e) {
    const b = e.target.closest('[data-gl-plan]');
    if (b) {
      e.preventDefault();
      const plan = b.getAttribute('data-gl-plan') || 'pro';
      document.dispatchEvent(new CustomEvent('gl-subscribe', { detail: { plan: plan } }));
    }
  });

  // Navigate logged-in owners to Subscription page from trial/expired banners
  document.addEventListener('click', function(e) {
    const subTrigger = e.target.closest('[data-action="open-subscription-pricing"]');
    if (subTrigger) {
      e.preventDefault();
      if (state.user) {
        state.page = 'subscription';
        renderPage();
      } else {
        window.location.href = '/#pricing';
      }
      return;
    }

    const navPricing = e.target.closest('[data-nav-pricing]');
    if (navPricing) {
      e.preventDefault();
      const mobilePanel = document.getElementById('site-mobile-panel');
      if (mobilePanel && mobilePanel.classList.contains('open')) {
        if (typeof closeMobileMenu === 'function') closeMobileMenu();
      }
      state.page = 'pricing';
      window.history.pushState(null, '', '/pricing');
      render();
      window.scrollTo(0, 0);
    }
  });

  // Wire Cashfree subscribe handler
  document.addEventListener('gl-subscribe', async function(e) {
    const plan = (e.detail && e.detail.plan) ? e.detail.plan : 'monthly';

    // 1. If visitor is logged out, remember chosen plan and redirect to login/signup
    if (!state.user) {
      try {
        sessionStorage.setItem('gl_chosen_plan', plan);
      } catch {}
      window.location.href = '/login';
      return;
    }

    // 2. Only gym owners can subscribe
    if (state.user.role === 'receptionist' || state.user.role === 'staff') {
      alert('Only gym owners can manage the subscription plan. Please ask the gym owner to log in.');
      return;
    }

    // 3. Initiate Cashfree checkout
    try {
      const res = await api('/api/subscription/create-session', {
        method: 'POST',
        body: JSON.stringify({ plan: plan })
      });

      if (!res.ok) {
        alert(res.error || 'Failed to initialize subscription payment.');
        return;
      }

      if (res.payment_session_id) {
        const isProd = res.environment === 'production';
        const startCheckout = function() {
          if (window.Cashfree) {
            const cf = window.Cashfree({ mode: isProd ? 'production' : 'sandbox' });
            cf.checkout({ paymentSessionId: res.payment_session_id, redirectTarget: '_modal' })
              .then(function(result) {
                if (result && result.error) {
                  console.log("Cashfree checkout status/closed:", result.error);
                  if (result.error.message && result.error.message !== "User closed the popup") {
                    if (typeof toast === "function") toast("Payment issue: " + result.error.message, true);
                    else alert("Payment issue: " + result.error.message);
                  }
                }
                if (result && result.paymentDetails) {
                  if (typeof toast === "function") toast("Payment received! Updating subscription...", false);
                  setTimeout(() => window.location.reload(), 1500);
                }
              }).catch(function(err) {
                console.warn("Cashfree checkout error:", err);
              });
          }
        };

        if (window.Cashfree) {
          startCheckout();
        } else {
          const s = document.createElement('script');
          s.src = isProd ? 'https://sdk.cashfree.com/js/v3/cashfree.js' : 'https://sdk.cashfree.com/js/v3/cashfree.js';
          s.onload = startCheckout;
          document.head.appendChild(s);
        }
      } else {
        alert(`[${(res.environment || 'sandbox').toUpperCase()}] Payment session created for ${plan.toUpperCase()} plan (₹${res.amount}).\nOrder ID: ${res.order_id}\n\n${res.message || 'Payment will be activated once Cashfree credentials are set in environment.'}`);
      }
    } catch (err) {
      alert('Subscription error: ' + (err.message || 'Please check your connection and try again.'));
    }
  });
})();
// ===== GL3D SUB END =====



// Avatar Dropdown & Copy Account ID logic
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (target) {
    if (target.dataset.action === "toggle-avatar-dropdown") {
      e.preventDefault();
      e.stopPropagation();
      const dd = document.getElementById("gl-avatar-dropdown");
      const btn = document.getElementById("gl-avatar-btn");
      if (dd) {
        const isHidden = dd.hidden;
        dd.hidden = !isHidden;
        if (btn) btn.setAttribute("aria-expanded", String(isHidden));
      }
      return;
    }

    if (target.dataset.action === "copy-account-id") {
      e.preventDefault();
      e.stopPropagation();
      const idToCopy = target.dataset.copy || "";
      if (idToCopy && navigator.clipboard) {
        navigator.clipboard.writeText(idToCopy).then(() => {
          const feedback = document.getElementById("gl-copy-feedback");
          if (feedback) {
            feedback.textContent = t("profile.copied", "Copied!");
            feedback.style.color = "#7dff00";
            setTimeout(() => {
              feedback.textContent = t("profile.copy", "Copy");
              feedback.style.color = "";
            }, 2000);
          }
        }).catch(() => {});
      }
      return;
    }
  }

  // Click outside to close avatar dropdown
  const dropdown = document.getElementById("gl-avatar-dropdown");
  const avatarWrap = e.target.closest(".gl-avatar-wrap");
  if (dropdown && !dropdown.hidden && !avatarWrap) {
    dropdown.hidden = true;
    const btn = document.getElementById("gl-avatar-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
});

// Escape key to close avatar dropdown & gooey quick stats menu
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const dropdown = document.getElementById("gl-avatar-dropdown");
    if (dropdown && !dropdown.hidden) {
      dropdown.hidden = true;
      const btn = document.getElementById("gl-avatar-btn");
      if (btn) {
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    }
    const gooeyWrap = document.getElementById("gl-gooey-menu-wrap");
    if (gooeyWrap && gooeyWrap.classList.contains("is-open")) {
      gooeyWrap.classList.remove("is-open");
      document.getElementById("gl-gooey-toggle-btn")?.setAttribute("aria-expanded", "false");
    }
  }
});

// Floating Gooey Quick Stats Menu interactions (hover + click/tap + click-outside)
document.addEventListener("mouseover", (e) => {
  const wrap = e.target.closest("#gl-gooey-menu-wrap");
  if (!wrap || (e.relatedTarget && wrap.contains(e.relatedTarget))) return;
  wrap.classList.add("is-open");
  document.getElementById("gl-gooey-toggle-btn")?.setAttribute("aria-expanded", "true");
});

document.addEventListener("mouseout", (e) => {
  const wrap = e.target.closest("#gl-gooey-menu-wrap");
  if (!wrap || (e.relatedTarget && wrap.contains(e.relatedTarget))) return;
  wrap.classList.remove("is-open");
  document.getElementById("gl-gooey-toggle-btn")?.setAttribute("aria-expanded", "false");
});

document.addEventListener("click", (e) => {
  const toggleBtn = e.target.closest("#gl-gooey-toggle-btn");
  const wrap = document.getElementById("gl-gooey-menu-wrap");
  if (!wrap) return;
  if (toggleBtn) {
    const nextOpen = !wrap.classList.contains("is-open");
    wrap.classList.toggle("is-open", nextOpen);
    toggleBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    return;
  }
  if (!wrap.contains(e.target) && wrap.classList.contains("is-open")) {
    wrap.classList.remove("is-open");
    document.getElementById("gl-gooey-toggle-btn")?.setAttribute("aria-expanded", "false");
  }
});

// Reusable 6-digit split OTP input (InputOtp9 style)
function renderSplitOtpField({ id, name, label = "Enter 6 digit OTP", required = true } = {}) {
  const safeId = esc(id || "otp-code");
  const safeName = esc(name || id || "otpCode");
  const slotHtml = (i) =>
    `<input type="text" inputmode="numeric" pattern="[0-9]" maxlength="1" class="gl-otp-slot" data-otp-slot="${i}" ${i === 0 ? `id="${safeId}-slot-0" autocomplete="one-time-code"` : ""} aria-label="Digit ${i + 1} of 6" />`;
  return `
    <div class="gl-otp-wrap" data-otp-root>
      <label class="gl-otp-label" for="${safeId}-slot-0">${esc(label)}</label>
      <input type="hidden" id="${safeId}" name="${safeName}" value="" ${required ? 'data-otp-required="true"' : ""} />
      <div class="gl-otp-row" role="group" aria-label="${esc(label)}">
        <div class="gl-otp-group">${[0, 1, 2].map(slotHtml).join("")}</div>
        <span class="gl-otp-sep" aria-hidden="true">—</span>
        <div class="gl-otp-group">${[3, 4, 5].map(slotHtml).join("")}</div>
      </div>
    </div>
  `;
}

function initSplitOtpField(container, { autoFocus = true, onComplete } = {}) {
  if (!container) return null;
  const root = container.matches("[data-otp-root]") ? container : container.querySelector("[data-otp-root]");
  if (!root) return null;
  const hidden = root.querySelector('input[type="hidden"]');
  const slots = Array.from(root.querySelectorAll(".gl-otp-slot"));
  if (!hidden || slots.length !== 6) return null;

  const sync = () => {
    hidden.value = slots.map((s) => s.value).join("");
    hidden.dispatchEvent(new Event("input", { bubbles: true }));
    if (hidden.value.length === 6 && typeof onComplete === "function") {
      onComplete(hidden.value);
    }
  };

  slots.forEach((slot, idx) => {
    slot.addEventListener("focus", () => {
      slot.dataset.active = "true";
      slot.select();
    });
    slot.addEventListener("blur", () => {
      delete slot.dataset.active;
    });
    slot.addEventListener("input", () => {
      const digits = slot.value.replace(/\D/g, "");
      if (!digits) {
        slot.value = "";
        sync();
        return;
      }
      if (digits.length > 1) {
        for (let offset = 0; offset < digits.length && idx + offset < 6; offset++) {
          slots[idx + offset].value = digits[offset];
        }
        const nextIdx = Math.min(idx + digits.length, 5);
        slots[nextIdx].focus();
        sync();
        return;
      }
      slot.value = digits;
      if (idx < 5) slots[idx + 1].focus();
      sync();
    });
    slot.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        if (slot.value) {
          slot.value = "";
          sync();
          e.preventDefault();
        } else if (idx > 0) {
          slots[idx - 1].value = "";
          slots[idx - 1].focus();
          sync();
          e.preventDefault();
        }
      } else if (e.key === "ArrowLeft" && idx > 0) {
        slots[idx - 1].focus();
        e.preventDefault();
      } else if (e.key === "ArrowRight" && idx < 5) {
        slots[idx + 1].focus();
        e.preventDefault();
      }
    });
    slot.addEventListener("paste", (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!pasted) return;
      for (let i = 0; i < 6; i++) {
        slots[i].value = pasted[i] || "";
      }
      const focusIdx = Math.min(pasted.length, 5);
      slots[focusIdx].focus();
      sync();
    });
  });

  if (autoFocus) {
    setTimeout(() => slots[0]?.focus(), 20);
  }
  return { root, hidden, slots, focus: () => slots[0]?.focus() };
}

// 404 / Error Page Renderer (matches gymledger-404.html)
const DEFAULT_ERROR_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Knowledge hub", href: "/blog" }
];

let _errorPageActionHandlers = {};
function renderErrorPage({
  code = "404",
  title = "This rep didn't count",
  description = "The page you're looking for doesn't exist or has moved. Head back to the gym floor and try again.",
  action = { label: "Go back home", href: "/" },
  secondaryAction = { label: "Contact support", href: "/contact" },
  links = DEFAULT_ERROR_LINKS
} = {}) {
  const codeStr = String(code || "404").trim();
  const is404 = codeStr === "404";
  const homeIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.49a1 1 0 0 1 .386-.79l8-6.222a1 1 0 0 1 1.228 0l8 6.222a1 1 0 0 1 .386.79V20zm-10-7v6h2v-6h-2z"/></svg>`;

  const svgMarkup = is404
    ? `<svg class="gl-404-code" viewBox="0 0 800 300" aria-hidden="true">
        <text class="gl-404-num" x="165" y="152" text-anchor="middle" dominant-baseline="middle">4</text>
        <text class="gl-404-num" x="635" y="152" text-anchor="middle" dominant-baseline="middle">4</text>
        <g class="gl-404-plate">
          <circle cx="400" cy="150" r="112" fill="rgba(141,250,4,.08)" stroke="#8dfa04" stroke-width="2" stroke-dasharray="40 20"/>
          <circle cx="400" cy="150" r="84" fill="none" stroke="#8dfa04" stroke-opacity=".5" stroke-width="2"/>
          <circle cx="400" cy="150" r="26" fill="#060906" stroke="#8dfa04" stroke-width="2"/>
          <text x="400" y="62" text-anchor="middle" font-family="inherit" font-weight="800" font-size="15" fill="#8dfa04" fill-opacity=".8">GYMLEDGER</text>
          <text x="400" y="248" text-anchor="middle" font-family="inherit" font-weight="800" font-size="15" fill="#8dfa04" fill-opacity=".8">20 KG</text>
        </g>
      </svg>`
    : `<svg class="gl-404-code" viewBox="0 0 800 300" aria-hidden="true">
        <text class="gl-404-num" x="400" y="152" text-anchor="middle" dominant-baseline="middle">${esc(codeStr)}</text>
      </svg>`;

  _errorPageActionHandlers = {
    primary: typeof action?.onClick === "function" ? action.onClick : null,
    secondary: typeof secondaryAction?.onClick === "function" ? secondaryAction.onClick : null
  };

  const primaryBtn = action
    ? (action.onClick && !action.href
      ? `<button type="button" class="gl-404-pri" id="gl-404-primary-btn">${esc(action.label || "Go back home")}${homeIconSvg}</button>`
      : `<a class="gl-404-pri" id="gl-404-primary-btn" href="${esc(safeHttpUrl(action.href) || action.href || "/")}">${esc(action.label || "Go back home")}${homeIconSvg}</a>`)
    : "";

  const secondaryBtn = secondaryAction
    ? (secondaryAction.onClick && !secondaryAction.href
      ? `<button type="button" class="gl-404-sec-btn" id="gl-404-secondary-btn">${esc(secondaryAction.label || "Contact support")}</button>`
      : `<a class="gl-404-sec-btn" id="gl-404-secondary-btn" href="${esc(safeHttpUrl(secondaryAction.href) || secondaryAction.href || "/contact")}">${esc(secondaryAction.label || "Contact support")}</a>`)
    : "";

  const linksHtml = Array.isArray(links) && links.length
    ? `<nav class="gl-404-links" aria-label="Helpful links">${links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</nav>`
    : "";

  return `
    <div class="gl-404-grid" aria-hidden="true"></div>
    <main class="gl-404-main">
      <section class="gl-404-sec" aria-labelledby="gl-404-title">
        ${svgMarkup}
        <div class="gl-404-brand">Gym<b>Ledger</b></div>
        <h1 id="gl-404-title">${esc(title)}</h1>
        <p>${esc(description)}</p>
        <div class="gl-404-btns">${primaryBtn}${secondaryBtn}</div>
        ${linksHtml}
      </section>
    </main>
  `;
}

function initErrorPageActions() {
  if (_errorPageActionHandlers.primary) {
    document.getElementById("gl-404-primary-btn")?.addEventListener("click", (e) => {
      e.preventDefault();
      _errorPageActionHandlers.primary(e);
    });
  }
  if (_errorPageActionHandlers.secondary) {
    document.getElementById("gl-404-secondary-btn")?.addEventListener("click", (e) => {
      e.preventDefault();
      _errorPageActionHandlers.secondary(e);
    });
  }
}

function initSvgDustScroll() {
  const main = document.getElementById("main-content");
  if (!main) return;

  const targets = Array.from(main.querySelectorAll(
    "section:not(#home) h2, .gl3d-stats, .mc-cd, .qrs-card, .tv-feature-card"
  ));
  if (!targets.length) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof IntersectionObserver === "undefined") {
    targets.forEach((el) => {
      el.classList.add("gl-dust", "is-settled");
      el.style.filter = "none";
    });
    return;
  }

  document.getElementById("gl-dust-svg-defs")?.remove();
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.id = "gl-dust-svg-defs";
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";

  const items = targets.map((el, idx) => {
    const filterId = `gl-dust-f-${idx}`;
    const filter = document.createElementNS(svgNS, "filter");
    filter.id = filterId;
    filter.setAttribute("x", "-10%");
    filter.setAttribute("y", "-10%");
    filter.setAttribute("width", "120%");
    filter.setAttribute("height", "120%");

    const turb = document.createElementNS(svgNS, "feTurbulence");
    turb.setAttribute("type", "fractalNoise");
    turb.setAttribute("baseFrequency", "0.045");
    turb.setAttribute("numOctaves", "2");
    turb.setAttribute("result", "noise");

    const disp = document.createElementNS(svgNS, "feDisplacementMap");
    disp.setAttribute("in", "SourceGraphic");
    disp.setAttribute("in2", "noise");
    disp.setAttribute("scale", "44");
    disp.setAttribute("xChannelSelector", "R");
    disp.setAttribute("yChannelSelector", "G");

    filter.appendChild(turb);
    filter.appendChild(disp);
    svg.appendChild(filter);

    el.classList.add("gl-dust");
    el.style.filter = `url(#${filterId})`;
    return { el, disp, filterId, scale: 44, visible: false, entered: false };
  });

  document.body.appendChild(svg);

  let rafId = null;
  let lastScrollY = window.scrollY;
  let scrollBoost = 0;

  const tick = () => {
    let anyActive = false;
    scrollBoost *= 0.85;
    if (scrollBoost < 0.2) scrollBoost = 0;

    for (const item of items) {
      if (!item.entered) continue;
      const targetScale = item.visible ? scrollBoost : 0;
      item.scale += (targetScale - item.scale) * 0.14;
      if (Math.abs(item.scale - targetScale) > 0.25) {
        item.disp.setAttribute("scale", item.scale.toFixed(1));
        item.el.style.filter = `url(#${item.filterId})`;
        anyActive = true;
      } else {
        item.scale = targetScale;
        item.disp.setAttribute("scale", "0");
        if (targetScale === 0) {
          item.el.style.filter = "none";
        }
      }
    }

    if (anyActive || scrollBoost > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const kick = () => {
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  const onScroll = () => {
    const dy = Math.abs(window.scrollY - lastScrollY);
    lastScrollY = window.scrollY;
    if (dy > 1) {
      scrollBoost = Math.min(28, Math.max(scrollBoost, dy * 0.45));
      kick();
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const item = items.find((x) => x.el === entry.target);
      if (!item) return;
      item.visible = entry.isIntersecting;
      if (entry.isIntersecting && !item.entered) {
        item.entered = true;
        item.el.classList.add("is-settled");
        kick();
      }
    });
  }, { threshold: 0.12 });

  items.forEach((item) => io.observe(item.el));

  const mo = new MutationObserver(() => {
    if (!document.body.contains(main)) {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      svg.remove();
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
}
