import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/context/AuthProvider';
import { useEffect } from 'react';
import {
  LandingDeveloperIntegrations,
  LandingFaq,
  LandingHowItWorks,
  LandingIndustries,
  LandingProductShowcase,
  LandingUseCases,
  LandingVisionSection,
  LandingWhyTrizenDialog,
} from '@/features/landing/components/LandingContentSections';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingPricingView } from '@/features/landing/components/LandingPricingView';
import { LandingNavbar } from '@/features/landing/components/LandingNavbar';
import { WhatsAppCrowdHero } from '@/components/ui/whatsapp-crowd-hero';
import { Seo, SITE_URL } from '@/components/seo/Seo';
import { LANDING_FEATURES, LANDING_FAQS } from '@/features/landing/constants';

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const isPricing = location.pathname === '/pricing' || location.search.includes('tab=pricing');
  const getStartedHref = isAuthenticated ? '/overview' : '/signup';
  const getStartedLabel = isAuthenticated ? 'Open workspace' : 'Get Started';

  useEffect(() => {
    const headings = document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main h4, main h5, main h6');
    headings.forEach((heading, index) => {
      if (!heading.id) heading.id = `section-heading-${index + 1}`;
    });
    document.querySelectorAll<HTMLImageElement>('main img').forEach((image) => {
      if (!image.closest('[aria-hidden="true"]')) image.loading = 'lazy';
      const setDimensions = () => {
        if (image.naturalWidth && !image.getAttribute('width')) image.setAttribute('width', String(image.naturalWidth));
        if (image.naturalHeight && !image.getAttribute('height')) image.setAttribute('height', String(image.naturalHeight));
      };
      if (image.complete) setDimensions();
      else image.addEventListener('load', setDimensions, { once: true });
    });
  }, []);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Trizen Dialog',
        url: SITE_URL,
        logo: `${SITE_URL}/trizen-dialog-logo.webp`,
        description: 'Trizen Dialog helps businesses manage WhatsApp messaging, templates, campaigns, customer conversations, APIs, and delivery tracking.',
        address: { '@type': 'PostalAddress', addressCountry: 'IN' },
        sameAs: ['https://trizenventures.com/'],
        author: { '@type': 'Organization', name: 'Trizen Ventures', url: 'https://trizenventures.com/' },
        dateModified: '2026-12-26',
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/` },
        publisher: { '@type': 'Organization', name: 'Trizen Ventures', url: 'https://trizenventures.com/' },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+91-8639648822',
          contactType: 'sales',
          email: 'contact@trizenventures.com',
        },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Trizen Dialog',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        description: 'WhatsApp Business messaging workspace for templates, campaigns, customer conversations, APIs, and delivery tracking.',
        url: `${SITE_URL}/`,
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/` },
        featureList: ['Approved WhatsApp templates', 'Campaign management', 'Customer conversations', 'Delivery tracking', 'APIs and webhooks'],
        screenshot: `${SITE_URL}/landing-bg.png`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR', url: `${SITE_URL}/pricing`, availability: 'https://schema.org/OnlineOnly' },
      },
      {
        '@type': 'FAQPage',
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/#faq` },
        description: 'Answers about Trizen Dialog WhatsApp Business messaging, templates, campaigns, and delivery tracking.',
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#hero-heading', '#solutions-heading', '#faq-heading'] },
        mainEntity: LANDING_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          text: item.question,
          suggestedAnswer: { '@type': 'Answer', text: item.answer },
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
          dateCreated: '2026-12-26',
        })),
      },
    ],
  };

  return (
    <div className="landing min-h-screen bg-background">
      <Seo
        title={isPricing
          ? 'Trizen Dialog Pricing - WhatsApp Business Messaging Plans'
          : 'Trizen Dialog - WhatsApp Business Communication Platform'}
        description={isPricing
          ? 'Review Trizen Dialog plans and choose WhatsApp messaging, campaigns, templates, inbox, and API tools for your business.'
          : 'Manage approved WhatsApp templates, campaigns, customer conversations, delivery tracking, APIs, and webhooks in Trizen Dialog.'}
        path={isPricing ? '/pricing' : '/'}
        structuredData={isPricing ? undefined : structuredData}
      />
      <LandingNavbar />

      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg">Skip to main content</a>

      <main id="main-content">
        {isPricing ? (
          <LandingPricingView />
        ) : (
          <>
            <section
              aria-labelledby="hero-heading"
              className="relative overflow-hidden border-b border-border/60"
            >
          <div className="relative z-10 w-full">
            <WhatsAppCrowdHero
              getStartedHref={getStartedHref}
              getStartedLabel={getStartedLabel}
            />
          </div>
        </section>

        <LandingUseCases />

        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
            <div className="max-w-lg">
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything in one console
              </h2>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-base">
                Built for teams shipping on WhatsApp Business Platform.
              </p>
            </div>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {LANDING_FEATURES.map((feature) => (
                <li
                  id={feature.id}
                  key={feature.id}
                  className="flex min-w-0 scroll-mt-24 gap-4 border-b border-border/70 py-5 first:pt-0"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <feature.icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold tracking-tight">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <LandingVisionSection />

        <LandingProductShowcase />

        <LandingHowItWorks />

        <LandingDeveloperIntegrations />

        <LandingIndustries />

        <LandingWhyTrizenDialog />

        <LandingPricingView headingLevel="h2" />

        <LandingFaq />

        <section
          className="relative isolate overflow-hidden bg-[#302e67] py-16 text-white sm:py-20"
          style={{
            background:
              'linear-gradient(180deg, #302e67 0%, #25244f 58%, #171a2f 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/4 h-3/4 opacity-40"
            style={{
              background:
                'radial-gradient(55% 50% at 50% 45%, rgba(76,82,180,0.4) 0%, rgba(20,22,60,0.22) 45%, rgba(5,5,15,0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'radial-gradient(circle at 8% 18%, rgba(255,255,255,0.7) 1px, transparent 1.5px), radial-gradient(circle at 19% 73%, rgba(255,255,255,0.5) 1px, transparent 1.5px), radial-gradient(circle at 32% 36%, rgba(255,255,255,0.55) 1px, transparent 1.5px), radial-gradient(circle at 47% 84%, rgba(255,255,255,0.6) 1px, transparent 1.5px), radial-gradient(circle at 61% 21%, rgba(255,255,255,0.5) 1px, transparent 1.5px), radial-gradient(circle at 76% 66%, rgba(255,255,255,0.65) 1px, transparent 1.5px), radial-gradient(circle at 91% 30%, rgba(255,255,255,0.55) 1px, transparent 1.5px)',
            }}
          />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Ready to simplify your business communication?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-slate-200">
              Connect your WhatsApp Business account, prepare approved templates, and manage your business messaging from one platform.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                variant="secondary"
                className="landing-cta-hover h-11 rounded-xl bg-primary-foreground px-6 text-primary hover:bg-primary-foreground/90"
                asChild
              >
                <Link to={getStartedHref}>
                  {getStartedLabel}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border-primary-foreground/50 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                asChild
              >
                <a href="mailto:contact@trizenventures.com?subject=Trizen%20Dialog%20Sales%20Enquiry">
                  <Mail className="size-4" aria-hidden="true" />
                  Talk to Sales
                </a>
              </Button>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <LandingFooter />
    </div>
  );
}
