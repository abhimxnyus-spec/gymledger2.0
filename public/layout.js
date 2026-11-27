// All new pages must use this Layout.

/**
 * GymLedger Shared Layout Component
 * Defines canonical Logo, Header, and Footer used across all GymLedger pages:
 * Landing, /contact, /features, /faq, /pricing, dashboard shell, /kiosk, /checkin,
 * and any new pages.
 */

function renderSharedLogo(options = {}) {
  const {
    href = "/",
    ariaLabel = "GymLedger logo",
    className = "brand",
    badge = "",
    width = 160,
    height = 42,
    dataAction = "home"
  } = options;
  const actionAttr = dataAction ? ` data-action="${dataAction}"` : "";
  const badgeHtml = badge ? `<span class="brand-badge">${badge}</span>` : "";
  return `<a class="${className}" href="${href}"${actionAttr} aria-label="${ariaLabel}"><picture class="brand-picture"><source media="(max-width: 480px)" srcset="/logo-mark.webp" type="image/webp"><source media="(max-width: 480px)" srcset="/logo-mark.png" type="image/png"><source srcset="/logo.webp" type="image/webp"><img src="/logo.png" alt="GymLedger logo" class="brand-logo" width="${width}" height="${height}" loading="eager" decoding="async"></picture>${badgeHtml}</a>`;
}

function renderSharedHeader(options = {}) {
  const {
    currentPage = "",
    user = null,
    badge = "",
    showAuth = true
  } = options;

  const isHome = currentPage === "home" || currentPage === "" || currentPage === "/";
  const navHref = (anchor) => (isHome || !user) ? anchor : ('/' + anchor);

  const isProduct = ["features", "how-it-works", "qr-attendance", "tv-checkin", "check-membership"].includes(currentPage);
  const isPricing = currentPage === "pricing";
  const isGyms = currentPage === "gyms" || currentPage === "directory";
  const isAbout = currentPage === "about";
  const isContact = currentPage === "contact";
  const isFaq = currentPage === "faq";
  const isBlog = currentPage === "blog" || currentPage.startsWith("blog");

  return `
    <a href="#main-content" class="skip-to-content" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;z-index:9999;">Skip to content</a>
    <header class="site-header" id="site-header" role="banner">
      <div class="site-header-inner">
        <!-- LEFT: Canonical Logo -->
        <div class="site-header-logo-wrap">
          ${renderSharedLogo({ badge })}
        </div>

        <!-- RIGHT: Navigation & Actions grouped on the right -->
        <div class="site-header-right">
          <nav class="site-nav" aria-label="Main Navigation">
            <!-- Product dropdown -->
            <div class="site-nav-more-wrap">
              <button class="site-nav-more-btn${isProduct ? ' active' : ''}" id="site-nav-product-btn"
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
                <a class="site-nav-more-item${currentPage === 'features' ? ' current' : ''}" href="/features" role="menuitem" tabindex="-1">
                  <span class="more-item-title">Features Overview</span>
                  <span class="more-item-desc">Complete platform capabilities</span>
                </a>
              </div>
            </div>

            <a href="/pricing" class="site-nav-link${isPricing ? ' active' : ''}" data-nav-pricing>Pricing</a>
            <a href="/gyms" class="site-nav-link${isGyms ? ' active' : ''}" data-action="gyms">Directory</a>

            <!-- Resources dropdown -->
            <div class="site-nav-more-wrap">
              <button class="site-nav-more-btn${(isFaq || isBlog || isAbout || isContact) ? ' active' : ''}" id="site-nav-more-btn"
                aria-haspopup="menu" aria-expanded="false" aria-controls="site-nav-more-panel"
                type="button">
                Resources <span class="more-chevron" aria-hidden="true">▾</span>
              </button>
              <div class="site-nav-more-panel" id="site-nav-more-panel" role="menu" aria-label="Resources navigation">
                <a class="site-nav-more-item${isFaq ? ' current' : ''}" href="/faq" role="menuitem" tabindex="-1">
                  <span class="more-item-title">FAQ</span>
                  <span class="more-item-desc">Common questions answered</span>
                </a>
                <a class="site-nav-more-item${isBlog ? ' current' : ''}" href="/blog" role="menuitem" tabindex="-1">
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

          ${showAuth ? `
            <div class="site-header-actions" style="display:flex;align-items:center;gap:10px;">
              ${user ? `
                <a href="/#dashboard" class="btn btn-primary site-login-btn" data-action="dashboard">Workspace ↗</a>
              ` : `
                <a href="/login" class="site-login-ghost" data-action="login">Owner Login</a>
                <a href="/#request-account" class="btn btn-primary site-nav-trial-btn site-trial-shine" data-action="request-account" data-gl-trial>Start Free Trial ↗</a>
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
          ` : ''}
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
          <a class="mobile-nav-row" href="/features"><span>Features</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="/pricing" data-nav-pricing><span>Pricing</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="/faq"><span>FAQ</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="/gyms" data-action="gyms"><span>Gym Directory</span><span class="mobile-row-arrow">→</span></a>
        </div>
        <div class="mobile-panel-divider"></div>
        <div class="mobile-panel-section">
          <span class="mobile-section-label">MORE</span>
          <a class="mobile-nav-row${isAbout ? ' current' : ''}" href="/about" data-page="about"><span>About</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row${isContact ? ' current' : ''}" href="/contact" data-page="contact"><span>Support</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row${isBlog ? ' current' : ''}" href="/blog"><span>Blog &amp; Guides</span><span class="mobile-row-arrow">→</span></a>
          <a class="mobile-nav-row" href="${navHref('#check-membership')}"><span>Check Membership</span><span class="mobile-row-arrow">→</span></a>
        </div>
        <div class="mobile-panel-footer">
          ${user ? `
            <a href="/#dashboard" class="btn btn-primary mobile-login-btn" data-action="dashboard" style="width:100%;text-align:center;display:block;">Workspace ↗</a>
          ` : `
            <a href="/#request-account" class="btn btn-primary mobile-trial-btn" data-action="request-account" data-gl-trial style="width:100%;margin-bottom:8px;padding:12px;font-size:14px;font-weight:700;text-align:center;display:block;">Start Free Trial ↗</a>
            <a href="/login" class="btn btn-outline mobile-login-btn" data-action="login" style="width:100%;margin-bottom:8px;text-align:center;border:1px solid rgba(125,255,0,0.35);color:#e2ebe3;padding:10px;font-size:13px;display:block;box-sizing:border-box;border-radius:10px;">Owner Login ↗</a>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderSharedFooter(options = {}) {
  const year = new Date().getFullYear();
  return `
    <footer class="site-footer-v2">
      <div class="site-footer-card">
        <div class="site-footer-main">
          <div class="site-footer-left">
            <div class="site-footer-brand-wrap">
              ${renderSharedLogo()}
            </div>

            <div class="site-footer-newsletter">
              <h3 class="site-footer-newsletter-title">Stay in the loop.</h3>
              <form class="site-footer-form" id="footer-newsletter-form" novalidate>
                <input
                  type="email"
                  name="email"
                  class="site-footer-input"
                  placeholder="Enter your email"
                  required
                  aria-label="Email address for GymLedger newsletter"
                />
                <button type="submit" class="site-footer-btn">
                  Subscribe
                </button>
              </form>
              <div id="footer-newsletter-msg" class="site-footer-msg" style="display:none;font-size:12px;margin-top:6px;" role="status"></div>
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
                <li><a href="/faq">FAQ</a></li>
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
          <p class="site-footer-bottom-copyright">© ${year} GymLedger. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `;
}

function wireSharedLayoutInteractions() {
  const hamburger = document.getElementById("site-hamburger");
  const panel = document.getElementById("site-mobile-panel");
  if (hamburger && panel && !hamburger.__bound) {
    hamburger.__bound = true;
    hamburger.addEventListener("click", () => {
      const open = panel.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
    });
    panel.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        panel.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        panel.setAttribute("aria-hidden", "true");
      });
    });
  }

  ['site-nav-product-btn', 'site-nav-more-btn'].forEach(btnId => {
    const btn = document.getElementById(btnId);
    if (!btn || btn.__bound) return;
    btn.__bound = true;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wrap = btn.closest(".site-nav-more-wrap");
      const isOpen = wrap ? wrap.classList.contains("open") : false;
      document.querySelectorAll(".site-nav-more-wrap").forEach(w => w.classList.remove("open"));
      document.querySelectorAll(".site-nav-more-btn").forEach(b => b.setAttribute("aria-expanded", "false"));
      if (wrap && !isOpen) {
        wrap.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".site-nav-more-wrap").forEach(w => w.classList.remove("open"));
    document.querySelectorAll(".site-nav-more-btn").forEach(b => b.setAttribute("aria-expanded", "false"));
  });

  // Footer Newsletter subscription form handler
  const newsletterForm = document.getElementById("footer-newsletter-form");
  if (newsletterForm && !newsletterForm.__bound) {
    newsletterForm.__bound = true;
    newsletterForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector(".site-footer-input");
      const btn = newsletterForm.querySelector(".site-footer-btn");
      const msg = document.getElementById("footer-newsletter-msg");
      const email = input ? input.value.trim() : "";

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        if (msg) {
          msg.textContent = "Please enter a valid email address.";
          msg.style.color = "#fb7185";
          msg.style.display = "block";
        }
        if (input) input.focus();
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = "Subscribing...";
      }
      if (input) input.disabled = true;
      if (msg) msg.style.display = "none";

      try {
        const res = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          if (btn) {
            btn.textContent = "Subscribed ✓";
            btn.style.background = "var(--accent-deep, #15803d)";
          }
          if (msg) {
            msg.textContent = "✓ You're on the list! We'll keep you posted.";
            msg.style.color = "#4ade80";
            msg.style.display = "block";
          }
          if (input) {
            input.value = "";
          }
          setTimeout(() => {
            if (btn) {
              btn.disabled = false;
              btn.textContent = "Subscribe";
              btn.style.background = "";
            }
            if (input) input.disabled = false;
            if (msg) msg.style.display = "none";
          }, 4500);
        } else {
          throw new Error(data.error || "Subscription failed. Please try again.");
        }
      } catch (err) {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Subscribe";
          btn.style.background = "";
        }
        if (input) input.disabled = false;
        if (msg) {
          msg.textContent = err.message || "Failed to subscribe. Please try again.";
          msg.style.color = "#fb7185";
          msg.style.display = "block";
        }
      }
    });
  }
}

function initServiceWorkerGuard() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || !window.location.protocol.startsWith("http")) {
    return;
  }
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith("/kiosk") || path.startsWith("/checkin") || path.startsWith("/tv")) {
    return;
  }

  // Guard: Must only reload if a previous controller already existed (never on first install)
  const hadPreviousController = !!navigator.serviceWorker.controller;
  let refreshing = false;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    if (!hadPreviousController) return;

    // Guard: Never reload on kiosk, checkin, or tv pages
    const currentPath = window.location.pathname.toLowerCase();
    if (currentPath.startsWith("/kiosk") || currentPath.startsWith("/checkin") || currentPath.startsWith("/tv")) {
      return;
    }

    // Guard: Never reload while a form, input, or check-in is in progress
    const activeEl = document.activeElement;
    const isInputActive = activeEl && ["INPUT", "TEXTAREA", "SELECT"].includes(activeEl.tagName);
    const hasDirtyInput = Array.from(document.querySelectorAll("input:not([type='hidden']), textarea")).some(el => {
      return el.value && el.value.trim().length > 0 && !el.readOnly && !el.disabled;
    });
    const isSubmitting = !!document.querySelector("form.submitting, form[data-submitting='true'], .checkin-in-progress, [data-in-progress='true']");
    const isCheckinInProgress = window.__checkinInProgress === true || window.__glFormDirty === true;

    if (isInputActive || hasDirtyInput || isSubmitting || isCheckinInProgress) {
      console.log("[SW] Update detected but reload deferred because form/input is in progress.");
      return;
    }

    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").then(reg => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}

// Auto-wire on load
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", () => {
      wireSharedLayoutInteractions();
      initServiceWorkerGuard();
    });
  } else {
    wireSharedLayoutInteractions();
    initServiceWorkerGuard();
  }
}

// Shared Navigation Configuration for GymLedger Dashboard
const NAV_SECTIONS = [
  {
    group: null,
    items: [
      {
        id: "dashboard",
        label: "Overview",
        route: "dashboard",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
        roles: ["all"]
      },
      {
        id: "subscription",
        label: "Subscription & Plan",
        route: "subscription",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>`,
        roles: ["gym_owner"]
      }
    ]
  },
  {
    group: "MANAGE",
    items: [
      {
        id: "trials",
        label: "Trial Customers",
        route: "trials",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg>`,
        roles: ["gym_owner"]
      },
      {
        id: "members",
        label: "All Members",
        route: "members",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        roles: ["gym_owner", "super_admin", "receptionist", "demo"]
      },
      {
        id: "plans",
        label: "Membership plans",
        route: "plans",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>`,
        roles: ["gym_owner"]
      },
      {
        id: "trainers",
        label: "Trainers",
        route: "trainers",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>`,
        roles: ["gym_owner", "demo"]
      }
    ]
  },
  {
    group: "MONEY",
    items: [
      {
        id: "payments",
        label: "Fees & Payments",
        route: "payments",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
        roles: ["gym_owner", "receptionist", "demo"]
      },
      {
        id: "monthly-collections",
        label: "Monthly Collections",
        route: "monthly-collections",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
        roles: ["gym_owner"]
      },
      {
        id: "shop",
        label: "Gym Shop",
        route: "shop",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
        roles: ["gym_owner", "receptionist", "demo"]
      }
    ]
  },
  {
    group: "SETTINGS",
    items: [
      {
        id: "website-settings",
        label: "Website settings",
        route: "website-settings",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
        roles: ["gym_owner"]
      },
      {
        id: "owner-controls",
        label: "Data & ownership",
        route: "owner-controls",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
        roles: ["gym_owner", "super_admin", "suspended"]
      },
      {
        id: "account-security",
        label: "Account & Security",
        route: "account-security",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        roles: ["gym_owner", "suspended"]
      }
    ]
  },
  {
    group: "INSIGHTS",
    items: [
      {
        id: "member-history",
        label: "History lookup",
        route: "member-history",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
        roles: ["gym_owner", "super_admin"]
      },
      {
        id: "business-suite",
        label: "Business suite",
        route: "business-suite",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
        roles: ["gym_owner", "super_admin"]
      }
    ]
  },
  {
    group: "SUPER ADMIN",
    items: [
      {
        id: "super-admin",
        label: "Super Admin",
        route: "super-admin",
        icon: `<svg class="lucide-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
        roles: ["super_admin"]
      }
    ]
  }
];

const SIDEBAR_FOOTER_CARD = {
  title: "Private workspace",
  description: "Your gym records are scoped to your account on the server.",
  links: [
    { label: "Privacy", href: "/privacy", page: "privacy" },
    { label: "Terms", href: "/terms", page: "terms" },
    { label: "Deletion", href: "/data-deletion", page: "data-deletion" },
    { label: "Support", href: "/contact", page: "contact" }
  ]
};

// Export for Node and browser
if (typeof globalThis !== 'undefined') {
  globalThis.GymLedgerLayout = {
    renderSharedLogo,
    renderSharedHeader,
    renderSharedFooter,
    wireSharedLayoutInteractions,
    NAV_SECTIONS,
    SIDEBAR_FOOTER_CARD
  };
  globalThis.renderSharedLogo = renderSharedLogo;
  globalThis.renderSharedHeader = renderSharedHeader;
  globalThis.renderSharedFooter = renderSharedFooter;
  globalThis.brand = renderSharedLogo;
  globalThis.NAV_SECTIONS = NAV_SECTIONS;
  globalThis.SIDEBAR_FOOTER_CARD = SIDEBAR_FOOTER_CARD;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    renderSharedLogo,
    renderSharedHeader,
    renderSharedFooter,
    wireSharedLayoutInteractions,
    NAV_SECTIONS,
    SIDEBAR_FOOTER_CARD
  };
}
