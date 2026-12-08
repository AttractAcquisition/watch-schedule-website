import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SIGN_UP } from "@/lib/site";

export interface LaunchOfferStatus {
  claimed: number;
  capacity: number;
  closesAt: string;
  firstWeekVessels: number;
}

const dismissedKey = "watchschedule:launch-vessel-offer:dismissed";

function dismissed() {
  try {
    return localStorage.getItem(dismissedKey) === "1";
  } catch {
    return false;
  }
}

export function LaunchOffer({ getStatus }: { getStatus: (signal: AbortSignal) => Promise<LaunchOfferStatus | null> }) {
  const [offer, setOffer] = useState<LaunchOfferStatus | null>(null);
  const [now, setNow] = useState(0);
  const closed = useRef(false);

  useEffect(() => {
    if (dismissed()) return;
    const controller = new AbortController();
    let timer: number;
    async function refresh() {
      if (controller.signal.aborted || closed.current || dismissed()) return;
      try {
        const status = await getStatus(controller.signal);
        if (controller.signal.aborted || closed.current) return;
        const current = Date.now();
        if (!status || !Number.isInteger(status.claimed) || status.claimed < 0 ||
            status.capacity !== 100 || status.claimed >= status.capacity ||
            !(Date.parse(status.closesAt) > current)) {
          setOffer(null);
          return;
        }
        if (!document.hidden && !document.querySelector('[role="dialog"]:not([data-launch-offer])')) {
          setNow(current);
          setOffer(status);
        }
        timer = window.setTimeout(refresh, Math.min(60_000, Date.parse(status.closesAt) - current));
      } catch {
        if (!controller.signal.aborted) setOffer(null);
      }
    }
    timer = window.setTimeout(refresh, 10_000);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [getStatus]);

  function dismiss() {
    closed.current = true;
    setOffer(null);
    try { localStorage.setItem(dismissedKey, "1"); } catch { /* Session dismissal still applies. */ }
  }

  useEffect(() => {
    if (!offer) return;
    const expiry = window.setTimeout(() => setOffer(null), Math.max(0, Date.parse(offer.closesAt) - Date.now()));
    return () => window.clearTimeout(expiry);
  }, [offer]);

  if (!offer) return null;
  const end = new Date(offer.closesAt);
  const minutes = Math.ceil((end.getTime() - now) / 60_000);
  const deadline = minutes <= 1440
    ? `in ${Math.floor(minutes / 60)}h ${minutes % 60}m`
    : end.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

  return (
    <Dialog open onOpenChange={(open) => { if (!open) dismiss(); }}>
      <DialogContent data-launch-offer className="w-[calc(100%-2rem)] max-h-[90dvh] overflow-y-auto border-line bg-ink p-6 text-bone sm:p-9 motion-reduce:animate-none!">
        <DialogTitle className="pr-5 text-3xl font-semibold leading-tight tracking-tight">
          Get your vessel’s first 3 months free
        </DialogTitle>
        <DialogDescription className="text-base leading-relaxed text-mute">
          {offer.firstWeekVessels} vessels joined Watch Schedule in our first 7 days. Register your vessel and start building your crew’s next watch schedule.
        </DialogDescription>
        <div className="mt-2">
          <strong>{offer.capacity - offer.claimed} of {offer.capacity} places left</strong>
          <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className="launch-offer-fill h-full origin-left bg-bronze" style={{ width: `${100 * offer.claimed / offer.capacity}%` }} />
          </div>
        </div>
        <p className="text-sm text-mute">Registration closes {deadline} or when all 100 places are claimed, whichever comes first.</p>
        <a href={SIGN_UP} onClick={dismiss} className="rounded-sm bg-bronze px-4 py-3 text-center font-semibold text-ink hover:bg-bronze/90">Claim my vessel’s 3 free months</a>
        <button type="button" onClick={dismiss} className="py-2 text-sm text-mute underline underline-offset-4">Maybe later</button>
      </DialogContent>
    </Dialog>
  );
}
