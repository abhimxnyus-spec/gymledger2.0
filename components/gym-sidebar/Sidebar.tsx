import React, { useRef, useEffect, useCallback } from "react";
import { NAV_SECTIONS, SIDEBAR_FOOTER_CARD } from "../../public/nav-config";

export interface User {
  role?: string;
  ownerName?: string;
  gymStatus?: string;
}

export interface SidebarProps {
  user?: User;
  activeRoute?: string;
  onNavigate?: (route: string) => void;
  workspaceLabel?: string;
  isDemo?: boolean;
}

export function Sidebar({
  user = { role: "gym_owner" },
  activeRoute = "dashboard",
  onNavigate,
  workspaceLabel,
  isDemo = false
}: SidebarProps) {
  const navRef = useRef<HTMLElement>(null);
  const isSuperAdmin = user?.role === "super_admin";
  const label = workspaceLabel || (isDemo ? "Demo Sandbox (Read-Only)" : (isSuperAdmin ? "Super Admin access" : "Private workspace"));

  // Delegated dock zoom listener on the nav container
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    // Only active on hover-capable devices and when motion is not reduced
    if (typeof window !== "undefined") {
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!canHover || motionReduced) return;
    }

    const container = navRef.current;
    if (!container) return;

    const items = Array.from(container.querySelectorAll<HTMLElement>(".gym-sidebar-item"));
    const target = (e.target as HTMLElement).closest<HTMLElement>(".gym-sidebar-item");

    if (!target) {
      items.forEach(item => { item.style.transform = ""; });
      return;
    }

    const hoverIndex = items.indexOf(target);
    if (hoverIndex === -1) return;

    items.forEach((item, i) => {
      const dist = Math.abs(i - hoverIndex);
      if (dist === 0) {
        item.style.transform = "translateX(10px) scale(1.06)";
      } else if (dist === 1) {
        item.style.transform = "translateX(4px) scale(1.03)";
      } else if (dist === 2) {
        item.style.transform = "translateX(1px)";
      } else {
        item.style.transform = "";
      }
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    const container = navRef.current;
    if (!container) return;
    const items = container.querySelectorAll<HTMLElement>(".gym-sidebar-item");
    items.forEach(item => { item.style.transform = ""; });
  }, []);

  // Filter sections and items based on role
  const visibleSections = NAV_SECTIONS.map(section => {
    // Super admin section only visible to super_admin
    if (section.group === "SUPER ADMIN" && !isSuperAdmin) {
      return null;
    }

    const visibleItems = section.items.filter(item => {
      if (item.roles.includes("all")) return true;
      if (isSuperAdmin) {
        return ["dashboard", "members", "member-history", "business-suite", "owner-controls", "super-admin"].includes(item.id);
      }
      if (user?.gymStatus === "suspended") {
        return ["owner-controls", "account-security"].includes(item.id);
      }
      if (isDemo) {
        return ["dashboard", "members", "payments", "shop", "trainers"].includes(item.id);
      }
      if (user?.role === "receptionist") {
        return ["dashboard", "members", "payments", "shop"].includes(item.id);
      }
      // default: gym_owner
      return item.roles.includes("gym_owner");
    });

    if (visibleItems.length === 0) return null;
    return { ...section, items: visibleItems };
  }).filter(Boolean);

  return (
    <aside className="sidebar gym-sidebar">
      {/* 1. Fixed Header at Top with Original Logo (72px) */}
      <div className="sidebar-header">
        <a href="/" className="brand" aria-label="GymLedger Home">
          <picture className="brand-picture">
            <source srcSet="/logo.webp" type="image/webp" />
            <img
              src="/logo.png"
              alt="GymLedger"
              className="brand-logo"
              width={160}
              height={44}
            />
          </picture>
        </a>
      </div>

      {/* 2. Scrollable Navigation Area with thin scrollbar and right padding */}
      <div className="gym-sidebar-scroll">
        <nav
          ref={navRef}
          className="nav gym-sidebar-nav"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {visibleSections.map(section => (
            <div key={section?.group || "main"} className="gym-sidebar-group">
              {section?.group && (
                <div className="gym-sidebar-section-label">{section.group}</div>
              )}
              <ul className="gym-sidebar-list">
                {section?.items.map(item => {
                  const isActive = activeRoute === item.route || activeRoute === item.id;
                  return (
                    <li key={item.id} className="gym-sidebar-item">
                      <button
                        type="button"
                        data-page={item.route}
                        className={`gym-sidebar-link ${isActive ? "active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => onNavigate && onNavigate(item.route)}
                      >
                        <span
                          className="gym-sidebar-icon"
                          dangerouslySetInnerHTML={{ __html: item.icon }}
                        />
                        <span className="gym-sidebar-label">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* 3. Fixed Footer Card Outside Scroll Area */}
      <div className="sidebar-bottom">
        <strong>◈ {label}</strong>
        <p>
          {isDemo
            ? "You are exploring a demo gym with sample data. All modifications are disabled."
            : user?.gymStatus === "suspended"
            ? "This workspace is suspended. Export or delete your own data from Data & ownership."
            : SIDEBAR_FOOTER_CARD.description}
        </p>
        <div className="sidebar-footer-links" style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap", fontSize: 10 }}>
          {SIDEBAR_FOOTER_CARD.links.map(link => (
            <a
              key={link.page}
              href={link.href}
              data-page={link.page}
              style={{ color: "var(--muted, #9aa4a0)", textDecoration: "none" }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
