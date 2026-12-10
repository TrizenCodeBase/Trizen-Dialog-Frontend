import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FileText,
  Key,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  Plug,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

type PlatformCategoryId = 'messaging' | 'developer';

type PlatformFeature = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

type PlatformContent = {
  title: string;
  description?: string;
  href?: string;
  icon: LucideIcon;
  features: PlatformFeature[];
};

const categories: { id: PlatformCategoryId; title: string; icon: LucideIcon }[] = [
  { id: 'messaging', title: 'WhatsApp & Messaging', icon: MessageSquare },
  { id: 'developer', title: 'Developer Tools', icon: Plug },
];

const platformContent: Record<PlatformCategoryId, PlatformContent> = {
  messaging: {
    title: 'WhatsApp Messaging Suite',
    description: 'Manage templates, outbound messages, campaigns, and team conversations.',
    href: '/whatsapp-messaging',
    icon: MessageSquare,
    features: [
      {
        title: 'Templates',
        description: 'Create and manage WhatsApp templates.',
        href: '/whatsapp-messaging#templates',
        icon: FileText,
      },
      {
        title: 'Messages',
        description: 'Send and track outbound messages.',
        href: '/whatsapp-messaging#messages',
        icon: MessageSquare,
      },
      {
        title: 'Team Inbox',
        description: 'Manage customer conversations together.',
        href: '/whatsapp-messaging#team-inbox',
        icon: MessagesSquare,
      },
      {
        title: 'Campaigns',
        description: 'Send approved templates to recipients.',
        href: '/whatsapp-messaging#campaigns',
        icon: Megaphone,
      },
    ],
  },
  developer: {
    title: 'Integrations & APIs',
    description: 'Connect your applications to WhatsApp messaging using APIs and webhooks.',
    href: '/developer-integrations',
    icon: Plug,
    features: [
      {
        title: 'Integrations',
        description: 'Connect your services to Dialog.',
        href: '/developer-integrations#integrations',
        icon: Plug,
      },
      {
        title: 'API Keys',
        description: 'Manage credentials for API access.',
        href: '/developer-integrations#api-keys',
        icon: Key,
      },
      {
        title: 'API Documentation',
        description: 'View the WhatsApp messaging API example.',
        href: '/developer-integrations#api-documentation',
        icon: FileText,
      },
      {
        title: 'Webhooks',
        description: 'Learn about message delivery and read updates.',
        href: '/developer-integrations#outbound-webhooks',
        icon: Plug,
      },
    ],
  },
};

export function PlatformDropdown() {
  const [activeCategory, setActiveCategory] = useState<PlatformCategoryId>('messaging');
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const content = platformContent[activeCategory];
  const FeaturedIcon = content.icon;

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpen(true);
  };
  const scheduleClose = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setOpen(false);
      closeTimeoutRef.current = null;
    }, 250);
  };
  const closeMenu = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = null;
    setOpen(false);
  };

  useEffect(
    () => () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    },
    [],
  );

  return (
    <div
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      onFocus={openMenu}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          scheduleClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          closeMenu();
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="platform-mega-menu"
        onClick={openMenu}
        className="group flex items-center gap-1.5 text-sm font-medium text-slate-700 outline-none transition hover:text-slate-950 focus-visible:text-slate-950 xl:text-[15px]"
      >
        <span
          className={cn(
            'relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform group-hover:after:scale-x-100',
            open && 'after:scale-x-100',
          )}
        >
          Platform
        </span>
        <ChevronDown className={cn('size-3.5 text-slate-500 transition-transform duration-200', open && 'rotate-180')} />
      </button>
      {open ? (
        <div
          id="platform-mega-menu"
          className="absolute left-0 right-0 top-full z-50 w-full border-y border-slate-200 bg-white shadow-xl"
        >
          <div className="mx-auto grid max-h-[calc(100vh-10rem)] max-w-7xl overflow-y-auto lg:grid-cols-[280px_minmax(0,1fr)]">
            <div
              role="group"
              aria-label="Platform categories"
              className="border-b border-slate-200 bg-slate-50/70 p-3 lg:border-b-0 lg:border-r lg:p-5"
            >
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Platform
              </p>
              <div className="space-y-1">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const isActive = category.id === activeCategory;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={isActive}
                      onMouseEnter={() => setActiveCategory(category.id)}
                      onFocus={() => setActiveCategory(category.id)}
                      onClick={() => setActiveCategory(category.id)}
                      className={cn(
                        'flex h-auto w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition-colors',
                        isActive
                          ? 'bg-indigo-50 font-semibold text-indigo-900'
                          : 'text-slate-700 hover:bg-white hover:text-slate-950',
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={cn('size-4', isActive ? 'text-indigo-600' : 'text-slate-500')} />
                        {category.title}
                      </span>
                      <ChevronRight className="size-4 text-indigo-600" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-w-0 p-4 sm:p-6">
              <>
                {content.href ? (
                    <Link
                      to={content.href}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-800 transition-colors hover:bg-indigo-50"
                    >
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-700">
                        <FeaturedIcon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{content.title}</span>
                        <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">
                          {content.description}
                        </span>
                      </span>
                      <ArrowRight className="mt-1 size-4 shrink-0 text-cyan-600" />
                    </Link>
                ) : null}

                  <div className="my-3 h-px bg-slate-200" />

                  <div role="group" aria-label={`${content.title} features`} className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">
                    {content.features.map((feature) => {
                      const Icon = feature.icon;

                      return (
                        <Link
                          key={feature.href}
                          to={feature.href}
                          onClick={() => setOpen(false)}
                          className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-slate-950"
                        >
                          <Icon className="mt-0.5 size-4 shrink-0 text-slate-800" />
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">{feature.title}</span>
                            <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">
                              {feature.description}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
              </>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
