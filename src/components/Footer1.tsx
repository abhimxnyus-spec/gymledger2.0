import React from 'react';

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterLinkGroup {
  title: string;
  links: FooterLink[];
}

export interface Footer1Props {
  logo: React.ReactNode;
  brandName: string;
  newsletterTitle: string;
  newsletterDescription: string;
  newsletterPlaceholder?: string;
  newsletterButtonText?: string;
  linkGroups: FooterLinkGroup[];
  copyright: string;
  subtext?: React.ReactNode;
  onNewsletterSubmit?: (email: string) => void;
}

export function Footer1({
  logo,
  brandName,
  newsletterTitle,
  newsletterDescription,
  newsletterPlaceholder = 'Enter your email',
  newsletterButtonText = 'Subscribe',
  linkGroups,
  copyright,
  subtext,
  onNewsletterSubmit,
}: Footer1Props) {
  const [email, setEmail] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (onNewsletterSubmit) {
      onNewsletterSubmit(email);
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail('');
    }, 4000);
  };

  return (
    <footer className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-background mx-auto max-w-7xl rounded-2xl border border-border p-8 shadow-sm sm:p-12">
        <div className="flex flex-col justify-between gap-12 xl:flex-row xl:gap-24">
          <div className="shrink-0 space-y-6 xl:w-[400px]">
            <div className="flex items-center gap-3">
              <div className="text-primary">{logo}</div>
              <span className="text-xl font-bold tracking-tight text-foreground">{brandName}</span>
            </div>

            <div className="space-y-4">
              <h3 className="text-foreground text-base font-semibold">{newsletterTitle}</h3>
              <form
                className="relative flex max-w-sm items-center"
                onSubmit={handleSubmit}
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={newsletterPlaceholder}
                  required
                  className="bg-muted text-foreground focus-visible:ring-primary w-full rounded-xl border border-border py-3 pr-32 pl-4 text-sm outline-none transition-all focus-visible:ring-2 focus-visible:border-transparent"
                />
                <button
                  type="submit"
                  disabled={submitted}
                  className="bg-primary text-primary-foreground hover:brightness-105 active:scale-95 absolute right-1.5 h-9 rounded-lg px-5 text-xs font-bold transition-all shadow-sm"
                >
                  {submitted ? 'Subscribed ✓' : newsletterButtonText}
                </button>
              </form>
              <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
                {subtext || newsletterDescription}
              </p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-8">
            {linkGroups.map((group, idx) => (
              <div key={idx} className="space-y-4">
                <h4 className="text-foreground text-sm font-semibold tracking-tight">
                  {group.title}
                </h4>
                <ul className="space-y-3">
                  {group.links.map((link, linkIdx) => (
                    <li key={linkIdx}>
                      <a
                        href={link.href}
                        className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex items-center justify-center border-t border-border pt-8 text-center">
          <p className="text-muted-foreground text-xs">
            {copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer1;
