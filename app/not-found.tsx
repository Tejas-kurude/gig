import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
      <p className="text-8xl font-bold text-primary">404</p>
      <h1 className="text-3xl font-bold mt-4">Page Not Found</h1>
      <p className="text-muted-foreground mt-2 max-w-md">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="flex gap-4 mt-8">
        <Link href="/">
          <Button>Go Home</Button>
        </Link>
        <Link href="/auth/login">
          <Button variant="outline">Sign In</Button>
        </Link>
      </div>
    </div>
  );
}
