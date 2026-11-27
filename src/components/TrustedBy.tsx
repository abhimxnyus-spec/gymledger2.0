import * as React from "react";

export interface GymLogoItem {
  id: string;
  name: string;
  primaryText: string;
  secondaryText: string;
  logoSrc?: string | null;
  svg?: React.ReactNode;
}

// NOTE: The current six gyms and logos are PLACEHOLDERS.
// Please replace them with real customer gym names and logos (with their permission) before launch.
export const DEFAULT_TRUSTED_GYMS: GymLogoItem[] = [
  {
    id: "l1",
    name: "Iron Forge Fitness",
    primaryText: "IRON FORGE",
    secondaryText: "FITNESS",
    svg: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M24 3l17.3 10v22L24 45 6.7 35V13L24 3z" />
        <path d="M13 19h22c0 4-3 6-7 6h-1v3h4v4H17v-4h4v-3h-1c-4 0-7-2-7-6z" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    id: "l2",
    name: "PowerHouse Gym",
    primaryText: "POWERHOUSE",
    secondaryText: "GYM",
    svg: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M5 23L24 6l19 17" />
        <path d="M10 20v22h28V20" />
        <path d="M26 15l-8 12h6l-2 9 9-13h-6l1-8z" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    id: "l3",
    name: "FitZone Studio",
    primaryText: "fitzone",
    secondaryText: "Studio",
    svg: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <rect x="5" y="5" width="38" height="38" rx="12" />
        <path d="M15 17h18L15 31h18" strokeWidth="4" />
        <circle cx="35" cy="13" r="2.4" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    id: "l4",
    name: "Titan Fitness Club",
    primaryText: "TITAN",
    secondaryText: "FITNESS CLUB",
    svg: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M24 3l17 6v13c0 11-7 18-17 23C14 40 7 33 7 22V9l17-6z" />
        <path d="M14 15h20v5h-7.5v16h-5V20H14z" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    id: "l5",
    name: "Alpha Strength",
    primaryText: "ALPHA",
    secondaryText: "STRENGTH",
    svg: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M8 42L24 6l16 36" />
        <path d="M12 30h24" strokeWidth="3" />
        <path d="M9 25v10M39 25v10" strokeWidth="3.6" />
      </svg>
    )
  },
  {
    id: "l6",
    name: "Summit Fit Gym",
    primaryText: "SUMMIT",
    secondaryText: "FIT GYM",
    svg: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M3 36L18 10l8 13 5-8 14 21" />
        <path d="M18 10l-4 7 4-2 4 4" />
        <path d="M4 42h40" strokeWidth="3.4" />
        <path d="M8 39v6M40 39v6" strokeWidth="3.4" />
      </svg>
    )
  }
];

export interface TrustedByProps {
  gyms?: GymLogoItem[];
  tagText?: string;
  leadHtml?: React.ReactNode;
  className?: string;
}

export function TrustedBy({
  gyms = DEFAULT_TRUSTED_GYMS,
  tagText = "Trusted by",
  leadHtml = null,
  className = ""
}: TrustedByProps) {
  const renderGroup = (ariaHidden: boolean = false) => (
    <div className="group" aria-hidden={ariaHidden ? "true" : undefined}>
      {gyms.map((gym, idx) => (
        <div key={`${gym.id}-${idx}`} className={`logo ${gym.id}`} title={gym.name}>
          {gym.logoSrc ? (
            <img src={gym.logoSrc} alt={gym.name} />
          ) : (
            gym.svg
          )}
          <span className="wm">
            <b>{gym.primaryText}</b>
            <i>{gym.secondaryText}</i>
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <section className={`trusted ${className}`.trim()} aria-label="Trusted by gyms">
      <span className="tag">
        <span className="dot" aria-hidden="true" />
        {tagText}
      </span>
      {leadHtml ? <p className="lead">{leadHtml}</p> : null}

      <div className="marquee">
        <div className="track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}

export default TrustedBy;
