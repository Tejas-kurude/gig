import { LoginForm } from '@/components/auth/login-form';
import Link from 'next/link';

export const metadata = {
  title: 'Sign In - GigConnect',
  description: 'Sign in to your GigConnect account',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-secondary/20 px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold text-primary">GigConnect</div>
          <p className="text-muted-foreground">Find and offer gigs on your terms</p>
        </div>
        
        <LoginForm />

        <div className="text-center text-sm">
          <p className="text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-primary hover:underline font-medium">
              Create one for free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
