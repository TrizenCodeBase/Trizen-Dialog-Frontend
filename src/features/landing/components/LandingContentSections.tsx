import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Inbox,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  Pause,
  PhoneCall,
  Play,
  Plug,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ContainerScroll } from '@/components/ui/container-scroll-animation';
import { TiltedGridHero } from '@/components/ui/tilted-grid-hero';
import * as Tabs from '@radix-ui/react-tabs';
import {
  LANDING_FAQS,
  LANDING_INDUSTRIES,
  LANDING_STEPS,
  LANDING_USE_CASES,
} from '@/features/landing/constants';

const API_REQUEST_EXAMPLE = `POST /messages
Authorization: Bearer td_YOUR_API_KEY
Content-Type: application/json

{
  "template": "order_update",
  "language": "en",
  "to": "919876543210",
  "variables": {
    "customerName": "Alex",
    "orderId": "2048"
  },
  "idempotencyKey": "order-2048"
}`;

const INDUSTRY_IMAGES = LANDING_INDUSTRIES.map((industry) => ({
  src: industry.image,
  alt: industry.imageAlt,
  title: industry.title,
  description: industry.description,
}));

export function LandingUseCases() {
  const previewTones = {
    emerald: 'bg-emerald-50',
    sky: 'bg-sky-50',
    violet: 'bg-violet-50',
    amber: 'bg-amber-50',
  } as const;

  return (
    <section
      id="solutions"
      aria-labelledby="solutions-heading"
      className="scroll-mt-24 border-y border-border/60 bg-muted/30 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Business communication solutions
          </p>
          <h2 id="solutions-heading" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Keep every customer in the loop
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Use approved WhatsApp templates to send the updates your customers need, from one messaging workspace.
          </p>
          <p className="mt-3 inline-flex rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            Message examples are illustrative and are not connected to live customer data.
          </p>
        </div>

        <ul className="mx-auto mt-10 grid items-stretch gap-5 md:grid-cols-2">
          {LANDING_USE_CASES.map((useCase) => {
            const Icon = useCase.icon;

            return (
              <li
                id={useCase.id}
                key={useCase.id}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none"
              >
                <div
                  aria-hidden="true"
                  className={`relative flex h-40 shrink-0 items-center justify-center overflow-hidden p-4 ${previewTones[useCase.preview.tone]}`}
                >
                  <span className="absolute -right-5 -top-8 size-28 rounded-full border-[18px] border-white/40" />
                  <span className="absolute -bottom-12 -left-7 size-32 rounded-full border-[18px] border-white/40" />
                  <div className="relative w-full max-w-[340px] rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-md shadow-slate-900/5 transition-transform duration-200 group-hover:scale-[1.01] motion-reduce:transform-none motion-reduce:transition-none">
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-800">Your Business</p>
                        <p className="text-[10px] text-slate-500">WhatsApp update</p>
                      </div>
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                    </div>
                    <p className="mt-2 rounded-lg rounded-tl-none bg-slate-50 px-3 py-2.5 text-[11px] leading-relaxed text-slate-700">
                      {useCase.preview.message}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-500">
                      <span className="truncate">{useCase.preview.detail}</span>
                      <span className="shrink-0">Preview</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-semibold tracking-tight">{useCase.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{useCase.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const VISION_PRODUCTS = [
  {
    id: 'whatsapp-messaging',
    title: 'WhatsApp Business Messaging',
    status: 'AVAILABLE NOW',
    description:
      'Manage your business messaging from one centralized platform with WhatsApp Business API, approved templates, campaigns, customer notifications, and delivery tracking.',
    icon: MessageSquare,
    features: [
      'WhatsApp Business API',
      'Template Management',
      'Campaign Management',
      'Customer Notifications',
      'Team Inbox',
      'Message Delivery Tracking',
    ],
    available: true,
  },
  {
    id: 'voice-calling',
    title: 'Voice & Calling Communication',
    status: 'COMING SOON',
    description:
      'We are expanding Trizen Dialog to support business voice communication, helping companies manage customer calls and phone-based interactions from the same platform.',
    icon: PhoneCall,
    features: [
      'Business Virtual Phone Numbers',
      'Incoming and Outgoing Calls',
      'Cloud Telephony',
      'Call Management and History',
      'IVR and Call Routing',
      'Call Analytics',
    ],
    available: false,
  },
] as const;

export function LandingVisionSection() {
  const [activeProduct, setActiveProduct] = useState<string>(VISION_PRODUCTS[0].id);

  return (
    <section
      id="business-communication-vision"
      aria-labelledby="business-communication-vision-heading"
      className="scroll-mt-24 border-y border-border/60 bg-muted/30 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Our Vision
          </p>
          <h2
            id="business-communication-vision-heading"
            className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            One Platform. Every Way to Connect.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Bring your business communication together with Trizen Dialog. Manage WhatsApp messaging today and look forward to voice communication capabilities coming to the platform.
          </p>
        </div>

        <Tabs.Root
          value={activeProduct}
          onValueChange={setActiveProduct}
          className="mt-8"
        >
          <Tabs.List
            aria-label="Communication products"
            className="relative isolate mx-auto grid w-full max-w-xl grid-cols-2 rounded-xl border border-border bg-background p-1"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-1 left-1 z-0 w-[calc(50%-0.25rem)] rounded-lg bg-primary shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none ${
                activeProduct === VISION_PRODUCTS[1].id
                  ? 'translate-x-full'
                  : 'translate-x-0'
              }`}
            />
            {VISION_PRODUCTS.map((product) => {
              const ProductIcon = product.icon;

              return (
                <Tabs.Trigger
                  key={product.id}
                  value={product.id}
                  className="relative z-10 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-transparent bg-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=active]:border-transparent data-[state=active]:bg-transparent data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  <ProductIcon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{product.available ? 'WhatsApp Messaging' : 'Voice & Calling'}</span>
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>

          {VISION_PRODUCTS.map((product) => {
            const ProductIcon = product.icon;

            return (
              <Tabs.Content
                key={product.id}
                value={product.id}
                className="mt-6 focus-visible:outline-none"
              >
                <article
                  className={`grid gap-8 rounded-3xl border p-6 shadow-sm transition duration-300 hover:shadow-lg motion-reduce:transition-none sm:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] ${
                    product.available
                      ? 'border-primary/20 bg-gradient-to-br from-primary/[0.06] via-background to-background'
                      : 'border-border bg-gradient-to-br from-muted/60 via-background to-background'
                  }`}
                >
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                          product.available
                            ? 'bg-primary/10 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        <ProductIcon className="size-6" aria-hidden="true" />
                      </span>
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em] sm:text-xs ${
                          product.available
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-amber-200 bg-amber-50/80 text-amber-800'
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            product.available ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {product.status}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold tracking-tight sm:text-2xl">
                      {product.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {product.description}
                    </p>
                    {product.available ? (
                      <div className="mt-auto pt-8">
                        <Button asChild variant="outline" className="group/cta">
                          <Link to="/#features">
                            Explore Platform
                            <ArrowRight className="ml-2 size-4 transition-transform group-hover/cta:translate-x-0.5" />
                          </Link>
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  <ul
                    aria-label={`${product.title} ${product.available ? 'features' : 'upcoming capabilities'}`}
                    className="grid content-center gap-x-4 gap-y-4 sm:grid-cols-2 lg:border-l lg:border-border/70 lg:pl-8"
                  >
                    {product.features.map((feature) => (
                      <li key={feature} className="flex min-w-0 items-start gap-2.5 text-sm">
                        {product.available ? (
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock3
                            className="mt-0.5 size-4 shrink-0 text-amber-600"
                            aria-hidden="true"
                          />
                        )}
                        <span className="leading-relaxed text-foreground/85">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Tabs.Content>
            );
          })}
        </Tabs.Root>
      </div>
    </section>
  );
}

const SHOWCASE_VIEWS = [
  {
    title: 'Overview dashboard',
    description: 'Review messaging activity and status from a shared workspace.',
    icon: Activity,
    rows: [
      ['Workspace', 'WhatsApp messaging'],
      ['Message status', 'Queued · sent · delivered · failed'],
      ['Recent activity', 'Template and campaign events'],
    ],
  },
  {
    title: 'WhatsApp templates',
    description: 'Create, sync, and follow the approval status of templates.',
    icon: FileText,
    rows: [
      ['order_update', 'Template status'],
      ['appointment_reminder', 'Template status'],
      ['Template preview', 'Sample content'],
    ],
  },
  {
    title: 'Campaign management',
    description: 'Prepare and manage campaigns that use approved templates.',
    icon: Megaphone,
    rows: [
      ['Campaign', 'Template-based message'],
      ['Audience', 'Opted-in recipients'],
      ['Delivery', 'Status tracking'],
    ],
  },
  {
    title: 'Messages & delivery',
    description: 'Follow message lifecycle updates and delivery events.',
    icon: MessageSquare,
    rows: [
      ['Order confirmation', 'Example message'],
      ['Delivery updates', 'Status history'],
      ['Webhook events', 'Delivery and read updates'],
    ],
  },
  {
    title: 'Team inbox',
    description: 'Keep customer conversations available to your team.',
    icon: Inbox,
    rows: [
      ['Conversations', 'Shared workspace'],
      ['Team access', 'Role-based permissions'],
      ['Customer replies', 'Conversation view'],
    ],
  },
  {
    title: 'Integrations & APIs',
    description: 'Connect your systems using API keys and webhooks.',
    icon: Plug,
    rows: [
      ['Authentication', 'Scoped API key'],
      ['Send endpoint', 'POST /messages'],
      ['Status updates', 'Signed webhooks'],
    ],
  },
] as const;

export function LandingProductShowcase() {
  const [selectedView, setSelectedView] = useState<(typeof SHOWCASE_VIEWS)[number]>(
    SHOWCASE_VIEWS[0],
  );
  const SelectedIcon = selectedView.icon;

  return (
    <section
      id="product-showcase"
      aria-labelledby="showcase-heading"
      className="scroll-mt-24 border-y border-border/60 bg-muted/20"
    >
      <ContainerScroll
        titleComponent={
          <div className="mx-auto max-w-2xl px-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Product overview
            </p>
            <h2 id="showcase-heading" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              One platform. A clearer view.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Manage WhatsApp business communication in a centralized workspace designed for your team.
            </p>
          </div>
        }
      >
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex flex-col border-b border-border bg-muted/40 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="font-semibold">Trizen Dialog workspace</p>
              <p className="mt-1 text-xs text-muted-foreground">Illustrative interface preview · sample content</p>
            </div>
            <span className="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground sm:mt-0">
              <span className="size-1.5 rounded-full bg-primary" />
              Not connected to live data
            </span>
          </div>

          <div className="grid min-h-0 flex-1 lg:grid-cols-[252px_minmax(0,1fr)]">
            <nav
              aria-label="Product preview sections"
              className="flex gap-2 overflow-x-auto border-b border-border bg-muted/20 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap lg:flex-col lg:flex-nowrap lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4"
            >
              {SHOWCASE_VIEWS.map((view) => {
                const Icon = view.icon;
                const isActive = view.title === selectedView.title;

                return (
                  <button
                    key={view.title}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedView(view)}
                    className={`flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:w-full ${
                      isActive
                        ? 'border-primary/15 bg-background text-primary shadow-sm'
                        : 'border-transparent text-muted-foreground hover:bg-background/80 hover:text-foreground'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{view.title}</span>
                  </button>
                );
              })}
            </nav>

            <div className={`flex min-h-0 min-w-0 flex-col p-4 sm:p-6 ${selectedView.title === 'Overview dashboard' ? 'justify-start' : 'justify-center'}`}>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <SelectedIcon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold">{selectedView.title}</h3>
                  <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">
                    {selectedView.description}
                  </p>
                </div>
              </div>
              {selectedView.title === 'Overview dashboard' ? (
                <div className="mt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {[
                      { label: 'Messages sent', value: '1,284', note: '+12.8% this week', tone: 'text-primary' },
                      { label: 'Delivery rate', value: '96.8%', note: '1,243 delivered', tone: 'text-emerald-700' },
                      { label: 'In progress', value: '18', note: 'Queued or processing', tone: 'text-sky-700' },
                      { label: 'Needs attention', value: '6', note: 'Failed messages', tone: 'text-amber-700' },
                    ].map((stat) => (
                      <div key={stat.label} className="min-w-0 rounded-xl border border-border/80 bg-background p-3 sm:p-4">
                        <p className="truncate text-xs font-medium text-muted-foreground">{stat.label}</p>
                        <p className={`mt-2 text-xl font-semibold tracking-tight sm:text-2xl ${stat.tone}`}>{stat.value}</p>
                        <p className="mt-1 truncate text-[11px] text-muted-foreground">{stat.note}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
                    <div className="min-w-0 rounded-xl border border-border/80 bg-background p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold">Message activity</h4>
                          <p className="mt-1 text-xs text-muted-foreground">Messages sent over the last 7 days</p>
                        </div>
                        <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">This week</span>
                      </div>
                      <div className="mt-5 flex h-20 items-end justify-between gap-2 px-1" aria-label="Illustrative weekly message activity chart">
                        {[42, 64, 51, 82, 58, 92, 72].map((height, index) => (
                          <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                            <div className="w-full max-w-8 rounded-t-md bg-primary/20" style={{ height: `${height}%` }}>
                              <div className="h-full w-full rounded-t-md bg-primary/70" />
                            </div>
                            <span className="text-[10px] text-muted-foreground">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="min-w-0 rounded-xl border border-border/80 bg-background p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold">Recent activity</h4>
                          <p className="mt-1 text-xs text-muted-foreground">Latest message updates</p>
                        </div>
                        <Activity className="size-4 text-muted-foreground" aria-hidden="true" />
                      </div>
                      <div className="mt-3 divide-y divide-border/70">
                        {[
                          { title: 'Order update', detail: 'Delivered · 2 min ago', tone: 'bg-emerald-500' },
                          { title: 'Appointment reminder', detail: 'Sent · 18 min ago', tone: 'bg-sky-500' },
                          { title: 'Weekly campaign', detail: 'Processing · 32 min ago', tone: 'bg-amber-500' },
                        ].map((item) => (
                          <div key={item.title} className="flex min-w-0 items-center gap-3 py-2.5 first:pt-1 last:pb-0">
                            <span className={`size-2 shrink-0 rounded-full ${item.tone}`} aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium">{item.title}</p>
                              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 overflow-hidden rounded-xl border border-border">
                  {selectedView.rows.map(([label, detail]) => (
                    <div
                      key={label}
                      className="flex min-w-0 flex-col gap-1 border-b border-border bg-background px-4 py-3 last:border-b-0 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
                    >
                      <span className="min-w-0 break-words text-sm font-medium">{label}</span>
                      <span className="min-w-0 break-words text-xs text-muted-foreground lg:text-right">{detail}</span>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                This preview illustrates product areas and is not a screenshot of a live customer account.
              </p>
            </div>
          </div>
          </div>
        </ContainerScroll>
    </section>
  );
}

export function LandingHowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 border-y border-border/60 bg-muted/30 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">How it works</p>
            <h2 id="how-it-works-heading" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              From approved template to delivered message
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Set up your WhatsApp account once, then send and track messages from your own systems.
            </p>
          </div>
          <Link
            to="/#developer-integrations"
            className="inline-flex w-fit shrink-0 items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Explore integrations
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_STEPS.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.step} className="min-w-0 bg-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-xs font-semibold tracking-wide text-muted-foreground">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function LandingDeveloperIntegrations() {
  return (
    <section
      id="developer-integrations"
      aria-labelledby="developer-integrations-heading"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Developer integrations
          </p>
          <h2 id="developer-integrations-heading" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Integrate WhatsApp communication into your applications
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Connect your systems and send approved template messages using API keys, dynamic variables, and idempotency keys.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div id="api-documentation" className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-xl shadow-slate-950/10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-sm font-semibold">Send a WhatsApp template</p>
                <p className="mt-1 text-xs text-slate-400">POST /messages</p>
              </div>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                Example request
              </span>
            </div>
            <pre className="max-w-full overflow-x-auto p-5 text-xs leading-relaxed text-slate-200 sm:text-[13px]">
              <code>{API_REQUEST_EXAMPLE}</code>
            </pre>
            <p className="border-t border-white/10 px-5 py-3 text-xs leading-relaxed text-slate-400">
              Illustrative values only. Use your own API key, approved template, and customer data.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h3 className="text-base font-semibold">Built around your messaging workflow</h3>
            <ul className="mt-5 space-y-4">
              {[
                ['API key authentication', 'Authenticate requests with an organization API key.'],
                ['Template-based messages', 'Send using a template approved for your WhatsApp account.'],
                ['Dynamic variables', 'Include customer-specific values in the template request.'],
                ['Idempotency', 'Use a stable key when retrying a request.'],
                ['Delivery webhooks', 'Receive signed delivery and read-status updates.'],
              ].map(([title, description]) => (
                <li
                  key={title}
                  id={title === 'Delivery webhooks' ? 'outbound-webhooks' : undefined}
                  className="scroll-mt-24 flex gap-3"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Button variant="outline" size="sm" className="mt-6 gap-2" asChild>
              <Link to="/#api-documentation">
                Explore API Documentation
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingIndustries() {
  const [isReelPaused, setIsReelPaused] = useState(false);

  return (
    <section
      id="industries"
      aria-labelledby="industries-heading"
      className="scroll-mt-24 border-y border-border/60 bg-muted/30 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TiltedGridHero
          images={INDUSTRY_IMAGES}
          speed={5}
          tileHeight={34}
          aspectRatio={4 / 3}
          gap={8}
          axis={55}
          curve={78}
          fade={14}
          paused={isReelPaused}
          className="mx-auto mt-8 h-[640px] w-full max-w-6xl rounded-3xl border border-border bg-background sm:mt-10 sm:h-[560px]"
        >
          <div className="relative z-10 flex h-full flex-col items-center justify-between px-4 py-10 text-center sm:px-6 sm:py-12">
            <div className="max-w-3xl rounded-2xl border border-border/50 bg-background/95 p-4 shadow-sm backdrop-blur sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-background/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary shadow-sm backdrop-blur">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Use cases by industry
              </p>
              <h2
                id="industries-heading"
                className="mt-4 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                Designed for businesses across industries
              </h2>
              <p className="mx-auto mt-3 max-w-2xl rounded-xl bg-background/75 px-3 py-2 text-[13px] leading-5 text-muted-foreground shadow-sm backdrop-blur sm:text-base sm:leading-6">
                Explore practical ways WhatsApp can support customer communication across different types of businesses.
              </p>
            </div>

            <div className="flex flex-col items-center gap-3">
              <p className="rounded-full bg-background/80 px-3 py-1.5 text-xs leading-relaxed text-muted-foreground shadow-sm backdrop-blur">
                Illustrative examples—not customer references or case studies.
              </p>
              <button
                type="button"
                aria-pressed={isReelPaused}
                onClick={() => setIsReelPaused((paused) => !paused)}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-background/90 px-3 text-xs font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {isReelPaused ? (
                  <Play className="size-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="size-3.5" aria-hidden="true" />
                )}
                {isReelPaused ? 'Play showcase' : 'Pause showcase'}
              </button>
            </div>
          </div>
        </TiltedGridHero>

        <ul className="sr-only">
          {LANDING_INDUSTRIES.map((industry) => {
            return (
              <li key={industry.title}>
                {industry.title}: {industry.description}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function LandingWhyTrizenDialog() {
  const benefits = [
    { title: 'One messaging workspace', description: 'Manage templates, campaigns, messages, and conversations together.', icon: MessageSquare },
    { title: 'Simpler template management', description: 'Create, sync, and review WhatsApp template status.', icon: FileText },
    { title: 'Developer-friendly APIs', description: 'Connect your applications using API keys and webhooks.', icon: Plug },
    { title: 'Message status visibility', description: 'Follow message lifecycle updates in the workspace.', icon: Activity },
    { title: 'Multiple business numbers', description: 'Manage connected WhatsApp Business phone numbers.', icon: MessagesSquare },
    { title: 'Team-oriented access', description: 'Give team members role-based access to messaging tools.', icon: Inbox },
  ];

  return (
    <section
      id="why-trizen-dialog"
      aria-labelledby="why-heading"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Why Trizen Dialog?</p>
          <h2 id="why-heading" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything your business needs for WhatsApp communication
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Bring the day-to-day tools for WhatsApp messaging into one place for your team and applications.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <li key={benefit.title} className="rounded-xl border border-border/70 bg-card p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-semibold">{benefit.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{benefit.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function LandingFaq() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 border-y border-border/60 bg-muted/20 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">WhatsApp messaging FAQ</p>
          <h2 id="faq-heading" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Got questions? We&apos;ve got answers.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Find quick answers about getting started, templates, and message delivery.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-3xl border border-[#dce5df] bg-[#efeae2] shadow-sm sm:mt-10">
          <div className="flex items-center gap-3 border-b border-[#e5e9e5] bg-white px-4 py-3.5 sm:px-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
              <img src="/favico.ico" alt="" aria-hidden="true" width="24" height="24" loading="lazy" className="size-6 object-contain" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">Trizen Dialog</p>
              <p className="text-xs text-slate-500">Frequently asked questions</p>
            </div>
          </div>
          <div className="space-y-3 bg-[radial-gradient(circle_at_1px_1px,rgba(71,85,105,0.06)_1px,transparent_0)] bg-[size:18px_18px] p-4 sm:p-7">
          {LANDING_FAQS.map((item, index) => {
            const isOpen = openQuestion === index;
            const answerId = `faq-answer-${index}`;

            return (
              <article key={item.question} className="space-y-3">
                <h3 className="flex justify-end">
                  <button
                    type="button"
                    id={`faq-question-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenQuestion(isOpen ? null : index)}
                    className="flex min-h-12 max-w-[94%] items-center justify-between gap-3 rounded-2xl rounded-tr-sm border border-[#c8e9be] bg-[#d9fdd3] px-4 py-3 text-left text-sm font-medium leading-relaxed text-slate-800 shadow-sm transition-colors hover:bg-[#d0f7c9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#128c4a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efeae2] sm:max-w-[82%] sm:px-5"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-primary' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {true ? (
                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={`faq-question-${index}`}
                    className="flex max-w-[96%] items-end gap-2.5 sm:max-w-[84%]"
                  >
                    <img
                      src="/favico.ico"
                      alt="Trizen Dialog"
                      width="32"
                      height="32"
                      loading="lazy"
                      className="size-8 shrink-0 rounded-full bg-white object-contain p-1 shadow-sm"
                    />
                    <p className="rounded-2xl rounded-bl-sm border border-white/80 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700 shadow-sm sm:px-5">
                      {item.answer}
                    </p>
                  </div>
                ) : null}
              </article>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
