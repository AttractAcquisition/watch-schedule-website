import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, List, Section, Strong } from "@/components/LegalPage";
import { LEGAL_ENTITY } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Watch Schedule" },
      {
        name: "description",
        content: "How Watch Schedule collects, uses and protects personal data.",
      },
    ],
  }),
  component: Privacy,
});

const ContactLink = ({ children = "contact form" }: { children?: string }) => (
  <a href="#contact" className="text-white underline underline-offset-2 hover:text-bronze">
    {children}
  </a>
);

function Privacy() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro={
        <p>
          This policy explains what personal data Watch Schedule collects when you visit
          watchschedule.com or use the app at app.watchschedule.com, why we collect it, and the
          choices you have. Watch Schedule is operated by <Strong>{LEGAL_ENTITY}</Strong> ("Watch
          Schedule", "we", "us").
        </p>
      }
    >
      <Section n={1} title="Two roles: your account, and your crew's data">
        <p>
          <Strong>Your account.</Strong> For the details of the captain, officer or manager who
          signs up, we decide how that data is used, so we are the <em>controller</em>.
        </p>
        <p>
          <Strong>Crew data you enter.</Strong> When you add crew names, departments, leave and
          watch history for your vessel, you (or the vessel's operator) decide what goes in and why.
          For that data we act as a <em>processor</em>: we store and process it only to provide the
          service to you, under your instructions and this policy. You are responsible for having a
          lawful basis to share your crew's details with us and for letting them know their data is
          used to build the watch schedule.
        </p>
      </Section>

      <Section n={2} title="What we collect">
        <List
          items={[
            <>
              <Strong>Account details:</Strong> name, email address, password (stored only as a
              secure hash by our authentication provider), role, and vessel name and particulars you
              enter.
            </>,
            <>
              <Strong>Vessel and crew data:</Strong> crew names, departments, eligibility, dated
              leave, charter periods, watch settings, generated schedules, fairness records and
              watch history.
            </>,
            <>
              <Strong>Uploaded files:</Strong> images of crew lists or past schedules you upload so
              we can read them for you.
            </>,
            <>
              <Strong>Messages to the schedule assistant:</Strong> questions you type into the
              in-app assistant and its replies.
            </>,
            <>
              <Strong>Contact form:</Strong> your name, email, optional vessel name, topic and
              message.
            </>,
            <>
              <Strong>Technical data:</Strong> standard server logs (such as IP address, browser
              type and time of request) kept by our hosting providers for security and reliability.
            </>,
          ]}
        />
      </Section>

      <Section n={3} title="Why we use it">
        <List
          items={[
            <>
              <Strong>To provide the service</Strong> — create and secure your account, generate and
              display schedules, keep fairness records, export PDFs. Legal basis: performance of our
              contract with you.
            </>,
            <>
              <Strong>To read uploads and answer assistant questions</Strong> — uploaded images and
              assistant messages are sent to our AI provider to extract crew and watch data and to
              explain the schedule. Legal basis: performance of contract.
            </>,
            <>
              <Strong>To reply to you</Strong> when you contact us. Legal basis: our legitimate
              interest in answering enquiries.
            </>,
            <>
              <Strong>To keep the service secure</Strong> and fix problems. Legal basis: legitimate
              interests.
            </>,
          ]}
        />
        <p>
          We do not sell personal data or use your vessel or
          crew data to train AI models.
        </p>
      </Section>

      <Section n={4} title="Who we share it with">
        <p>
          We use a small number of service providers ("sub-processors") who process data on our
          behalf under written agreements:
        </p>
        <List
          items={[
            <>
              <Strong>Supabase</Strong> — database, authentication, file storage and server
              functions. Data is hosted in the EU (Ireland).
            </>,
            <>
              <Strong>Anthropic</Strong> — AI processing of uploaded crew lists and past schedules,
              and the in-app schedule assistant. Anthropic does not use this data to train its
              models.
            </>,
            <>
              <Strong>GitHub Pages</Strong> — hosting of the website and app files.
            </>,
            <>
              <Strong>Meta Platforms</Strong> — with your permission, advertising measurement for landing-page visits, walkthrough plays, signup progress and first watch schedules.
            </>,
            <>
              <Strong>Google Fonts</Strong> — the website loads fonts from Google, which receives
              your IP address when you visit.
            </>,
          ]}
        />
        <p>
          We may also disclose data where required by law, or to protect our rights or the safety of
          others.
        </p>
      </Section>

      <Section n={5} title="International transfers">
        <p>
          Our main database is in the EU. Some providers (such as Anthropic and GitHub) may process
          data in the United States. Where data leaves the UK or EEA we rely on adequacy decisions
          or the European Commission's Standard Contractual Clauses, together with the providers'
          own security measures.
        </p>
      </Section>

      <Section n={6} title="How long we keep it">
        <List
          items={[
            <>
              Account, vessel and crew data: for as long as your account is active. When you delete
              crew or close your account, the data is deleted from the live database, and from
              backups within 30 days.
            </>,
            <>
              Uploaded images: kept with your vessel so you can re-run imports, and deleted with
              your account.
            </>,
            <>
              Billing records from the earlier paid period (Watch Schedule is now free; Stripe held
              the card details): as long as tax and accounting law requires (typically 6–10 years).
            </>,
            <>Contact form messages: up to 24 months after our last exchange.</>,
          ]}
        />
      </Section>

      <Section n={7} title="Cookies and local storage">
        <p>
          With your permission, the Meta Pixel uses browser and ad-click identifiers (including _fbp and _fbc) to measure visits, walkthrough plays, signup form views, successful submissions, verified registrations and first watch schedules. A seven-day cookie carries the most recent tagged paid visit to signup. With consent we save its publisher, campaign, ad set and ad identifiers with your account. Meta receives browser and connection information, such as your IP address. We do not include crew lists, rota details or account emails in these events. Use Cookie settings in the website footer to decline or withdraw. Your choice is remembered across the website and app for six months. The app stores a sign-in
          session in your browser's local storage so you stay logged in, and may remember small
          display preferences. These are strictly necessary for the service and are not used to
          track you.
        </p>
      </Section>

      <Section n={8} title="Security">
        <p>
          Data is encrypted in transit (HTTPS) and at rest. Each vessel's data is isolated at the
          database level so one account can never read another's. Access by our team is limited to
          what is needed to run and support the service.
        </p>
      </Section>

      <Section n={9} title="Your rights">
        <p>
          Depending on where you live, including under the UK and EU GDPR, you can ask to access,
          correct, delete or export your personal data, object to or restrict certain processing,
          and withdraw consent where we rely on it. Crew members whose data was entered by their
          vessel should usually contact the vessel first; we will help the vessel respond.
        </p>
        <p>
          To make a request, use our <ContactLink /> and choose "Privacy &amp; data request". You
          also have the right to complain to your local data protection authority.
        </p>
      </Section>

      <Section n={10} title="Children">
        <p>Watch Schedule is a professional tool and is not intended for anyone under 16.</p>
      </Section>

      <Section n={11} title="Changes and contact">
        <p>
          We will update this page when our practices change and change the date at the top. If a
          change is significant we will tell account holders by email or in the app. Questions? Use
          our <ContactLink />.
        </p>
      </Section>
    </LegalPage>
  );
}
