import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar';
import { Seo } from '@/components/seo/Seo';

const contactOptions = [
  {
    title: 'Email our team',
    description: 'Tell us about your messaging needs or ask a question.',
    detail: 'contact@trizenventures.com',
    href: 'mailto:contact@trizenventures.com',
    icon: Mail,
  },
  {
    title: 'Call our team',
    description: 'Speak with us about Trizen Dialog and your business workflows.',
    detail: '+91 8639648822',
    href: 'tel:+918639648822',
    icon: Phone,
  },
];

export function ContactPage() {
  return (
    <div className="landing min-h-screen bg-background">
      <Seo
        title="Contact Trizen Dialog - WhatsApp Messaging Sales & Support"
        description="Contact the Trizen Dialog team by email or phone for WhatsApp messaging workflows, integrations, pricing, and platform questions."
        path="/contact"
      />
      <LandingNavbar />
      <main>
        <section className="border-b border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
              Contact us
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Let&apos;s talk about your customer communications.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Our team can help you understand how Trizen Dialog fits your
              WhatsApp messaging workflows and answer questions about getting started.
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Get in touch
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {contactOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <li key={option.title}>
                    <a
                      href={option.href}
                      className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/50"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-indigo-700">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-slate-900">{option.title}</span>
                        <span className="mt-1 block text-sm leading-6 text-slate-600">{option.description}</span>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700">
                          {option.detail}
                          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="mt-8 text-sm text-slate-600">
              Want to learn more first?{' '}
              <Link to="/about" className="font-medium text-indigo-700 underline-offset-4 hover:underline">
                About Trizen Dialog
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
