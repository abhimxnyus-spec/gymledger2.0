'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Info, ImagePlus, Check } from 'lucide-react';
import { HiBadgeCheck } from 'react-icons/hi';

/**
 * Uses the GymLedger Tailwind tokens (brand, bg, border, text, rounded-card/panel).
 * Make sure Inter and DM Mono are loaded (e.g. via next/font) and that the
 * GymLedger tailwind config from the theme spec is in place.
 */

export interface GymSetupData {
  gymName: string;
  legalName: string;
  city: string;
  openTime: string;
  closeTime: string;
  capacity: string;
  plans: { id: string; name: string; price: string }[];
}

interface GymSetupProps {
  currency?: string;
  logoSrc?: string;
  onComplete?: (data: GymSetupData) => void;
}

const PLAN_OPTIONS = [
  { id: 'day', name: 'Day pass', price: '150' },
  { id: 'monthly', name: 'Monthly', price: '1200' },
  { id: 'quarterly', name: 'Quarterly', price: '3200' },
  { id: 'half', name: 'Half-yearly', price: '6000' },
  { id: 'yearly', name: 'Yearly', price: '10000' },
];

const STEPS = [
  {
    title: 'Name your gym',
    subtitle: 'This is how your gym appears on member receipts and reminders.',
    cta: 'Continue',
  },
  {
    title: 'Where and when',
    subtitle: 'Set your location and opening hours so check-ins and renewals line up.',
    cta: 'Continue',
  },
  {
    title: 'Membership plans',
    subtitle: 'Pick the plans you sell. You can add or edit plans later.',
    cta: 'Finish setup',
  },
];

const inputCls =
  'w-full rounded-card border-[1.5px] border-border-strong bg-bg-input px-5 py-3.5 text-sm text-text-heading transition outline-none [color-scheme:dark] placeholder:text-text-dim focus:border-brand focus:ring-2 focus:ring-brand/20';
const labelCls = 'flex items-center gap-2 text-xs font-medium text-text-muted';

export const GymSetupScreen: React.FC<GymSetupProps> = ({
  currency = '₹',
  logoSrc = 'https://gymledger.online/logo.png',
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [gymName, setGymName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [city, setCity] = useState('');
  const [openTime, setOpenTime] = useState('06:00');
  const [closeTime, setCloseTime] = useState('22:00');
  const [capacity, setCapacity] = useState('');
  const [selected, setSelected] = useState<Record<string, string>>({
    monthly: '1200',
  });

  const totalSteps = STEPS.length;
  const current = STEPS[step - 1];
  const spring = { type: 'spring', stiffness: 300, damping: 30 } as const;
  const progressSpring = { type: 'spring', stiffness: 100, damping: 20 } as const;

  const canContinue =
    step === 1
      ? gymName.trim().length > 0
      : step === 2
        ? city.trim().length > 0
        : Object.keys(selected).length > 0;

  const togglePlan = (id: string, defaultPrice: string) =>
    setSelected((prev) => {
      const next = { ...prev };
      if (id in next) delete next[id];
      else next[id] = defaultPrice;
      return next;
    });

  const handleNext = () => {
    if (!canContinue) return;
    if (step < totalSteps) {
      setStep((s) => s + 1);
      return;
    }
    onComplete?.({
      gymName,
      legalName,
      city,
      openTime,
      closeTime,
      capacity,
      plans: PLAN_OPTIONS.filter((p) => p.id in selected).map((p) => ({
        id: p.id,
        name: p.name,
        price: selected[p.id],
      })),
    });
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const selectedPlans = PLAN_OPTIONS.filter((p) => p.id in selected);

  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center bg-bg-canvas font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={spring}
        className="flex w-full max-w-sm flex-col overflow-hidden rounded-[32px] border border-border-subtle bg-bg-canvas p-2 md:h-[600px] md:max-w-5xl md:flex-row"
      >
        {/* Left section */}
        <div className="flex flex-[1.2] flex-col justify-center rounded-panel border border-border-subtle bg-bg-surface px-8 py-10 md:rounded-r-none md:border-r-0 md:px-16">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-8 flex justify-center md:justify-start">
              <img src={logoSrc} alt="GymLedger" className="h-8 w-auto" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="mb-2 text-2xl font-semibold tracking-tight text-text-heading">
                  {current.title}
                </h1>
                <p className="mb-8 text-sm text-text-muted">{current.subtitle}</p>
              </motion.div>
            </AnimatePresence>

            {/* Stepper */}
            <div
              className="mb-10 flex gap-2"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={totalSteps}
              aria-valuenow={step}
              aria-label={`Step ${step} of ${totalSteps}`}
            >
              {STEPS.map((_, idx) => (
                <div
                  key={idx}
                  className="relative h-1 flex-1 overflow-hidden rounded-full bg-border-subtle"
                >
                  <motion.div
                    animate={{ width: idx + 1 <= step ? '100%' : '0%' }}
                    transition={progressSpring}
                    className="absolute top-0 left-0 h-full bg-brand"
                  />
                </div>
              ))}
            </div>

            {/* Step body */}
            <div className="mb-10 min-h-[220px] space-y-6 text-left">
              {step === 1 && (
                <>
                  <div className="space-y-2">
                    <label htmlFor="gymName" className={labelCls}>
                      Gym name <Info size={14} className="opacity-50" />
                    </label>
                    <input
                      id="gymName"
                      autoFocus
                      placeholder="e.g. Iron Works Fitness"
                      value={gymName}
                      onChange={(e) => setGymName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="legalName" className={labelCls}>
                      Registered business name{' '}
                      <span className="font-normal text-text-dim">(optional)</span>
                    </label>
                    <input
                      id="legalName"
                      placeholder="As it should appear on invoices"
                      value={legalName}
                      onChange={(e) => setLegalName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="space-y-2">
                    <label htmlFor="city" className={labelCls}>
                      City
                    </label>
                    <input
                      id="city"
                      autoFocus
                      placeholder="e.g. Jammu"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="open" className={labelCls}>
                        Opens
                      </label>
                      <input
                        id="open"
                        type="time"
                        value={openTime}
                        onChange={(e) => setOpenTime(e.target.value)}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="close" className={labelCls}>
                        Closes
                      </label>
                      <input
                        id="close"
                        type="time"
                        value={closeTime}
                        onChange={(e) => setCloseTime(e.target.value)}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="capacity" className={labelCls}>
                      Members at one time{' '}
                      <span className="font-normal text-text-dim">(optional)</span>
                    </label>
                    <input
                      id="capacity"
                      inputMode="numeric"
                      placeholder="e.g. 40"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value.replace(/\D/g, ''))}
                      className={inputCls}
                    />
                  </div>
                </>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  {PLAN_OPTIONS.map((plan) => {
                    const on = plan.id in selected;
                    return (
                      <div
                        key={plan.id}
                        className={`flex items-center gap-3 rounded-card border-[1.5px] px-4 py-2.5 transition-colors ${
                          on
                            ? 'border-brand/60 bg-brand/5'
                            : 'border-border-strong bg-bg-input'
                        }`}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          aria-label={plan.name}
                          onClick={() => togglePlan(plan.id, plan.price)}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none ${
                            on
                              ? 'border-brand bg-brand text-brand-dark'
                              : 'border-border-btn'
                          }`}
                        >
                          {on && <Check size={14} strokeWidth={3.5} />}
                        </button>
                        <span className="flex-1 text-sm font-medium text-text-heading">
                          {plan.name}
                        </span>
                        {on && (
                          <div className="flex items-center gap-1 font-mono text-sm text-text-heading">
                            <span className="text-text-muted">{currency}</span>
                            <input
                              aria-label={`${plan.name} price`}
                              inputMode="numeric"
                              value={selected[plan.id]}
                              onChange={(e) =>
                                setSelected((prev) => ({
                                  ...prev,
                                  [plan.id]: e.target.value.replace(/\D/g, ''),
                                }))
                              }
                              className="w-20 rounded-lg border border-border-strong bg-bg-canvas px-2 py-1 text-right outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-nowrap items-center gap-2 md:gap-4">
              <motion.button
                onClick={handleBack}
                disabled={step === 1}
                aria-label="Back"
                whileTap={{ scale: 0.95 }}
                className="shrink-0 rounded-card border border-border-btn bg-bg-surface-raised p-4 text-text-muted transition-colors hover:text-text-heading disabled:opacity-40"
              >
                <ChevronLeft size={20} />
              </motion.button>
              <motion.button
                onClick={handleNext}
                disabled={!canContinue}
                whileTap={{ scale: 0.98 }}
                className="flex min-w-fit flex-1 items-center justify-center rounded-card bg-brand px-8 py-4 text-sm font-bold whitespace-nowrap text-brand-dark shadow-[0_0_28px_-8px_rgba(141,250,4,0.55)] transition-colors hover:bg-brand-light active:bg-brand-deep disabled:opacity-40 disabled:shadow-none"
              >
                {current.cta}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Right section: live preview */}
        <div className="relative hidden flex-1 flex-col items-center justify-center rounded-panel border border-border-subtle bg-bg-surface p-12 md:flex md:rounded-l-none md:border-l-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="z-10 -mb-5 rounded-card border border-border-btn bg-bg-surface-raised px-4 py-2 text-center text-xs font-medium whitespace-nowrap text-text-heading"
          >
            <p>Add your gym logo here.</p>
            <p className="text-[10px] font-normal text-text-muted">
              You can always do this later.
            </p>
          </motion.div>

          <motion.div
            layout
            className="relative my-8 flex aspect-square w-full max-w-72 flex-col items-center justify-center rounded-[28px] border-2 border-border-strong bg-bg-canvas p-8"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-card bg-bg-surface-raised text-text-dim">
              <ImagePlus size={24} strokeWidth={1.5} />
            </div>

            <div className="mb-1 flex items-center gap-2 whitespace-nowrap">
              <span className="max-w-44 truncate text-sm font-bold text-text-heading">
                {gymName || 'Your gym'}
              </span>
              <HiBadgeCheck size={18} className="shrink-0 text-brand" />
            </div>
            <p className="mb-4 font-mono text-xs text-text-muted">
              {city || 'City'} · {openTime}–{closeTime}
            </p>

            <div className="flex w-full flex-wrap justify-center gap-1.5">
              {selectedPlans.length === 0 ? (
                <div className="w-full space-y-2 opacity-30">
                  <div className="h-1.5 w-full rounded-full bg-border-btn" />
                  <div className="mx-auto h-1.5 w-2/3 rounded-full bg-border-btn" />
                </div>
              ) : (
                selectedPlans.map((p) => (
                  <span
                    key={p.id}
                    className="rounded-full bg-brand/10 px-2.5 py-1 font-mono text-[11px] text-brand"
                  >
                    {p.name} {currency}
                    {selected[p.id] || '0'}
                  </span>
                ))
              )}
            </div>
          </motion.div>

          <p className="max-w-64 text-center text-xs leading-relaxed text-text-muted">
            This is how your gym will look to members. Next, you can add your first
            members and start tracking payments.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default GymSetupScreen;
