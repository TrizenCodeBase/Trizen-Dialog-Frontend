import { ArrowRight, Check, KeyRound, Plug, Webhook } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CodeSnippet } from '@/features/integrations/components/CodeSnippet';
import { SendApiCard } from '@/features/integrations/components/ApiReferenceSection';
import {
  API_BASE_URL,
  WEBHOOK_EVENTS,
  WEBHOOK_PAYLOAD_EXAMPLE,
} from '@/features/integrations/constants';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar';
import { Seo, SITE_URL } from '@/components/seo/Seo';

const setupSteps = [
  'Connect a WhatsApp Business account.',
  'Create and get approval for a message template.',
  'Create an API key with the required permissions.',
  'Send messages and receive delivery updates.',
];

export function IntegrationsAndApisPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }, [hash]);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'Trizen Dialog WhatsApp API and Webhook Integration',
    description: 'Integrate approved WhatsApp template messaging and delivery webhooks with the Trizen Dialog API.',
    url: `${SITE_URL}/developer-integrations`,
    publisher: { '@type': 'Organization', name: 'Trizen Dialog', url: SITE_URL },
  };

  return (
    <div className="landing min-h-screen bg-background">
      <Seo
        title="WhatsApp API & Webhooks - Developer Integrations | Trizen Dialog"
        description="Send approved WhatsApp template messages and receive delivery, read, and status events with Trizen Dialog APIs and webhooks."
        path="/developer-integrations"
        structuredData={structuredData}
      />
      <LandingNavbar />

      <main>
        <section id="integrations" tabIndex={-1} className="scroll-mt-24 border-b border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-indigo-700">
                <Plug className="size-3.5" aria-hidden="true" />
                Developer tools
              </p>
              <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Connect your applications to WhatsApp messaging.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                Use Dialog APIs to send approved template messages from your
                systems, then receive delivery and read updates through webhooks.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <a href="#api-documentation">
                    Explore API reference <ArrowRight className="ml-2 size-4" />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/api-keys">
                    Manage API keys <KeyRound className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-xl shadow-indigo-950/5 sm:p-7">
              <h2 className="font-semibold text-slate-900">A simple integration workflow</h2>
              <ol className="mt-5 space-y-4">
                {setupSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                      {index + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
                <Check className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                Retry safely using an idempotency key.
              </p>
            </div>
          </div>
        </section>

        <nav aria-label="Explore developer tools" className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-4 sm:px-6 lg:px-8">
            <span className="mr-1 text-sm font-medium text-slate-500">Explore:</span>
            {[
              { label: 'API keys', href: '#api-keys' },
              { label: 'API reference', href: '#api-documentation' },
              { label: 'Webhooks', href: '#outbound-webhooks' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-800"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        <section
          id="api-documentation"
          tabIndex={-1}
          aria-labelledby="api-documentation-heading"
          className="scroll-mt-24 py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                API reference
              </p>
              <h2 id="api-documentation-heading" className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Send WhatsApp messages from your systems
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Authenticate with an API key and send an approved template to a
                customer. Requests use the Dialog API at{' '}
                <code className="break-all text-foreground">{API_BASE_URL}</code>.
              </p>
            </div>
            <SendApiCard />
          </div>
        </section>

        <section
          id="api-keys"
          tabIndex={-1}
          aria-labelledby="api-keys-heading"
          className="scroll-mt-24 border-y border-slate-200 bg-slate-50 py-14 sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <KeyRound className="size-5" aria-hidden="true" />
              </span>
              <h2 id="api-keys-heading" className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
                Authenticate API requests with API keys
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">
                Create a key in your Dialog workspace and include it as a bearer
                token when calling the API. Keep the key private and rotate it
                if it may have been exposed.
              </p>
              <code className="mt-5 inline-block max-w-full break-all rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
                Authorization: Bearer td_YOUR_API_KEY
              </code>
            </div>
            <Button asChild size="lg">
              <Link to="/api-keys">
                Manage API keys <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </section>

        <section
          id="outbound-webhooks"
          tabIndex={-1}
          aria-labelledby="webhooks-heading"
          className="scroll-mt-24 border-y border-slate-200 bg-slate-50 py-14 sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <Webhook className="size-5" aria-hidden="true" />
              </span>
              <h2 id="webhooks-heading" className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
                Follow delivery with webhooks
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Receive message lifecycle events on your server instead of
                repeatedly checking for status changes.
              </p>
              <ul className="mt-6 space-y-3">
                {WEBHOOK_EVENTS.map(({ event, when }) => (
                  <li key={event} className="rounded-lg border border-slate-200 bg-white p-3">
                    <code className="text-xs font-semibold text-indigo-800">{event}</code>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{when}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-100 sm:p-5">
              <p className="mb-3 text-sm font-semibold">Example event payload</p>
              <CodeSnippet code={WEBHOOK_PAYLOAD_EXAMPLE} />
            </div>
          </div>
        </section>

        <section className="py-14 text-center sm:py-20">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
              Ready to connect your systems?
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Set up an integration in Dialog and start building with the API.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/integrations">Open integrations</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/api-keys">Manage API keys</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
