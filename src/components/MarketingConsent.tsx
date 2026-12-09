import { useEffect, useState } from "react";

const choice = () => document.cookie.split("; ").find(c => c.startsWith("ws_marketing="))?.split("=")[1];
let pageTracked = false;
async function trackLanding() {
  if (pageTracked || location.pathname !== "/" || location.hostname !== "watchschedule.com") return;
  // Only campaign parameters and ordinary page anchors belong in the landing-page event.
  const url = new URL(location.href);
  if ([...url.searchParams.keys()].some(key => !/^(utm_[a-z_]+|fbclid)$/.test(key)) ||
      /[=?&]/.test(url.hash)) return;
  pageTracked = true;
  try {
    const modulePath = "/meta-measurement.js";
    const { measure } = await import(/* @vite-ignore */ modulePath);
    if (!await measure("PageView")) pageTracked = false;
  } catch { pageTracked = false; }
}

export function MarketingConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    setOpen(!choice() || location.hash === "#cookie-settings");
    if (choice() === "allow") void trackLanding();
    addEventListener("ws-cookie-settings", show);
    return () => removeEventListener("ws-cookie-settings", show);
  }, []);
  function choose(allow: boolean) {
    const domain = location.hostname.endsWith("watchschedule.com") ? "; Domain=watchschedule.com" : "";
    document.cookie = `ws_marketing=${allow ? "allow" : "deny"}; Path=/; Max-Age=15552000; SameSite=Lax; Secure${domain}`;
    setOpen(false);
    if (allow) {
      (window as Window & { fbq?: (...args: unknown[]) => void }).fbq?.("consent", "grant");
      void trackLanding();
    } else {
      (window as Window & { fbq?: (...args: unknown[]) => void }).fbq?.("consent", "revoke");
      for (const key of ["_fbc", "_fbp"]) {
        document.cookie = key + "=; Path=/; Max-Age=0; Secure" + domain;
        document.cookie = key + "=; Path=/; Max-Age=0; Secure";
      }
    }
  }
  if (!open) return null;
  return <section aria-label="Advertising cookie preferences" className="fixed bottom-3 left-3 right-3 z-[100] mx-auto max-w-2xl rounded-lg border border-line bg-ink p-4 text-sm text-white shadow-lg">
    <p>Allow advertising cookies so we can measure which ads lead to visits, verified signups and first crew watch schedules? You can change your choice in Cookie settings. <a className="underline" href="/privacy">Privacy policy</a></p>
    <div className="mt-3 flex gap-3">{([["Decline", false], ["Allow", true]] as const).map(([label, value]) =>
      <button key={label} onClick={() => choose(value)} className="rounded border border-white/60 px-4 py-2">{label}</button>)}</div>
  </section>;
}
