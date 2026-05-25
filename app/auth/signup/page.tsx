import { SignupForm } from '@/components/auth/signup-form';
import Link from 'next/link';

export const metadata = {
  title: 'Create Account - GigConnect',
  description: 'Sign up for a new GigConnect account',
};

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-secondary/20 px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold text-primary">GigConnect</div>
          <p className="text-muted-foreground">Find and offer gigs on your terms</p>
        </div>
        
        <SignupForm />

        <div className="text-center text-sm">
          <p className="text-muted-foreground">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-primary hover:underline font-medium">
              Sign in instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
