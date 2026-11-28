import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import watchScheduleLogo from "@/assets/watchschedule-logo-header-narrow.png";
import { SiteFooter } from "@/components/SiteFooter";
import { LEGAL_UPDATED, SIGN_IN } from "@/lib/site";

// Shell for /privacy and /terms: a slim header, a readable single column and
// the shared footer (which carries the contact form).
export function LegalPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ink text-white">
      <header className="border-b border-line-2">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link to="/" aria-label="Watch Schedule home" className="flex items-center">
            <img
              src={watchScheduleLogo}
              alt="Watch Schedule"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <div className="flex items-center gap-5 text-[13px] text-mute">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <a href={SIGN_IN} className="hover:text-white">
              Sign In
            </a>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-14 lg:px-8 lg:py-20">
        <div className="eyebrow text-mute">{eyebrow}</div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-mute-2">
          Last updated {LEGAL_UPDATED}
        </p>
        <div className="mt-6 text-[16px] leading-relaxed text-mute">{intro}</div>
        <div className="legal mt-10 space-y-10 text-[15px] leading-relaxed text-mute">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[19px] font-semibold tracking-tight text-white">
        <span className="mr-2 font-mono text-[13px] text-bronze">{String(n).padStart(2, "0")}</span>
        {title}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2 pl-5 [list-style:square] marker:text-bronze">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export const Strong = ({ children }: { children: ReactNode }) => (
  <strong className="font-medium text-white">{children}</strong>
);
