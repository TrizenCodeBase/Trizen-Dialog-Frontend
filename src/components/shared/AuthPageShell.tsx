import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

type AuthPageShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  icon?: ReactNode;
  brandHref?: string;
  footer?: ReactNode;
  className?: string;
};

export function AuthPageShell({
  title,
  description,
  children,
  icon,
  brandHref = '/',
  footer,
  className,
}: AuthPageShellProps) {
  return (
    <div
      className={cn(
        'auth-shell relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-slate-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-12',
        className,
      )}
    >
      <div aria-hidden className="auth-shell-bg pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <Link
          to="/"
          className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-700 transition hover:bg-white/70 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to home
        </Link>
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-7 text-left lg:col-span-6">
            <Link
              to={brandHref}
              className="inline-flex items-center rounded-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4"
            >
              <img
                src="/trizen-logo.png"
                alt=""
                className="size-12 object-contain"
              />
              <span className="ml-2 font-display text-base font-semibold tracking-tight text-slate-900">
                Dialog
              </span>
            </Link>

            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
                <MessageSquare className="size-3.5" />
                WhatsApp Business messaging
              </span>

              <h1 className="max-w-xl font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                WhatsApp messaging,{' '}
                <span className="text-primary">made simpler.</span>
              </h1>

              <p className="max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                Manage approved templates, send campaigns, and follow message delivery from one workspace.
              </p>
            </div>

            <div className="grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-sm">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MessageSquare className="size-5" strokeWidth={2} />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-slate-900">Template messaging</p>
                  <p className="mt-1 text-xs text-slate-500">Approved WhatsApp templates</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-sm">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CheckCircle2 className="size-5" strokeWidth={2} />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-slate-900">Delivery tracking</p>
                  <p className="mt-1 text-xs text-slate-500">Follow message status</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full justify-center lg:col-span-6 lg:justify-end">
            <div className="w-full max-w-[460px] rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-32px_rgba(15,23,42,0.32)] sm:p-9 dark:bg-card">
              <div className="mb-6 flex items-center">
                {icon ? (
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                    {icon}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <img src="/trizen-logo.png" alt="" className="size-9 object-contain" />
                    <span className="font-display text-sm font-semibold tracking-tight text-slate-900">
                      Dialog
                    </span>
                  </span>
                )}
              </div>

              <div className="mb-6 space-y-1.5 text-left">
                <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>

              {children}

              {footer ? (
                <div className="mt-6 border-t border-border/60 pt-4 text-center">
                  {footer}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
