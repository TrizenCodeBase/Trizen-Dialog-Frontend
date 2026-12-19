import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar';
import { Seo } from '@/components/seo/Seo';

const commitments = [
  {
    title: 'One messaging workspace',
    description: 'Bring templates, campaigns, messages, and customer conversations together for your team.',
  },
  {
    title: 'Clear delivery visibility',
    description: 'Follow message status and delivery events from send through customer receipt.',
  },
  {
    title: 'Connected business systems',
    description: 'Use APIs and webhooks to connect customer messaging to the tools you already use.',
  },
];

export function AboutPage() {
  return (
    <div className="landing min-h-screen bg-background">
      <Seo
        title="About Trizen Dialog - WhatsApp Business Messaging Workspace"
        description="Learn how Trizen Dialog brings WhatsApp templates, campaigns, conversations, delivery tracking, APIs, and webhooks into one workspace."
        path="/about"
      />
      <LandingNavbar />
      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
              About Trizen Dialog
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Business messaging, brought together in one workspace.
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg">
              Trizen Dialog is a business messaging and communication platform by
              <a
                href="https://trizenventures.com?utm_source=chatgpt.com"
                className="text-indigo-700 underline underline-offset-2 hover:text-indigo-800"
              >
                {" "}Trizen Ventures
              </a>
              , designed to help businesses manage WhatsApp
              communication, message templates, campaigns, customer conversations,
              delivery updates, and system integrations in one unified workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/whatsapp-messaging">
                  Explore the platform <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">Contact our team</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
                What we bring together
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Give teams the tools to send useful updates and continue customer
                conversations without stitching together separate workflows.
              </p>
            </div>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {commitments.map((item) => (
                <li key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <CheckCircle2 className="size-5 text-indigo-600" aria-hidden="true" />
                  <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
