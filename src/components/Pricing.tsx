import * as React from "react";

export interface PricingPlanItem {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  highlighted: boolean;
  badge?: string | null;
  buttonText: string;
  link: string;
  features: string[];
}

export const DEFAULT_PRICING_PLANS: PricingPlanItem[] = [
  {
    id: "basic", name: "Basic", price: "₹199", period: "/ month",
    description: "Essential tools for small gyms.",
    highlighted: false, badge: null, buttonText: "Choose Basic",
    link: "/signup?plan=basic",
    features: [
      "Unlimited active members", "Member profiles and unique Gym Member ID",
      "Membership and expiry tracking", "Fee collection and payment records",
      "Automatic fee entry", "Daily attendance and quick check-in",
      "Pending and overdue fee tracking", "Basic dashboard and monthly collection summary",
      "Digital receipts", "Member search"
    ]
  },
  {
    id: "pro", name: "Pro", price: "₹1,499", period: "/ year",
    description: "Advanced operations for growing gyms.",
    highlighted: true, badge: "Best Value", buttonText: "Choose Pro",
    link: "/signup?plan=pro",
    features: [
      "Everything in Basic", "Unlimited active members",
      "Gym Shop and product inventory", "Quick billing and sales receipts",
      "Expense management", "Trainer management and workout assignments",
      "Member progress tracking", "Trial customer management",
      "Membership freeze management", "Absent member tracking",
      "Advanced collection reports and PDF exports",
      "Up to 3 staff/receptionist accounts", "Priority email support"
    ]
  },
  {
    id: "premium_plus", name: "Premium Plus", price: "₹2,999", period: "/ month",
    description: "Complete gym operations and WhatsApp automation.",
    highlighted: false, badge: "Full Access", buttonText: "Choose Premium Plus",
    link: "/signup?plan=premium_plus",
    features: [
      "Everything in Pro", "Unlimited active members",
      "WhatsApp OTP verification (fair-use allowance)",
      "2-day-before and expiry-day WhatsApp reminders",
      "Automatic successful fee-renewal confirmation",
      "WhatsApp delivery logs and retry tracking",
      "Multiple gym branches", "Public gym website",
      "Advanced business analytics", "API access and webhooks",
      "Advanced data exports and backup controls",
      "Extended staff access and activity logs", "Priority support"
    ]
  }
];

export interface PricingProps {
  plans?: PricingPlanItem[];
  title?: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export function Pricing({
  plans = DEFAULT_PRICING_PLANS,
  title = <>Simple &amp; Transparent <span className="accent">Pricing</span></>,
  subtitle = "Choose the plan that fits your gym. Upgrade anytime.",
  className = ""
}: PricingProps) {
  return (
    <section className={`pricing ${className}`.trim()} id="pricing">
      <div className="head">
        <h2 className="pricing-headline">{title}</h2>
        <p className="sub">{subtitle}</p>
      </div>
      <div className="grid">
        {plans.map((plan) => (
          <article key={plan.id} className={`card ${plan.highlighted ? "popular is-popular " : ""}pricing5-card`}>
            <div className="top">
              <h3 className="plan pricing5-card-title">{plan.name}</h3>
              {plan.badge ? <span className="badge pricing5-badge pricing5-badge-popular">{plan.badge}</span> : null}
            </div>
            <p className="desc pricing5-card-desc">{plan.description}</p>
            <div className="price-box">
              <span className="amount pricing5-price">{plan.price}</span>
              <span className="per pricing5-suffix">{plan.period}</span>
            </div>
            <ul>
              {plan.features.map((feature, index) => (
                <li key={`${plan.id}-${index}`}>
                  <span className="tick" aria-hidden="true">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
            <a className={`btn ${plan.highlighted ? "primary" : ""}`} href={plan.link}>
              {plan.buttonText}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Pricing;
