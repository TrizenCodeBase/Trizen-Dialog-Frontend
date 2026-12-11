import { Link } from 'react-router-dom';
import { ArrowRight, Building2, KeyRound, Mail, UserRound } from 'lucide-react';
import { AuthPageShell } from '@/components/shared/AuthPageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Seo } from '@/components/seo/Seo';

const signUpFields = [
  { id: 'full-name', label: 'Full name', placeholder: 'Your name', type: 'text', icon: UserRound, autoComplete: 'name' },
  { id: 'work-email', label: 'Work email', placeholder: 'you@company.com', type: 'email', icon: Mail, autoComplete: 'email' },
  { id: 'company', label: 'Company', placeholder: 'Your business name', type: 'text', icon: Building2, autoComplete: 'organization' },
] as const;

export function SignUpPage() {
  return (
    <>
      <Seo
        title="Create a Trizen Dialog Account"
        description="Create a workspace to manage WhatsApp templates, campaigns, conversations, delivery tracking, and integrations."
        path="/signup"
        noindex
      />
      <AuthPageShell
      title="Create your account"
      description="Get your team ready to manage WhatsApp messaging in one workspace."
      footer={
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <div className="space-y-4">
        {signUpFields.map(({ id, label, placeholder, type, icon: FieldIcon, autoComplete }) => (
          <div key={id} className="space-y-2">
            <label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground">
              {label}
            </label>
            <div className="relative">
              <FieldIcon
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={id}
                type={type}
                autoComplete={autoComplete}
                placeholder={placeholder}
                className="h-11 rounded-xl border-border/80 bg-background pl-10 pr-3.5 text-[0.9375rem] shadow-none transition focus-visible:ring-primary/30"
              />
            </div>
          </div>
        ))}

        <div className="space-y-2">
          <label htmlFor="signup-password" className="text-[0.8125rem] font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <KeyRound
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              className="h-11 rounded-xl border-border/80 bg-background pl-10 pr-3.5 text-[0.9375rem] shadow-none transition focus-visible:ring-primary/30"
            />
          </div>
        </div>

        <p className="rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-3 text-sm leading-relaxed text-muted-foreground">
          Self-service sign-up is coming soon. Contact our team to request access.
        </p>
        <Button asChild className="h-11 w-full rounded-xl text-[0.9375rem] font-semibold">
          <a href="mailto:contact@trizenventures.com?subject=Trizen%20Dialog%20Access%20Request">
            Contact sales
            <ArrowRight className="ml-2 size-4" aria-hidden="true" />
          </a>
        </Button>
      </div>
      </AuthPageShell>
    </>
  );
}
