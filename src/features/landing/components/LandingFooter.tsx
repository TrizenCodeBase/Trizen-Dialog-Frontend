import { Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_NAME } from '@/constants/branding';
import { TrizenDialogLogo } from '@/features/landing/components/TrizenDialogLogo';

const footerGroups = [
  {
    title: 'Platform',
    links: [
      { label: 'WhatsApp Templates', to: '/templates' },
      { label: 'Messages & Delivery', to: '/messages' },
      { label: 'Campaigns', to: '/campaigns' },
      { label: 'Team Inbox', to: '/inbox' },
    ],
  },
  {
    title: 'Developers',
    links: [
      { label: 'Integrations & APIs', to: '/developer-integrations' },
      { label: 'API Reference', to: '/developer-integrations#api-documentation' },
      { label: 'Outbound Webhooks', to: '/developer-integrations#outbound-webhooks' },
      { label: 'API keys', to: '/api-keys' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Features', to: '/#features' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer role="contentinfo" className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="border-b border-slate-200 pb-4">
          <Link to="/" className="inline-flex items-center">
            <TrizenDialogLogo />
          </Link>
        </div>

        <div className="grid gap-9 py-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={`${group.title} footer links`}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-900">
                {group.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-slate-600 transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div id="contact" className="scroll-mt-24">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-900">
              Talk to Sales
            </h2>
            <div className="mt-4 space-y-5">
              <div>
                <p className="text-sm text-slate-600">Talk to sales</p>
                <a
                  href="tel:+918639648822"
                  className="mt-1 inline-flex items-center gap-2 text-sm text-slate-800 transition-colors hover:text-primary"
                >
                  <Phone className="size-4 text-primary" />
                  +91 8639648822
                </a>
              </div>
              <div>
                <p className="text-sm text-slate-600">Email us</p>
                <a
                  href="mailto:contact@trizenventures.com"
                  className="mt-1 inline-flex items-center gap-2 text-sm text-slate-800 transition-colors hover:text-primary"
                >
                  <Mail className="size-4 text-primary" />
                  contact@trizenventures.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <nav aria-label="Legal links" className="flex items-center gap-5">
            <Link to="/privacy" className="transition-colors hover:text-indigo-700">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-indigo-700">
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
