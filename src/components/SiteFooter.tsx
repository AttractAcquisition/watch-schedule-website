import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import watchScheduleLogo from "@/assets/watchschedule-logo-header-narrow.png";
import { ContactDialog } from "@/components/ContactDialog";

// Shared by the landing page and the legal pages. Section links are absolute
// ("/#features") so they also work from /privacy and /terms; on the landing
// page the browser treats them as in-page jumps.
export function SiteFooter() {
  const [contactOpen, setContactOpen] = useState(false);

  // watchschedule.com/#contact opens the form directly, so the link can be
  // shared or used from the app and emails.
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === "#contact") setContactOpen(true);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function onContactChange(open: boolean) {
    setContactOpen(open);
    if (!open && window.location.hash === "#contact") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  return (
    <footer className="bg-ink text-white border-t border-line-2">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-14 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center">
            <img
              src={watchScheduleLogo}
              alt="Watch Schedule"
              className="w-[3.2cm] h-auto object-contain"
            />
          </div>
          <p className="mt-4 text-mute text-[14px] max-w-sm leading-relaxed">
            Built exclusively for superyacht watchkeeping operations.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-mute-2">
            watchschedule.com
          </p>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-mute-2">Product</div>
          <ul className="mt-4 space-y-2.5 text-[14px] text-mute">
            <li>
              <a href="/#features" className="hover:text-white">
                Features
              </a>
            </li>
            <li>
              <a href="/#pricing" className="hover:text-white">
                Pricing
              </a>
            </li>
            <li>
              <a href="/#faq" className="hover:text-white">
                FAQ
              </a>
            </li>
          </ul>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-mute-2">Company</div>
          <ul className="mt-4 space-y-2.5 text-[14px] text-mute">
            <li>
              <button type="button" onClick={() => window.dispatchEvent(new Event("ws-cookie-settings"))} className="hover:text-white">Cookie settings</button>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white">
                Privacy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white">
                Terms
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="hover:text-white"
              >
                Contact
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line-2">
        <div className="mx-auto max-w-7xl px-5 lg:px-8 py-5 flex flex-wrap items-center justify-between text-[11px] font-mono uppercase tracking-widest text-mute-2 gap-2">
          <div>© {new Date().getFullYear()} Watch Schedule</div>
          <div>Standardising watch scheduling across the world's leading superyachts.</div>
        </div>
      </div>
      <ContactDialog open={contactOpen} onOpenChange={onContactChange} />
    </footer>
  );
}
