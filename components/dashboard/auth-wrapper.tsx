'use client';

import { useRequireAuth } from '@/hooks/use-require-auth';

export function AuthWrapper({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: 'job-seeker' | 'job-giver' | 'admin';
}) {
  const { loading } = useRequireAuth(role);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
