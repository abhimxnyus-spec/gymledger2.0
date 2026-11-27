/**
 * GymLedger — Shared Navigation Configuration
 * Used across public/app.js, public/layout.js, and components/gym-sidebar/Sidebar.tsx.
 * "All dashboard navigation definitions must be sourced from this file."
 */

export const NAV_SECTIONS = [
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

export const SIDEBAR_FOOTER_CARD = {
  title: "Private workspace",
  description: "Your gym records are scoped to your account on the server.",
  links: [
    { label: "Privacy", href: "/privacy", page: "privacy" },
    { label: "Terms", href: "/terms", page: "terms" },
    { label: "Deletion", href: "/data-deletion", page: "data-deletion" },
    { label: "Support", href: "/contact", page: "contact" }
  ]
};

export const NAV_TITLES = {};
export const NAV_ICONS = {};
export const ITEM_GROUP = {};

NAV_SECTIONS.forEach(sec => {
  sec.items.forEach(it => {
    NAV_TITLES[it.id] = it.label;
    NAV_ICONS[it.id] = it.icon;
    ITEM_GROUP[it.id] = sec.group;
  });
});

if (typeof globalThis !== "undefined") {
  globalThis.NAV_SECTIONS = NAV_SECTIONS;
  globalThis.SIDEBAR_FOOTER_CARD = SIDEBAR_FOOTER_CARD;
  globalThis.NAV_TITLES = NAV_TITLES;
  globalThis.NAV_ICONS = NAV_ICONS;
  globalThis.ITEM_GROUP = ITEM_GROUP;
}
