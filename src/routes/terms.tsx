import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, List, Section, Strong } from "@/components/LegalPage";
import { GOVERNING_LAW, LEGAL_ENTITY } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Watch Schedule" },
      { name: "description", content: "The terms that apply to using Watch Schedule." },
    ],
  }),
  component: Terms,
});

const ContactLink = () => (
  <a href="#contact" className="text-white underline underline-offset-2 hover:text-bronze">
    contact form
  </a>
);

function Terms() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      intro={
        <p>
          These terms govern your use of Watch Schedule, the watch scheduling software at
          app.watchschedule.com and the website watchschedule.com (the "Service"), provided by{" "}
          <Strong>{LEGAL_ENTITY}</Strong> ("Watch Schedule", "we", "us"). By creating an account or
          using the Service you agree to them. If you use the Service on behalf of a vessel, owner
          or management company, you confirm you are authorised to accept these terms for them.
        </p>
      }
    >
      <Section n={1} title="The Service">
        <p>
          Watch Schedule helps captains and officers plan watch rotations: it generates schedules
          from your crew, settings, leave and charter periods, balances duties with its fairness
          engine, and lets you export and share the result. Features available to you depend on your
          plan (Solo, Dual or Triple Watch).
        </p>
      </Section>

      <Section n={2} title="Your responsibility for the watch bill">
        <p>
          <Strong>
            Watch Schedule is a planning aid. It does not replace the judgement of the Master or the
            officers responsible for the vessel.
          </Strong>{" "}
          You remain solely responsible for:
        </p>
        <List
          items={[
            <>reviewing every schedule before it is published or relied on;</>,
            <>
              safe manning, and ensuring each watch is stood by a suitably qualified and rested
              person;
            </>,
            <>
              compliance with STCW, MLC 2006 hours-of-rest rules, flag-state and port-state
              requirements, and your vessel's SMS; and
            </>,
            <>the accuracy of the crew, leave and settings information you enter.</>,
          ]}
        />
        <p>
          Some features use artificial intelligence (for example, reading uploaded crew lists or
          answering questions about a schedule). AI output can be incomplete or wrong; check it
          before relying on it.
        </p>
      </Section>

      <Section n={3} title="Accounts">
        <List
          items={[
            <>
              You must give accurate details and keep your login secure. You are responsible for
              activity under your account.
            </>,
            <>
              Tell us promptly through our <ContactLink /> if you believe your account has been
              compromised.
            </>,
            <>You must be at least 18 and using the Service for professional purposes.</>,
          ]}
        />
      </Section>

      <Section n={4} title="Price">
        <List
          items={[
            <>
              Vessels registered under the 1–31 December 2026 launch offer receive their first three months free, with every feature included. The offer is limited to the first 100 vessels and closes at the end of 31 December in Italy. Registration requires no payment details.
            </>,
            <>
              If we ever introduce paid plans, we will tell account holders at least 30 days in
              advance, and nothing will be charged without your explicit agreement. You can stop
              using the Service at any time.
            </>,
          ]}
        />
      </Section>

      <Section n={5} title="Your data">
        <p>
          You own the vessel, crew and schedule data you put into the Service ("Customer Data"). You
          give us permission to host, process and display it only as needed to provide and support
          the Service. Our{" "}
          <a href="/privacy" className="text-white underline underline-offset-2 hover:text-bronze">
            Privacy Policy
          </a>{" "}
          explains how we handle personal data, including where we act as a processor for crew data
          you enter. You confirm you have the right to upload Customer Data and that doing so does
          not breach anyone's rights.
        </p>
        <p>
          You can export your schedules at any time. After your account is closed we delete Customer
          Data as described in the Privacy Policy.
        </p>
      </Section>

      <Section n={6} title="Acceptable use">
        <p>You agree not to:</p>
        <List
          items={[
            <>
              access another vessel's data, or attempt to bypass security, rate limits or access
              controls;
            </>,
            <>
              reverse engineer, copy or resell the Service, or use it to build a competing product;
            </>,
            <>upload unlawful content, malware, or data you have no right to share; or</>,
            <>use automated means to overload or scrape the Service.</>,
          ]}
        />
        <p>
          We may suspend accounts that breach these terms or put the Service or other users at risk.
        </p>
      </Section>

      <Section n={7} title="Our intellectual property">
        <p>
          The Service, including its software, fairness engine, design and branding, belongs to us
          or our licensors. We grant you a non-exclusive, non-transferable right to use it for your
          vessel's operations while you have an account. Feedback you send us may be used to improve
          the Service without obligation to you.
        </p>
      </Section>

      <Section n={8} title="Availability and changes">
        <p>
          We work to keep the Service available and reliable but do not guarantee it will be
          uninterrupted or error-free, particularly given the connectivity conditions at sea. We may
          improve or change features; if we remove a core feature you rely on, we will give
          reasonable notice and you may cancel.
        </p>
      </Section>

      <Section n={9} title="Liability">
        <p>
          The Service is provided "as is". To the extent permitted by law, we exclude all implied
          warranties, and we are not liable for indirect or consequential losses, loss of profit,
          charter revenue or data, or for any decision taken on the basis of a schedule produced by
          the Service.
        </p>
        <p>
          Our total liability arising out of or in connection with the Service in any 12-month
          period is limited to the fees you paid us in that period. Nothing in these terms limits
          liability that cannot be limited by law, including for death or personal injury caused by
          negligence, or fraud.
        </p>
      </Section>

      <Section n={10} title="Ending the agreement">
        <p>
          You can stop using the Service and cancel at any time. We may terminate or suspend your
          access for material breach of these terms, or if required by law. Sections that by their
          nature should survive (including liability and governing law) continue after termination.
        </p>
      </Section>

      <Section n={11} title="Changes to these terms">
        <p>
          We may update these terms. We will change the date at the top and, for material changes,
          notify account holders at least 30 days in advance. Continuing to use the Service after a
          change takes effect means you accept it.
        </p>
      </Section>

      <Section n={12} title="Governing law and contact">
        <p>
          These terms are governed by the laws of {GOVERNING_LAW}, and its courts have exclusive
          jurisdiction, except where mandatory consumer law gives you the right to bring proceedings
          elsewhere. Questions about these terms? Use our <ContactLink />.
        </p>
      </Section>
    </LegalPage>
  );
}
