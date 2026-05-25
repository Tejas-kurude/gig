'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { roleSelectionSchema, type RoleSelectionData } from '@/lib/auth-schemas';
import { authApi } from '@/lib/api';
import { setAuth, getDashboardPath } from '@/lib/auth-storage';
import { BriefcaseIcon, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export function RoleSelection() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'job-seeker' | 'job-giver' | null>(null);

  const {
    handleSubmit,
    formState: { errors },
  } = useForm<RoleSelectionData>({
    resolver: zodResolver(roleSelectionSchema),
    values: {
      role: selectedRole || 'job-seeker',
    },
  });

  const onSubmit = async (data: RoleSelectionData) => {
    setIsLoading(true);
    try {
      const { data: res } = await authApi.setRole(data.role);
      setAuth(res.token, res.user);
      router.push(getDashboardPath(res.user.role));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to set role');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Choose Your Role</CardTitle>
        <CardDescription>Select how you want to use GigConnect</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelectedRole('job-seeker')}
              className={`relative p-6 border-2 rounded-lg transition-all ${
                selectedRole === 'job-seeker'
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="text-4xl">🎯</div>
                <div>
                  <h3 className="font-semibold">Job Seeker</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Find and apply for gigs that match your skills
                  </p>
                </div>
                {selectedRole === 'job-seeker' && (
                  <CheckCircle2 className="h-5 w-5 text-primary absolute top-4 right-4" />
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('job-giver')}
              className={`relative p-6 border-2 rounded-lg transition-all ${
                selectedRole === 'job-giver'
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <BriefcaseIcon className="h-10 w-10" />
                <div>
                  <h3 className="font-semibold">Job Giver</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Post gigs and hire talented freelancers
                  </p>
                </div>
                {selectedRole === 'job-giver' && (
                  <CheckCircle2 className="h-5 w-5 text-primary absolute top-4 right-4" />
                )}
              </div>
            </button>
          </div>

          {errors.role && <p className="text-sm text-red-500">{errors.role.message}</p>}

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !selectedRole}
          >
            {isLoading ? 'Continuing...' : 'Continue'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
