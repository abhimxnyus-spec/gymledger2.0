import * as React from "react";
import { useState } from "react";
import { MdCheckCircle } from "react-icons/md";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PricingFeature {
  text: string;
}

export interface PricingPlan {
  id: string; // 'starter' | 'monthly' | 'yearly'
  name: string;
  description: string;
  priceFormatted: string;
  billingLabel: string;
  features: PricingFeature[];
  buttonText: string;
  badge?: string;
  isPopular?: boolean;
  savingsText?: string;
}

export interface Pricing5Props {
  heading?: string;
  subheading?: string;
  plans?: PricingPlan[];
  onSelectPlan?: (planId: string) => void;
  className?: string;
}

export const DEFAULT_GYMLEDGER_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Ideal for boutique gyms and studios getting started.",
    priceFormatted: "Free",
    billingLabel: "Free Trial",
    features: [
      { text: "Gym member management" },
      { text: "Member attendance tracking" },
      { text: "Membership expiry tracking" },
      { text: "Payment record management" },
      { text: "Dashboard access" }
    ],
    buttonText: "Start Free Trial",
    isPopular: false
  },
  {
    id: "monthly",
    name: "Monthly",
    description: "Complete gym member management with zero lock-in contracts.",
    priceFormatted: "₹99",
    billingLabel: "Per Month",
    badge: "Most Popular",
    features: [
      { text: "Complete gym member management" },
      { text: "Attendance tracking" },
      { text: "Membership and expiry management" },
      { text: "Payment tracking" },
      { text: "Access to existing GymLedger features" }
    ],
    buttonText: "Choose Monthly",
    isPopular: true
  },
  {
    id: "yearly",
    name: "Annual",
    description: "One year of full access with lower cost and predictable annual billing.",
    priceFormatted: "₹999",
    billingLabel: "Per Year",
    badge: "Save ₹189 / year",
    savingsText: "Save ₹189 per year",
    features: [
      { text: "All features included in the monthly plan" },
      { text: "One year of access" },
      { text: "Lower cost than monthly billing" },
      { text: "Predictable annual subscription" }
    ],
    buttonText: "Choose Annual",
    isPopular: false
  }
];

export function Pricing5({
  heading = "Flexible Plans for Every Gym",
  subheading = "Choose the right plan to power your reception desk. All plans start with a risk-free trial.",
  plans = DEFAULT_GYMLEDGER_PLANS,
  onSelectPlan,
  className
}: Pricing5Props) {
  return (
    <section className={cn("w-full py-12 md:py-20", className)}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl text-white">
            {heading}
          </h2>
          <p className="max-w-[700px] text-muted-foreground text-base md:text-lg">
            {subheading}
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-3 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-[2rem] p-3 transition-all duration-200",
                plan.isPopular
                  ? "bg-gradient-to-b from-[#16a34a] to-[#15803d] shadow-[0_20px_50px_rgba(22,163,74,0.3)]"
                  : "bg-[#141d17] border border-[#233328] shadow-lg"
              )}
            >
              {/* Outer Card Header */}
              <div className="mt-3 mb-4 px-4 sm:px-5">
                <div className="flex items-center justify-between">
                  <h3
                    className={cn(
                      "text-2xl font-bold tracking-tight",
                      plan.isPopular ? "text-white" : "text-[#eef2ee]"
                    )}
                  >
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <Badge
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-bold",
                        plan.isPopular
                          ? "bg-white text-[#15803d] hover:bg-white"
                          : "bg-[#1e2e23] text-[#8dfa04] border border-[#2e4736]"
                      )}
                    >
                      {plan.badge}
                    </Badge>
                  )}
                </div>
                <p
                  className={cn(
                    "mt-2 text-sm leading-relaxed",
                    plan.isPopular ? "text-white/90" : "text-[#9cb1a3]"
                  )}
                >
                  {plan.description}
                </p>
              </div>

              {/* Inner White Panel */}
              <div className="bg-white flex flex-1 flex-col rounded-[1.75rem] p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[#111827] text-4xl sm:text-5xl font-black tracking-tight">
                      {plan.priceFormatted}
                    </span>
                    <span className="text-[#6b7280] text-sm font-semibold">
                      {plan.billingLabel}
                    </span>
                  </div>
                  {plan.savingsText && (
                    <span className="mt-1 text-xs font-bold text-[#16a34a]">
                      {plan.savingsText}
                    </span>
                  )}
                </div>

                <ul className="mt-8 flex-1 space-y-4 list-none p-0">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <MdCheckCircle
                        className={cn(
                          "w-5 h-5 shrink-0 mt-0.5",
                          plan.isPopular ? "text-[#16a34a]" : "text-[#9ca3af]"
                        )}
                      />
                      <span className="text-[#374151] text-sm font-medium leading-snug">
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => onSelectPlan && onSelectPlan(plan.id)}
                  className={cn(
                    "mt-8 h-12 w-full rounded-xl text-base font-bold transition-all",
                    plan.isPopular
                      ? "bg-[#16a34a] hover:bg-[#15803d] text-white shadow-lg shadow-[#16a34a]/30"
                      : "bg-[#111827] hover:bg-[#1f2937] text-white"
                  )}
                >
                  {plan.buttonText}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
