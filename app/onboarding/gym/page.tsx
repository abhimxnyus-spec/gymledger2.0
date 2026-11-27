'use client';

import React, { useState } from 'react';
import GymSetupScreen, { GymSetupData } from '../../../components/onboarding/GymSetupScreen';

export default function OnboardingGymPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleComplete = async (data: GymSetupData) => {
    try {
      setLoading(true);
      setError(null);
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
          plans: data.plans.map((p: GymSetupData['plans'][number]) => ({
            id: p.id,
            name: p.name,
            price: Number(p.price) || 0,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || 'Failed to save gym setup. Please try again.');
        setLoading(false);
        return;
      }
      window.location.href = '/app';
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.');
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-bg-canvas p-4 font-sans">
      {error && (
        <div
          role="alert"
          className="mb-4 w-full max-w-sm md:max-w-5xl rounded-card border border-status-danger bg-bg-surface px-4 py-3 text-sm text-status-danger text-center"
        >
          {error}
        </div>
      )}
      <GymSetupScreen onComplete={handleComplete} />
    </main>
  );
}
