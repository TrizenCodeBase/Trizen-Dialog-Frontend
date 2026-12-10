import { ArrowRight, Check, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PricingPlan = {
  name: string;
  price: string;
  users: string;
};

const PRICING_PLANS: PricingPlan[] = [
  { name: 'Starter', price: '₹5,000', users: '10 Users' },
  { name: 'Growth', price: '₹15,000', users: '10 Users' },
  { name: 'Pro', price: '₹25,000', users: '20 Users' },
];

const PLATFORM_CAPABILITIES = [
  'Template management',
  'Campaign management',
  'Message delivery tracking',
  'Team inbox',
  'API integrations',
  'Outbound webhooks',
];

interface LandingPricingViewProps {
  headingLevel?: 'h1' | 'h2';
}

export function LandingPricingView({ headingLevel = 'h1' }: LandingPricingViewProps) {
  const Heading = headingLevel;

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="scroll-mt-24 bg-slate-50/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Plans & pricing
          </p>
          <Heading
            id="pricing-heading"
            className="mt-3 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
          >
            Choose a plan for your team
          </Heading>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Published plan prices are shown below. Contact our team to confirm feature inclusions, availability, and onboarding.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => (
            <article
              key={plan.name}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <h3 className="text-xl font-semibold text-slate-900">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {plan.price}
                </span>
                <span className="text-xs font-semibold uppercase text-slate-500">/ month</span>
              </div>
              <p className="mt-2 text-sm text-slate-500">{plan.users}</p>
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-sm leading-relaxed text-slate-600">
                  Contact sales for the feature inclusions and access options available with this plan.
                </p>
              </div>
              <Button
                variant="outline"
                className="mt-6 h-11 w-full justify-center gap-2 rounded-lg"
                asChild
              >
                <a
                  href={`mailto:contact@trizenventures.com?subject=${encodeURIComponent(`Trizen Dialog ${plan.name} plan details`)}`}
                >
                  Request plan details
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessageSquare className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">WhatsApp messaging capabilities</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                The platform includes the following product areas. Plan-specific availability and limits should be confirmed with sales.
              </p>
            </div>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_CAPABILITIES.map((capability) => (
              <li key={capability} className="flex items-center gap-2 text-sm text-slate-700">
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {capability}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
