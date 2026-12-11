import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Seo } from '@/components/seo/Seo';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <Seo
        title="Page Not Found - Trizen Dialog"
        description="The requested Trizen Dialog page could not be found."
        path="/404"
        noindex
      />
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Button asChild>
        <Link to="/overview">Go to overview</Link>
      </Button>
    </div>
  );
}
