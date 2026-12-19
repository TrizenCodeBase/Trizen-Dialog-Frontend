import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AuthPageShell } from '@/components/shared/AuthPageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Seo } from '@/components/seo/Seo';
import { getApiErrorMessage } from '@/lib/api-error';
import { post } from '@/lib/api-client';

const signupRequestFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(200),
  email: z.string().trim().email('Enter a valid work email'),
  companyName: z.string().trim().min(2, 'Enter your business name').max(120),
});

type SignupRequestFormValues = z.infer<typeof signupRequestFormSchema>;

const signupRequestFields = [
  { name: 'fullName', label: 'Full name', placeholder: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Work email', placeholder: 'you@company.com', type: 'email', autoComplete: 'email' },
  { name: 'companyName', label: 'Company', placeholder: 'Your business name', type: 'text', autoComplete: 'organization' },
] as const;

export function SignUpPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<SignupRequestFormValues>({
    resolver: zodResolver(signupRequestFormSchema),
    defaultValues: { fullName: '', email: '', companyName: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      await post<{ submitted: boolean }, SignupRequestFormValues>('/auth/signup-requests', values);
      form.reset();
      setSubmitted(true);
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'Could not submit your request'));
    }
  });

  return (
    <>
      <Seo
        title="Request a Trizen Dialog Account"
        description="Request access to Trizen Dialog for your business."
        path="/signup"
        noindex
      />
      <AuthPageShell
        title={submitted ? 'Request received' : 'Request account access'}
        description={
          submitted
            ? 'Our team will review your details and follow up about account access.'
            : 'Share your details and our team will review your request for a workspace.'
        }
        footer={
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        }
      >
        {submitted ? (
          <div className="space-y-5 text-center">
            <CheckCircle2 className="mx-auto size-10 text-primary" aria-hidden="true" />
            <p className="text-sm leading-6 text-muted-foreground">
              Your request is now with our platform team. If it is approved, they will contact you
              using the work email you provided.
            </p>
            <Button asChild variant="outline" className="w-full rounded-xl">
              <Link to="/">Back to home</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            {signupRequestFields.map(({ name, label, placeholder, type, autoComplete }) => (
              <div key={name} className="space-y-2">
                <label htmlFor={name} className="text-[0.8125rem] font-medium text-foreground">
                  {label}
                </label>
                <Input
                  id={name}
                  type={type}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  className="h-11 rounded-xl border-border/80 bg-background px-3.5 text-[0.9375rem] shadow-none transition focus-visible:ring-primary/30"
                  {...form.register(name)}
                />
                {form.formState.errors[name]?.message ? (
                  <p className="text-sm text-destructive">{form.formState.errors[name].message}</p>
                ) : null}
              </div>
            ))}

            {error ? (
              <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              className="h-11 w-full rounded-xl text-[0.9375rem] font-semibold"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Submitting…' : 'Contact sales'}
              <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Button>
          </form>
        )}
      </AuthPageShell>
    </>
  );
}
