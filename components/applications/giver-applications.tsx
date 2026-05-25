'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { applicationsApi, messagesApi, type Application } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { Star } from 'lucide-react';
import { toast } from 'sonner';

function StarRatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          className="p-0.5"
          aria-label={`Rate ${i} stars`}
        >
          <Star
            className={`h-6 w-6 ${
              i <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export function GiverApplications() {
  const router = useRouter();
  const { loading: authLoading } = useRequireAuth('job-giver');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  const load = () => {
    applicationsApi
      .getReceived()
      .then(({ data }) => setApplications(data.applications))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleMessage = async (applicantId?: string) => {
    if (!applicantId) {
      router.push('/job-giver/messages');
      return;
    }
    try {
      await messagesApi.send({
        recipientId: applicantId,
        content: 'Hi! I would like to discuss your application.',
        subject: 'Regarding your application',
      });
      toast.success('Conversation started');
      router.push('/job-giver/messages');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to start conversation');
    }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      await applicationsApi.updateStatus(id, status);
      toast.success(`Application ${status.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update');
    }
  };

  const handleComplete = async (app: Application) => {
    const rating = ratings[app.id] ?? 0;
    if (rating < 1) {
      toast.error('Please select a rating before completing');
      return;
    }
    setCompletingId(app.id);
    try {
      await applicationsApi.complete(app.id, rating);
      toast.success('Job marked complete. Rating saved to applicant profile.');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to complete');
    } finally {
      setCompletingId(null);
    }
  };

  const newApplications = applications.filter(
    (a) => a.status === 'Pending' || a.status === 'New'
  );

  if (authLoading || loading) return <p className="p-8 text-muted-foreground">Loading applications...</p>;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Applications</h1>
        <p className="text-muted-foreground">Review and manage freelancer applications</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium">New Applications</p>
            <div className="text-3xl font-bold">{newApplications.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium">Total Applications</p>
            <div className="text-3xl font-bold">{applications.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium">Avg. Rating</p>
            <div className="text-3xl font-bold">
              {applications.length
                ? (applications.reduce((s, a) => s + (a.rating || 0), 0) / applications.length).toFixed(1)
                : '0'}
              ⭐
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Applications ({applications.length})</h2>
        {applications.length === 0 ? (
          <p className="text-muted-foreground">No applications yet.</p>
        ) : (
          applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {app.applicantId ? (
                      <Link
                        href={`/job-giver/applicants/${app.applicantId}`}
                        className="font-semibold text-lg hover:text-primary hover:underline"
                      >
                        {app.freelancerName}
                      </Link>
                    ) : (
                      <h3 className="font-semibold text-lg">{app.freelancerName}</h3>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < Math.floor(app.rating || 0)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {app.rating} • {app.reviews} reviews
                      </span>
                    </div>
                    <div className="space-y-3 mt-4">
                      <p className="text-xs text-muted-foreground mb-1">Applied for: {app.jobTitle}</p>
                      <p className="text-sm font-medium">{app.proposalText}</p>
                      <p className="text-xs text-muted-foreground">Applied {app.appliedDate}</p>
                      {app.status === 'Completed' && app.giverRating != null && (
                        <p className="text-xs text-green-700 dark:text-green-400">
                          You rated this worker {app.giverRating}⭐
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full shrink-0 ${
                      app.status === 'Accepted'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : app.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
                  {app.status === 'Pending' || app.status === 'New' ? (
                    <>
                      <Button variant="default" size="sm" onClick={() => handleStatus(app.id, 'Accepted')}>
                        Accept
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleStatus(app.id, 'Declined')}>
                        Decline
                      </Button>
                    </>
                  ) : null}
                  {app.status === 'Accepted' && (
                    <div className="w-full space-y-3 pt-2">
                      <p className="text-sm font-medium">Mark gig completed & rate applicant</p>
                      <StarRatingInput
                        value={ratings[app.id] ?? 0}
                        onChange={(n) => setRatings((r) => ({ ...r, [app.id]: n }))}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleComplete(app)}
                        disabled={completingId === app.id}
                      >
                        {completingId === app.id ? 'Saving...' : 'Complete Job & Submit Rating'}
                      </Button>
                    </div>
                  )}
                  <Button variant="outline" size="sm" onClick={() => handleMessage(app.applicantId)}>
                    Message
                  </Button>
                  {app.applicantId && (
                    <Link href={`/job-giver/applicants/${app.applicantId}`}>
                      <Button variant="outline" size="sm">
                        View Profile
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
