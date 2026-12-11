import { ArrowRight, Check, MessageSquare } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar';
import { WhatsAppSuiteCapabilities } from '@/features/landing/components/WhatsAppSuiteCapabilities';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { Seo, SITE_URL } from '@/components/seo/Seo';

const workflow = [
  'Connect your WhatsApp Business account.', 'Prepare and manage approved message templates.',
  'Send from the console or trigger messages from your systems.',
  'Track delivery and follow up on customer conversations.',
];

export function WhatsAppSuitePage() {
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
    '@type': 'Service',
    name: 'Trizen Dialog WhatsApp Messaging',
    provider: { '@type': 'Organization', name: 'Trizen Dialog', url: SITE_URL },
    serviceType: 'WhatsApp Business messaging platform',
    url: `${SITE_URL}/whatsapp-messaging`,
  };

  return (
    <div className="landing min-h-screen bg-background">
      <Seo
        title="WhatsApp Messaging Platform - Templates, Campaigns & Inbox | Trizen Dialog"
        description="Manage WhatsApp templates, campaigns, team inbox conversations, message delivery, and customer notifications from one workspace."
        path="/whatsapp-messaging"
        structuredData={structuredData}
      />
      <LandingNavbar />

      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
                WhatsApp &amp; Messaging
              </p>
              <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 lg:text-5xl">
                WhatsApp messaging, managed in one place.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Trizen Dialog is a workspace for businesses to manage WhatsApp
                templates, send messages, follow delivery, run campaigns, and
                handle customer conversations—without piecing together separate
                tools and manual processes.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/signup">
                    Get started <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="mailto:contact@trizenventures.com?subject=Trizen%20Dialog%20Enquiry">
                    Talk to our team
                  </a>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-xl shadow-indigo-950/5 sm:p-7">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <MessageSquare className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-slate-900">WhatsApp operations</p>
                  <p className="text-sm text-slate-500">A single workflow for your team</p>
                </div>
              </div>
              <ul className="mt-5 space-y-4">
                {[
                  'Manage templates and approval status',
                  'Send messages and track delivery',
                  'Coordinate customer conversations',
                  'Connect your systems with APIs and webhooks',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                    <Check className="mt-1 size-4 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <nav aria-label="Explore the WhatsApp suite" className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-4 sm:px-6 lg:px-8">
            <span className="mr-1 text-sm font-medium text-slate-500">Explore:</span>
            {[
              { label: 'Templates', id: 'templates' },
              { label: 'Messages', id: 'messages' },
              { label: 'Team Inbox', id: 'team-inbox' },
              { label: 'Campaigns', id: 'campaigns' },
            ].map((item) => (
              <Link
                key={item.id}
                to={`/whatsapp-messaging#${item.id}`}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-800"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        <WhatsAppSuiteCapabilities />

        <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
                From setup to follow-up
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
                Use the workspace for day-to-day operations, and connect your
                own systems when messages need to be triggered by business
                events.
              </p>
            </div>
            <ol className="space-y-4">
              {workflow.map((step, index) => (
                <li key={step} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">
                    {index + 1}
                  </span>
                  <span className="pt-1 text-sm leading-6 text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-16 text-center sm:py-20">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
              Make WhatsApp easier to operate.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              See how Trizen Dialog can fit your messaging and customer
              communication workflows.
            </p>
            <Button asChild size="lg" className="mt-7">
              <a href="mailto:contact@trizenventures.com?subject=Trizen%20Dialog%20Enquiry">
                Talk to our team <ArrowRight className="ml-2 size-4" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
