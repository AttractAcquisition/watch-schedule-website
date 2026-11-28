import { useId, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/site";

type Topic = "general" | "sales" | "support" | "privacy";
const TOPICS: { value: Topic; label: string }[] = [
  { value: "general", label: "General question" },
  { value: "sales", label: "Pricing & plans" },
  { value: "support", label: "Help with my account" },
  { value: "privacy", label: "Privacy & data request" },
];

const field =
  "mt-1.5 w-full border border-line bg-ink-3 px-3 py-2.5 text-[14px] text-white placeholder:text-mute-2 focus:border-bronze focus:outline-none";
const label = "block font-mono text-[10px] uppercase tracking-widest text-mute";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

export function ContactDialog({
  open,
  onOpenChange,
  initialTopic = "general",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTopic?: Topic;
}) {
  const id = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_contact_message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          p_name: form.get("name"),
          p_email: form.get("email"),
          p_vessel: form.get("vessel") || null,
          p_topic: form.get("topic"),
          p_message: form.get("message"),
          p_website: form.get("website") || null,
        }),
      });
      if (!res.ok) {
        // The RPC raises plain-language messages for validation and rate limits.
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        const known = res.status === 400 && body?.message;
        throw new Error(
          known ? body!.message : "We couldn't send your message. Please try again in a moment.",
        );
      }
      setStatus({ kind: "sent" });
    } catch (err) {
      setStatus({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "We couldn't send your message. Please try again in a moment.",
      });
    }
  }

  function handleOpenChange(next: boolean) {
    onOpenChange(next);
    // Reset after closing so the next open starts with a fresh form.
    if (!next) setTimeout(() => setStatus({ kind: "idle" }), 200);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto rounded-none border-line bg-ink-2 p-6 text-white sm:p-8 [&>button]:text-mute [&>button:hover]:text-white">
        {status.kind === "sent" ? (
          <div className="py-6 text-center">
            <div className="eyebrow text-mute">Message sent</div>
            <DialogTitle className="mt-3 text-2xl font-semibold tracking-tight">
              Thank you.
            </DialogTitle>
            <DialogDescription className="mt-3 text-[14px] leading-relaxed text-mute">
              We've received your message and will reply by email, usually within one working day.
            </DialogDescription>
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="mt-8 inline-flex h-11 items-center bg-bronze px-6 text-[14px] font-medium text-ink hover:bg-bronze/90"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div>
              <div className="eyebrow text-mute">Contact</div>
              <DialogTitle className="mt-3 text-2xl font-semibold tracking-tight">
                Get in touch
              </DialogTitle>
              <DialogDescription className="mt-2 text-[14px] leading-relaxed text-mute">
                Questions about Watch Schedule, pricing or your account. We reply by email.
              </DialogDescription>
            </div>
            <form onSubmit={onSubmit} className="mt-2 space-y-4" noValidate={false}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-name`} className={label}>
                    Name
                  </label>
                  <input
                    id={`${id}-name`}
                    name="name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-email`} className={label}>
                    Email
                  </label>
                  <input
                    id={`${id}-email`}
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    className={field}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-vessel`} className={label}>
                    Vessel{" "}
                    <span className="normal-case tracking-normal text-mute-2">(optional)</span>
                  </label>
                  <input
                    id={`${id}-vessel`}
                    name="vessel"
                    maxLength={120}
                    placeholder="M/Y …"
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-topic`} className={label}>
                    Topic
                  </label>
                  <select
                    id={`${id}-topic`}
                    name="topic"
                    defaultValue={initialTopic}
                    className={field}
                  >
                    {TOPICS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor={`${id}-message`} className={label}>
                  Message
                </label>
                <textarea
                  id={`${id}-message`}
                  name="message"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  className={`${field} resize-y`}
                />
              </div>
              {/* Honeypot: hidden from people and screen readers, filled by bots. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor={`${id}-website`}>Website</label>
                <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
              </div>
              {status.kind === "error" && (
                <p role="alert" className="text-[13px] text-red-300">
                  {status.message}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] leading-relaxed text-mute-2">
                  See our{" "}
                  <a href="/privacy" className="underline hover:text-white">
                    privacy policy
                  </a>{" "}
                  for how we handle your details.
                </p>
                <button
                  type="submit"
                  disabled={status.kind === "sending"}
                  className="inline-flex h-11 items-center bg-bronze px-6 text-[14px] font-medium text-ink hover:bg-bronze/90 disabled:opacity-60"
                >
                  {status.kind === "sending" ? "Sending…" : "Send message"}
                </button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
