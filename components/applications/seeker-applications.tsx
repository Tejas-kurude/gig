'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { applicationsApi, type Application } from '@/lib/api';
import { IndianRupee } from 'lucide-react';
import { formatRupee } from '@/lib/currency';
import { toast } from 'sonner';
import { useRequireAuth } from '@/hooks/use-require-auth';

export function SeekerApplications() {
  const { loading: authLoading } = useRequireAuth('job-seeker');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationsApi
      .getMy()
      .then(({ data }) => setApplications(data.applications))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const pendingApps = applications.filter((a) => a.status === 'Pending');
  const acceptedApps = applications.filter((a) => a.status === 'Accepted');
  const completedApps = applications.filter((a) => a.status === 'Completed');
  const rejectedApps = applications.filter((a) => a.status === 'Rejected' || a.status === 'Declined');

  if (authLoading || loading) return <p className="p-8 text-muted-foreground">Loading applications...</p>;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">My Applications</h1>
        <p className="text-muted-foreground">Track the status of your job applications</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{applications.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Accepted</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{acceptedApps.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{pendingApps.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {[
          { title: 'Pending Applications', apps: pendingApps },
          { title: 'Accepted Applications', apps: acceptedApps },
          { title: 'Completed Gigs', apps: completedApps },
          { title: 'Rejected Applications', apps: rejectedApps },
        ].map(
          ({ title, apps }) =>
            apps.length > 0 && (
              <div key={title} className="space-y-3">
                <h2 className="text-xl font-semibold">{title}</h2>
                <div className="space-y-2">
                  {apps.map((app) => (
                    <Card key={app.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold">{app.jobTitle}</h3>
                            <p className="text-sm text-muted-foreground">{app.companyName}</p>
                            <div className="flex items-center gap-4 mt-3">
                              <div className="flex items-center gap-2">
                                <IndianRupee className="h-4 w-4 text-green-600" />
                                <span className="text-sm font-medium">{formatRupee(app.budget)}</span>
                              </div>
                              <span className="text-xs text-muted-foreground">Applied {app.appliedDate}</span>
                            </div>
                          </div>
                          <span
                            className={`text-sm px-3 py-1 rounded-full font-medium ${
                              app.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                                : app.status === 'Accepted'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                  : app.status === 'Pending'
                                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        {app.status === 'Completed' && app.giverRating != null && (
                          <p className="text-sm text-green-700 dark:text-green-400 mt-2">
                            Client rated you {app.giverRating}⭐ — reflected on your profile
                          </p>
                        )}
                        {app.status === 'Accepted' && (
                          <Link href="/job-seeker/messages">
                            <Button className="mt-4" size="sm">
                              Message Client
                            </Button>
                          </Link>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )
        )}
      </div>
    </div>
  );
}
