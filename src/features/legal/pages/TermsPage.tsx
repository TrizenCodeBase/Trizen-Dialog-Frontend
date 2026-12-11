import { Link } from 'react-router-dom';
import { APP_NAME } from '@/constants/branding';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Seo } from '@/components/seo/Seo';

export function TermsPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Seo
        title="Terms of Service - Trizen Dialog"
        description="Review the terms for using Trizen Dialog and its WhatsApp messaging workspace."
        path="/terms"
        noindex
      />
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Terms of Service</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>{APP_NAME} terms placeholder. Replace with legal copy before production.</p>
          <Button asChild variant="outline">
            <Link to="/">Back to home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
