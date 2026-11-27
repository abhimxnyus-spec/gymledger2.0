import { type IconType } from "react-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ContactMethod {
  id: string;
  icon: IconType;
  title: string;
  description: string;
  details: string;
}

export interface Contact5Props {
  badge?: string;
  heading: string;
  description?: string;
  contactMethods: ContactMethod[];
  footerText?: string;
  className?: string;
}

export function Contact5({
  badge = "24/7 Dedicated Gym Support",
  heading,
  description,
  contactMethods,
  footerText,
  className,
}: Contact5Props) {
  return (
    <section className={cn("w-full py-16 md:py-24 bg-[#080b0a] border-t border-[#1f2924]", className)}>
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        
        {/* Header & Pill Badge */}
        <div className="mb-14 flex flex-col items-center space-y-4 text-center">
          {badge && (
            <Badge className="rounded-full px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider bg-[#16201a] text-[#8dfa04] border border-[#26302a] shadow-[0_0_16px_rgba(141,250,4,0.1)] hover:bg-[#16201a]">
              {badge}
            </Badge>
          )}
          <h2 className="text-[#eef2ee] text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl lg:text-5xl max-w-3xl leading-[1.12]">
            {heading}
          </h2>
          {description && (
            <p className="text-[#9aa4a0] mt-3 max-w-2xl text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* 3 Contact Methods Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {contactMethods.map((method) => {
            const Icon = method.icon;
            return (
              <div
                key={method.id}
                className="bg-[#101613] border border-[#1f2924] hover:border-[#8dfa04]/50 hover:bg-[#16201a] rounded-[22px] p-8 flex flex-col items-center text-center group transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(0,0,0,0.65),0_0_30px_rgba(141,250,4,0.12)]"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#16201a] border border-[#26302a] group-hover:border-[#8dfa04]/50 mb-6 flex items-center justify-center text-[#8dfa04] shadow-[0_0_24px_rgba(141,250,4,0.12)] group-hover:scale-110 transition-all">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="text-[#eef2ee] text-xl font-bold tracking-tight mb-2.5">
                  {method.title}
                </h3>
                <p className="text-[#9aa4a0] text-sm leading-relaxed mb-6">
                  {method.description}
                </p>
                <p className="text-[#8dfa04] font-mono font-semibold text-sm mt-auto pt-4 border-t border-[#1f2924] w-full flex items-center justify-center gap-1.5 group-hover:underline">
                  {method.details}
                  {method.details.toLowerCase().includes("connect") && (
                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  )}
                </p>
              </div>
            );
          })}
        </div>

        {/* Footer Text */}
        {footerText && (
          <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#101613] border border-[#1f2924] text-xs sm:text-sm text-[#9aa4a0]">
              <span>{footerText}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
