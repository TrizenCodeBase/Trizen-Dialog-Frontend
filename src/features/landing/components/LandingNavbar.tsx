import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  CircleHelp,
  FileText,
  LayoutDashboard,
  LogIn,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  ShieldCheck,
  UserPlus,
  ArrowUpRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuth } from '@/features/auth/context/AuthProvider';
import { PlatformDropdown } from '@/features/landing/components/PlatformDropdown';
import { SolutionsDropdown } from '@/features/landing/components/SolutionsDropdown';
import { TrizenDialogLogo } from '@/features/landing/components/TrizenDialogLogo';
import { solutionMenuCategories } from '@/features/landing/solutionsMenuData';

const mobilePlatformCategories = [
  {
    id: 'messaging',
    label: 'WhatsApp & Messaging',
    tabLabel: 'Messaging',
    links: [
      { label: 'WhatsApp Messaging Suite', description: 'Understand the platform and how its messaging workflows fit together.', href: '/whatsapp-messaging' },
      { label: 'Templates', description: 'Create and manage WhatsApp templates.', href: '/whatsapp-messaging#templates' },
      { label: 'Messages', description: 'Send and track outbound messages.', href: '/whatsapp-messaging#messages' },
      { label: 'Team Inbox', description: 'Manage customer conversations together.', href: '/whatsapp-messaging#team-inbox' },
      { label: 'Campaigns', description: 'Send approved templates to recipients.', href: '/whatsapp-messaging#campaigns' },
    ],
  },
  {
    id: 'developer',
    label: 'Developer Tools',
    tabLabel: 'Developers',
    links: [
      { label: 'Integrations & APIs', description: 'Connect your applications using APIs and webhooks.', href: '/developer-integrations' },
      { label: 'API Keys', description: 'Manage credentials for API access.', href: '/developer-integrations#api-keys' },
      { label: 'API documentation', description: 'View the WhatsApp messaging API example.', href: '/developer-integrations#api-documentation' },
      { label: 'Webhooks', description: 'Learn about message delivery and read updates.', href: '/developer-integrations#outbound-webhooks' },
    ],
  },
] as const;

const resourceLinks = [
  {
    label: 'Help Center',
    description: 'Get help with Dialog and explore product documentation.',
    href: '/contact',
    icon: CircleHelp,
  },
  {
    label: 'WhatsApp Business FAQs',
    description: 'Answers about templates, sending, and delivery.',
    href: '/#faq',
    icon: MessageSquare,
  },
];

const mobileCompanyLinks = [
  { label: 'About Trizen Dialog', description: 'WhatsApp messaging and team conversations.', href: '/about' },
  { label: 'Contact Us', description: 'Get in touch with the Trizen Dialog team.', href: '/contact' },
  { label: 'Privacy Policy', description: 'Learn how account and message data is handled.', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];

type MobileSection = 'platform' | 'solutions' | 'resources' | 'company';

export function LandingNavbar() {
  const { isAuthenticated } = useAuth();
  const { pathname, search } = useLocation();
  const isPricing = pathname === '/pricing' || search.includes('tab=pricing');
  const dashboardHref = isAuthenticated ? '/overview' : '/login';
  const signUpHref = isAuthenticated ? dashboardHref : '/signup';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedMenu, setMobileExpandedMenu] = useState<MobileSection | null>(null);
  const [mobilePlatformCategory, setMobilePlatformCategory] =
    useState<(typeof mobilePlatformCategories)[number]['id']>('messaging');
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);
  const companyTriggerRef = useRef<HTMLButtonElement>(null);
  const companyCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [resourcesMenuOpen, setResourcesMenuOpen] = useState(false);
  const resourcesTriggerRef = useRef<HTMLButtonElement>(null);
  const resourcesCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showContactBar, setShowContactBar] = useState(true);

  const openResourcesMenu = () => {
    if (resourcesCloseTimeoutRef.current) {
      clearTimeout(resourcesCloseTimeoutRef.current);
      resourcesCloseTimeoutRef.current = null;
    }
    setResourcesMenuOpen(true);
  };
  const scheduleResourcesMenuClose = () => {
    if (resourcesCloseTimeoutRef.current) clearTimeout(resourcesCloseTimeoutRef.current);
    resourcesCloseTimeoutRef.current = setTimeout(() => {
      setResourcesMenuOpen(false);
      resourcesCloseTimeoutRef.current = null;
    }, 250);
  };
  const closeResourcesMenu = () => {
    if (resourcesCloseTimeoutRef.current) clearTimeout(resourcesCloseTimeoutRef.current);
    resourcesCloseTimeoutRef.current = null;
    setResourcesMenuOpen(false);
  };

  const openCompanyMenu = () => {
    if (companyCloseTimeoutRef.current) {
      clearTimeout(companyCloseTimeoutRef.current);
      companyCloseTimeoutRef.current = null;
    }
    setCompanyMenuOpen(true);
  };
  const scheduleCompanyMenuClose = () => {
    if (companyCloseTimeoutRef.current) clearTimeout(companyCloseTimeoutRef.current);
    companyCloseTimeoutRef.current = setTimeout(() => {
      setCompanyMenuOpen(false);
      companyCloseTimeoutRef.current = null;
    }, 250);
  };
  const closeCompanyMenu = () => {
    if (companyCloseTimeoutRef.current) clearTimeout(companyCloseTimeoutRef.current);
    companyCloseTimeoutRef.current = null;
    setCompanyMenuOpen(false);
  };

  useEffect(
    () => () => {
      if (companyCloseTimeoutRef.current) clearTimeout(companyCloseTimeoutRef.current);
      if (resourcesCloseTimeoutRef.current) clearTimeout(resourcesCloseTimeoutRef.current);
    },
    [],
  );

  useEffect(() => {
    const hideThreshold = 96;
    const showThreshold = 8;
    let frameId: number | null = null;
    const updateVisibility = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        const scrollY = window.scrollY;
        setShowContactBar((visible) =>
          visible ? scrollY <= hideThreshold : scrollY <= showThreshold,
        );
      });
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    return () => {
      window.removeEventListener('scroll', updateVisibility);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const toggleMobileMenu = (section: MobileSection) => {
    setMobileExpandedMenu((current) => (current === section ? null : section));
  };
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 w-full bg-white shadow-xs">
      <div
        aria-hidden={!showContactBar}
        className={`overflow-hidden bg-[#f0f4f8] transition-[max-height,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
          showContactBar ? 'max-h-16 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="hidden sm:block">
          <div className="border-b border-slate-200/80 py-2.5 text-xs text-slate-600 sm:py-3 sm:text-sm">
            <div className="mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 sm:gap-x-2.5">
                <span className="font-normal text-slate-600">Talk To Sales:</span>
                <a
                  href="tel:+918639648822"
                  className="inline-flex items-center gap-1 font-medium text-[#2563eb] transition hover:text-blue-700 hover:underline"
                >
                  <Phone className="size-3.5 text-[#2563eb]" />
                  <span>+91 8639648822</span>
                </a>
                <span className="mx-1.5 hidden text-slate-300 select-none sm:inline sm:mx-2">|</span>
                <a
                  href="mailto:contact@trizenventures.com"
                  className="hidden items-center gap-1 font-medium text-[#2563eb] transition hover:text-blue-700 hover:underline sm:inline-flex"
                >
                  <Mail className="size-3.5 text-[#2563eb]" />
                  <span>contact@trizenventures.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-[72px] sm:gap-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center transition-opacity hover:opacity-85">
            <TrizenDialogLogo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden h-full items-center gap-4 lg:flex xl:gap-6">
            <Link
              to="/pricing"
              className={`group inline-flex h-full items-center text-sm transition-colors xl:text-[15px] ${
                isPricing ? 'font-semibold text-slate-900' : 'font-medium text-slate-700 hover:text-slate-950'
              }`}
            >
              <span
                className={`relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform group-hover:after:scale-x-100 ${
                  isPricing ? 'after:scale-x-100' : ''
                }`}
              >
                Pricing
              </span>
            </Link>
            <PlatformDropdown />
            <SolutionsDropdown />
            {[
              { title: 'Resources' },
              {
                title: 'Company',
                links: [
                  { label: 'About Trizen Dialog', href: '/about' },
                  { label: 'Contact Us', href: '/contact' },
                  { label: 'Privacy Policy', href: '/privacy' },
                  { label: 'Terms of Service', href: '/terms' },
                ],
              },
            ].map((menu) => (
              menu.title === 'Resources' ? (
                <div
                  key={menu.title}
                  onMouseEnter={openResourcesMenu}
                  onMouseLeave={scheduleResourcesMenuClose}
                  onFocus={openResourcesMenu}
                  onBlur={(event) => {
                    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                      scheduleResourcesMenuClose();
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      closeResourcesMenu();
                      resourcesTriggerRef.current?.focus();
                    }
                  }}
                >
                  <button
                    ref={resourcesTriggerRef}
                    type="button"
                    aria-expanded={resourcesMenuOpen}
                    aria-controls="resources-mega-menu"
                    onClick={() => {
                      if (resourcesMenuOpen) closeResourcesMenu();
                      else openResourcesMenu();
                    }}
                    className="group flex items-center gap-1.5 text-sm font-medium text-slate-700 outline-none transition hover:text-slate-950 focus-visible:text-slate-950 xl:text-[15px]"
                  >
                    <span className={`relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform group-hover:after:scale-x-100 ${resourcesMenuOpen ? 'after:scale-x-100' : ''}`}>
                      Resources
                    </span>
                    <ChevronDown className={`size-3.5 text-slate-500 transition-transform duration-200 ${resourcesMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {resourcesMenuOpen ? (
                    <div id="resources-mega-menu" className="absolute left-0 right-0 top-full z-50 w-full border-y border-slate-200 bg-white shadow-xl">
                      <div className="mx-auto grid max-h-[calc(100vh-10rem)] max-w-6xl overflow-y-auto md:grid-cols-[1.1fr_0.9fr]">
                        <div className="p-4 sm:p-6">
                          <p className="px-3 pb-2 text-xs font-medium text-slate-500">Connect</p>
                          <div className="space-y-1">
                            {resourceLinks.map((item) => {
                              const Icon = item.icon;
                              return (
                                <Link
                                  key={item.label}
                                  to={item.href}
                                  onClick={closeResourcesMenu}
                                  className="flex items-start gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-indigo-50"
                                >
                                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900">
                                    <Icon className="size-4" aria-hidden="true" />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-slate-950">{item.label}</span>
                                    <span className="mt-1 block text-sm leading-5 text-slate-500">{item.description}</span>
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex flex-col justify-center border-t border-slate-200 bg-slate-50 p-5 sm:p-6 md:border-l md:border-t-0">
                          <p className="text-xs font-medium text-slate-500">See Trizen Dialog in action</p>
                          <img
                            src="/landing-bg.png"
                            alt=""
                            className="mt-3 h-32 w-full rounded-xl object-cover"
                          />
                          <p className="mt-4 text-sm font-medium text-slate-900">
                            Want to see Dialog in action?
                          </p>
                          <Link
                            to="/contact"
                            onClick={closeResourcesMenu}
                            className="mt-3 inline-flex w-fit items-center gap-2 text-sm font-semibold text-cyan-700 transition-colors hover:text-cyan-800"
                          >
                            Book a demo <ArrowRight className="size-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : menu.title === 'Company' ? (
                <div
                  key={menu.title}
                  onMouseEnter={openCompanyMenu}
                  onMouseLeave={scheduleCompanyMenuClose}
                  onFocus={openCompanyMenu}
                  onBlur={(event) => {
                    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                      scheduleCompanyMenuClose();
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      closeCompanyMenu();
                      companyTriggerRef.current?.focus();
                    }
                  }}
                >
                  <button
                    ref={companyTriggerRef}
                    type="button"
                    aria-expanded={companyMenuOpen}
                    aria-controls="company-mega-menu"
                    onClick={openCompanyMenu}
                    className="group flex items-center gap-1.5 text-sm font-medium text-slate-700 outline-none transition hover:text-slate-950 focus-visible:text-slate-950 xl:text-[15px]"
                  >
                    <span className={`relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform group-hover:after:scale-x-100 ${companyMenuOpen ? 'after:scale-x-100' : ''}`}>
                      Company
                    </span>
                    <ChevronDown className={`size-3.5 text-slate-500 transition-transform duration-200 ${companyMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {companyMenuOpen ? (
                    <div id="company-mega-menu" className="absolute left-0 right-0 top-full z-50 w-full border-y border-slate-200 bg-white shadow-xl">
                      <div className="mx-auto max-h-[calc(100vh-10rem)] max-w-7xl overflow-y-auto p-4 sm:px-6 sm:py-5 lg:px-8">
                        <div className="grid gap-3 md:grid-cols-[1fr_1fr_1.15fr]">
                          <div role="group" aria-label="About Trizen Dialog" className="space-y-1">
                            <Link to="/about" onClick={closeCompanyMenu} className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-slate-950">
                              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600"><MessageSquare className="size-4" /></span>
                              <span className="min-w-0">
                                <span className="block font-semibold">About Trizen Dialog</span>
                                <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">WhatsApp API messaging and team conversations in one workspace.</span>
                              </span>
                            </Link>
                            <Link to="/contact" onClick={closeCompanyMenu} className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-slate-950">
                              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600"><ArrowUpRight className="size-4" /></span>
                              <span className="min-w-0">
                                <span className="block font-semibold">Contact Us</span>
                                <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">Get in touch with the Trizen Dialog team.</span>
                              </span>
                            </Link>
                          </div>
                          <div role="group" aria-label="Company information" className="space-y-1">
                            <a href="mailto:contact@trizenventures.com" onClick={closeCompanyMenu} className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-slate-950">
                              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600"><Mail className="size-4" /></span>
                              <span className="min-w-0">
                                <span className="block font-semibold">Contact Sales</span>
                                <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">Talk with our team about your messaging needs.</span>
                              </span>
                            </a>
                            <Link to="/privacy" onClick={closeCompanyMenu} className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-slate-950">
                              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600"><ShieldCheck className="size-4" /></span>
                              <span className="min-w-0">
                                <span className="block font-semibold">Privacy Policy</span>
                                <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">Learn how account and message data is handled.</span>
                              </span>
                            </Link>
                          </div>
                          <div role="group" aria-label="Explore Trizen Dialog" className="flex flex-col justify-between rounded-xl border border-indigo-100 bg-indigo-50/70 p-5">
                            <div>
                              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-700"><MessageSquare className="size-3.5" />Trizen Dialog</span>
                              <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900">Keep customer conversations moving</h3>
                              <p className="mt-2 text-sm leading-relaxed text-slate-600">Explore WhatsApp messaging, approved templates, and delivery tracking.</p>
                            </div>
                            <Link to="/about" onClick={closeCompanyMenu} className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg py-1 font-semibold text-indigo-700 hover:text-indigo-800">
                              About Trizen Dialog <ArrowUpRight className="size-4" />
                            </Link>
                            <Link to="/terms" onClick={closeCompanyMenu} className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg py-1 text-xs font-medium text-slate-500 hover:text-indigo-700">
                              <FileText className="size-3.5" />Terms of Service
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3">
            <Link
              to={dashboardHref}
              className="hidden items-center gap-1.5 px-1.5 py-1.5 text-sm font-medium text-slate-800 transition hover:text-slate-950 lg:inline-flex lg:px-2"
            >
              <LogIn className="size-4" aria-hidden="true" />
              <span>Log in</span>
            </Link>
            <Link
              to={signUpHref}
              className="hidden items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-transparent bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] sm:px-4 lg:inline-flex"
            >
              {isAuthenticated ? (
                <LayoutDashboard className="size-4" aria-hidden="true" />
              ) : (
                <UserPlus className="size-4" aria-hidden="true" />
              )}
              <span>{isAuthenticated ? 'Open dashboard' : 'Sign Up'}</span>
            </Link>

            <div className="lg:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-10 shrink-0 rounded-lg text-slate-700 hover:text-slate-950">
                    <Menu className="size-5" />
                    <span className="sr-only">Toggle navigation menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="!inset-0 !flex !h-[100dvh] !w-screen !max-w-none !flex-col !gap-0 !border-0 !p-0 bg-white sm:!max-w-none"
                >
                  <SheetHeader className="flex h-16 shrink-0 flex-row items-center justify-between border-b border-slate-200 px-5 py-0 text-left sm:px-8">
                    <SheetTitle className="flex items-center text-slate-900">
                      <TrizenDialogLogo />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex min-h-0 flex-1 flex-col">
                    <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-5 py-4 sm:px-8">
                      <SheetClose asChild>
                        <Link
                          to="/pricing"
                          className={`flex min-h-14 items-center border-b border-slate-200 py-3 text-base ${
                            isPricing ? 'font-semibold text-primary' : 'font-medium text-slate-800'
                          }`}
                        >
                          Pricing
                        </Link>
                      </SheetClose>

                      <div className="border-b border-slate-200">
                        <button
                          type="button"
                          aria-expanded={mobileExpandedMenu === 'platform'}
                          onClick={() => toggleMobileMenu('platform')}
                          className="flex min-h-14 w-full items-center justify-between py-3 text-left text-base font-semibold text-slate-900"
                        >
                          Platform
                          <ChevronDown className={`size-4 text-slate-500 transition-transform ${mobileExpandedMenu === 'platform' ? 'rotate-180' : ''}`} />
                        </button>
                        {mobileExpandedMenu === 'platform' ? (
                          <div className="pb-4">
                            <div role="tablist" aria-label="Platform categories" className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                              {mobilePlatformCategories.map((category) => {
                                const active = mobilePlatformCategory === category.id;
                                return (
                                  <button
                                    key={category.id}
                                    id={`mobile-platform-tab-${category.id}`}
                                    type="button"
                                    role="tab"
                                    aria-label={category.label}
                                    aria-selected={active}
                                    aria-controls="mobile-platform-tab-panel"
                                    onClick={() => setMobilePlatformCategory(category.id)}
                                    className={`flex min-h-11 items-center justify-center rounded-lg px-1 text-xs font-semibold transition-colors sm:text-sm ${
                                      active ? 'bg-white text-indigo-800 shadow-sm' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                                    }`}
                                  >
                                    {category.tabLabel}
                                  </button>
                                );
                              })}
                            </div>
                            <div
                              id="mobile-platform-tab-panel"
                              role="tabpanel"
                              aria-labelledby={`mobile-platform-tab-${mobilePlatformCategory}`}
                              className="mt-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white"
                            >
                              {mobilePlatformCategories
                                .find((category) => category.id === mobilePlatformCategory)
                                ?.links.map((item) => (
                                  <SheetClose asChild key={item.href}>
                                    <Link to={item.href} className="block px-4 py-3.5 text-[15px] text-slate-800 transition hover:bg-indigo-50 hover:text-slate-950">
                                      <span className="block font-medium">{item.label}</span>
                                      <span className="mt-1 block text-sm leading-relaxed text-slate-500">{item.description}</span>
                                    </Link>
                                  </SheetClose>
                                ))}
                            </div>
                          </div>
                        ) : null}
                      </div>

                      {([
                        { id: 'solutions', label: 'Solutions' },
                        { id: 'resources', label: 'Resources' },
                        { id: 'company', label: 'Company' },
                      ] as const).map((section) => (
                        <div key={section.id} className="border-b border-slate-200">
                          <button
                            type="button"
                            aria-expanded={mobileExpandedMenu === section.id}
                            onClick={() => toggleMobileMenu(section.id)}
                            className="flex min-h-14 w-full items-center justify-between py-3 text-left text-base font-semibold text-slate-900"
                          >
                            {section.label}
                            <ChevronDown className={`size-4 text-slate-500 transition-transform ${mobileExpandedMenu === section.id ? 'rotate-180' : ''}`} />
                          </button>
                          {mobileExpandedMenu === section.id ? (
                            <div className="divide-y divide-slate-200 border-t border-slate-200 pb-2">
                              {section.id === 'solutions'
                                ? solutionMenuCategories.map((category) => (
                                    <div key={category.id} className="py-2">
                                      <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{category.title}</p>
                                      {category.items.map((item) => (
                                        <SheetClose asChild key={`${category.id}-${item.title}`}>
                                          <Link to={item.href} className="block px-3 py-2.5 text-sm text-slate-800 hover:bg-indigo-50 hover:text-slate-950">
                                            {item.title}
                                          </Link>
                                        </SheetClose>
                                      ))}
                                    </div>
                                  ))
                                : null}
                              {section.id === 'resources'
                                ? (
                                    <>
                                      {resourceLinks.map((item) => (
                                        <SheetClose asChild key={item.label}>
                                          <Link to={item.href} className="block px-3 py-3 text-base text-slate-800 hover:bg-indigo-50 hover:text-slate-950">
                                            <span className="block font-medium">{item.label}</span>
                                            <span className="mt-1 block text-sm leading-relaxed text-slate-500">{item.description}</span>
                                          </Link>
                                        </SheetClose>
                                      ))}
                                      <SheetClose asChild>
                                        <Link to="/contact" className="block px-3 py-3 text-base font-semibold text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800">
                                          Book a demo <ArrowRight className="ml-1 inline size-4" aria-hidden="true" />
                                        </Link>
                                      </SheetClose>
                                    </>
                                  )
                                : null}
                              {section.id === 'company'
                                ? (
                                    <>
                                      {mobileCompanyLinks.map((item) => (
                                        <SheetClose asChild key={item.label}>
                                          <Link to={item.href} className="block px-3 py-3 text-base text-slate-800 hover:bg-indigo-50 hover:text-slate-950">
                                            <span className="block font-medium">{item.label}</span>
                                            {'description' in item && item.description ? (
                                              <span className="mt-1 block text-sm leading-relaxed text-slate-500">{item.description}</span>
                                            ) : null}
                                          </Link>
                                        </SheetClose>
                                      ))}
                                      <a href="mailto:contact@trizenventures.com" onClick={closeMobileMenu} className="block px-3 py-3 text-base font-medium text-slate-800 hover:bg-indigo-50 hover:text-slate-950">
                                        Contact Sales
                                      </a>
                                    </>
                                  )
                                : null}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </nav>
                    <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-slate-300 bg-slate-50 px-5 py-4 sm:px-8">
                      <SheetClose asChild>
                        <Link to={dashboardHref} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-2.5 text-base font-semibold text-slate-800">
                          <LogIn className="size-4" aria-hidden="true" />
                          Log in
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link to={signUpHref} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-transparent bg-indigo-600 py-2.5 text-base font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                          {isAuthenticated ? <LayoutDashboard className="size-4" aria-hidden="true" /> : <UserPlus className="size-4" aria-hidden="true" />}
                          {isAuthenticated ? 'Open dashboard' : 'Sign Up'}
                        </Link>
                      </SheetClose>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
