import React from 'react';
import { createRoot } from 'react-dom/client';
import GymSetupScreen, { GymSetupData } from '../components/onboarding/GymSetupScreen';

export function mountGymSetup(containerId: string = 'app', logoSrc: string = '/logo.png') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const handleComplete = async (data: GymSetupData) => {
    try {
      const res = await fetch('/api/owner/onboarding', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gymName: data.gymName,
          legalName: data.legalName,
          city: data.city,
          openTime: data.openTime,
          closeTime: data.closeTime,
          capacity: data.capacity,
          plans: data.plans.map((p) => ({
            id: p.id,
            name: p.name,
            price: Number(p.price) || 0,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        alert(json.error || 'Failed to save gym setup. Please try again.');
        return;
      }
      // Redirect to main dashboard
      window.location.href = '/app';
    } catch (err: any) {
      alert(err?.message || 'An unexpected error occurred.');
    }
  };

  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <GymSetupScreen logoSrc={logoSrc} onComplete={handleComplete} />
    </React.StrictMode>
  );
}

if (typeof window !== 'undefined') {
  (window as any).mountGymSetup = mountGymSetup;
}
