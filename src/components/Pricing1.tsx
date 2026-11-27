import * as React from "react";
import { MdCheckCircle } from "react-icons/md";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PricingFeature {
  text: string;
}

export interface PricingPlan {
  id: string; // 'monthly' | 'yearly'
  title: string;
  description: string;
  amountMinor: number;
  currency: string;
  priceSuffix?: string;
  features: PricingFeature[];
  badge?: string;
  isPopular?: boolean;
}

export interface Pricing1Props {
  plans?: PricingPlan[];
  countryCode?: string;
  countryName?: string;
  currency?: string;
  onRegionChange?: (country: string) => void;
  className?: string;
}

/**
 * Format integer minor units (paise/cents) using Intl.NumberFormat
 */
export function formatMinorUnits(minorUnits: number, currency: string = "INR", locale?: string): string {
  const isZeroDecimal = currency === "JPY" || currency === "KRW";
  const divisor = isZeroDecimal ? 1 : 100;
  const major = minorUnits / divisor;
  const targetLocale = locale || (currency === "INR" ? "en-IN" : "en-US");

  return new Intl.NumberFormat(targetLocale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: minorUnits % divisor === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(major);
}

export function Pricing1({
  plans,
  countryCode = "IN",
  currency = "INR",
  onRegionChange,
  className
}: Pricing1Props) {
  const [selectedRegion, setSelectedRegion] = React.useState(countryCode);

  const activePlans: PricingPlan[] = plans || (selectedRegion === "IN" ? [
    {
      id: "monthly",
      title: "Monthly",
      description: "Flexible month-to-month access for boutique gyms and personal studios.",
      amountMinor: 9900, // 9900 paise = ₹99
      currency: "INR",
      priceSuffix: "/month",
      features: [
        { text: "Unlimited member directory & profiles" },
        { text: "Daily check-in & attendance logs" },
        { text: "Instant QR digital receipts" },
        { text: "Fee dues tracking & expiry alerts" }
      ],
      isPopular: false
    },
    {
      id: "yearly",
      title: "Yearly",
      description: "Best value for dedicated gym owners. Flat rate with annual savings.",
      amountMinor: 80000, // 80000 paise = ₹800
      currency: "INR",
      priceSuffix: "/year",
      features: [
        { text: "Everything in Monthly + full year access" },
        { text: "Save ~33% compared to monthly billing" },
        { text: "Rapid front-desk QR & barcode check-ins" },
        { text: "Automated duplicate entry blocking" },
        { text: "Priority developer WhatsApp & email support" }
      ],
      isPopular: true,
      badge: "Best Value"
    }
  ] : [
    {
      id: "monthly",
      title: "Monthly",
      description: "Flexible month-to-month access for boutique gyms and personal studios.",
      amountMinor: 900, // 900 cents = $9
      currency: "USD",
      priceSuffix: "/month",
      features: [
        { text: "Unlimited member directory & profiles" },
        { text: "Daily check-in & attendance logs" },
        { text: "Instant QR digital receipts" },
        { text: "Fee dues tracking & expiry alerts" }
      ],
      isPopular: false
    },
    {
      id: "yearly",
      title: "Yearly",
      description: "Best value for dedicated gym owners. Flat rate with annual savings.",
      amountMinor: 8000, // 8000 cents = $80
      currency: "USD",
      priceSuffix: "/year",
      features: [
        { text: "Everything in Monthly + full year access" },
        { text: "Save ~26% compared to monthly billing" },
        { text: "Rapid front-desk QR & barcode check-ins" },
        { text: "Automated duplicate entry blocking" },
        { text: "Priority developer WhatsApp & email support" }
      ],
      isPopular: true,
      badge: "Best Value"
    }
  ]);

  const activeCurrency = activePlans[0]?.currency || currency;
  const activeCountryName = selectedRegion === "IN" ? "India" : "United States & International";

  const handleRegionSwitch = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRegion = e.target.value;
    setSelectedRegion(newRegion);
    if (onRegionChange) onRegionChange(newRegion);
  };

  return (
    <div className={cn("mx-auto w-full max-w-6xl px-4 md:px-6 py-4 md:py-8", className)}>
      {/* Region Selector Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-border/80 bg-muted/40 px-4 py-3 text-sm">
        <div className="flex items-center gap-2">
          <span>{selectedRegion === "IN" ? "🇮🇳" : "🌐"}</span>
          <span className="text-muted-foreground">
            Prices shown for <strong className="text-foreground">{activeCountryName}</strong> ({activeCurrency})
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Change region:</span>
            <select
              value={selectedRegion}
              onChange={handleRegionSwitch}
              className="bg-background border border-border px-2 py-1 text-xs text-foreground focus:outline-none"
            >
              <option value="IN">India (₹ INR)</option>
              <option value="US">United States & Global ($ USD)</option>
            </select>
          </label>
        </div>
      </div>

      <div className="bg-muted/40 border border-border p-2 md:p-3 shadow-sm rounded-none">
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {activePlans.map((plan) => {
            const formattedPrice = formatMinorUnits(plan.amountMinor, plan.currency);
            const buttonLabel = `${formattedPrice}${plan.id === "yearly" ? "/yr" : "/mo"}`;

            return (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col rounded-none p-6 sm:p-8 transition-all",
                  plan.isPopular
                    ? "bg-background border border-border/50 shadow-md"
                    : "bg-transparent hover:bg-background/50"
                )}
              >
                {plan.isPopular && (
                  <div className="absolute top-6 right-6">
                    <Badge
                      variant="default"
                      className="rounded-none px-3 py-1 text-xs font-semibold shadow-[0px_0px_4px_1px_rgba(0,0,0,0.1),inset_0_0px_4px_1px_rgba(255,255,255,0.45),inset_0_0.5px_0px_0px_rgba(255,255,255,0.35)]"
                    >
                      {plan.badge || "Best Value"}
                    </Badge>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-foreground mb-3 text-2xl font-bold tracking-tight">
                    {plan.title}
                  </h3>
                  <p className="text-muted-foreground min-h-[40px] pr-8 text-sm sm:pr-12">
                    {plan.description}
                  </p>
                </div>

                <div className="mb-6 flex items-baseline gap-2">
                  <span className="text-foreground text-5xl font-extrabold tracking-tight">
                    {formattedPrice}
                  </span>
                  {plan.priceSuffix && (
                    <span className="text-muted-foreground text-sm font-medium">
                      {plan.priceSuffix}
                    </span>
                  )}
                </div>

                <div className="bg-border mb-8 h-[2px] w-1/3" />

                <ul className="mb-8 flex-1 space-y-4">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <MdCheckCircle
                        className="text-foreground mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-muted-foreground text-sm font-medium">
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4">
                  {plan.isPopular ? (
                    <Button
                      size="lg"
                      asChild
                      className="border-primary flex h-14 w-full items-center justify-between rounded-none border px-6 font-semibold shadow-[0px_0px_4px_1px_rgba(0,0,0,0.1),inset_0_0px_4px_1px_rgba(255,255,255,0.45),inset_0_1px_0px_0px_rgba(255,255,255,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <a href="/login" className="flex items-center justify-between w-full">
                        <span className="text-base">Get started for</span>
                        <div className="bg-primary-foreground/50 mx-4 h-[1px] flex-1" />
                        <span className="text-base">{buttonLabel}</span>
                      </a>
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      asChild
                      className="group flex h-14 w-full cursor-pointer items-center justify-between rounded-none border-0 bg-transparent px-2 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <a href="/login" className="flex items-center justify-between w-full">
                        <span className="text-foreground group-hover:text-primary text-base font-medium transition-colors">
                          Get started for
                        </span>
                        <div className="bg-border group-hover:bg-primary/20 mx-4 h-[2px] flex-1 transition-colors" />
                        <span className="text-foreground group-hover:text-primary text-base font-bold transition-colors">
                          {buttonLabel}
                        </span>
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Pricing1Demo() {
  return (
    <section className="bg-background min-h-screen py-12 transition-colors">
      <div className="mx-auto max-w-6xl px-4 text-center mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Flexible, Transparent Pricing
        </h2>
        <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
          Choose the right plan for your fitness facility. No hidden charges or per-member penalties.
        </p>
      </div>

      <Pricing1 />
    </section>
  );
}

export default Pricing1;
