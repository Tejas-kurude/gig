'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usersApi, type PublicSeekerProfile } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { formatRupee } from '@/lib/currency';
import { Star, ArrowLeft, MapPin, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

export function ApplicantProfileClient() {
  const params = useParams();
  const applicantId = params.id as string;
  const { loading: authLoading } = useRequireAuth('job-giver');
  const [profile, setProfile] = useState<PublicSeekerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!applicantId || authLoading) return;
    usersApi
      .getById(applicantId)
      .then(({ data }) => {
        setProfile({
          user: data.user,
          stats: data.stats,
          recentGigs: data.recentGigs ?? [],
          ratings: data.ratings ?? [],
        });
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, [applicantId, authLoading]);

  if (authLoading || loading) {
    return <p className="p-8 text-muted-foreground">Loading applicant profile...</p>;
  }

  if (!profile?.user) {
    return (
      <div className="p-8 space-y-4">
        <p className="text-muted-foreground">Applicant not found.</p>
        <Link href="/job-giver/applications">
          <Button variant="outline">Back to applications</Button>
        </Link>
      </div>
    );
  }

  const { user, stats, recentGigs, ratings } = profile;
  const rating = stats.rating ?? user.rating ?? 0;
  const reviews = stats.reviewsCount ?? user.reviews ?? 0;
  const ratingLabel =
    reviews > 0 ? `${rating.toFixed(1)} (${reviews} review${reviews === 1 ? '' : 's'})` : 'No ratings yet';

  return (
    <div className="p-4 md:p-8 space-y-8">
      <Link
        href="/job-giver/applications"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to applications
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-4xl shrink-0">
              {user.avatar || '👤'}
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl">{user.fullName}</CardTitle>
              <CardDescription>{user.title || 'Job seeker'}</CardDescription>
              <div className="flex items-center gap-2 pt-1">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i <= Math.round(rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium">{ratingLabel}</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 border-t border-border pt-6">
          {user.bio && (
            <div>
              <p className="text-sm font-medium mb-1">About</p>
              <p className="text-sm text-muted-foreground">{user.bio}</p>
            </div>
          )}

          {user.skills && user.skills.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">Skills</p>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <span key={skill} className="text-sm bg-secondary px-3 py-1 rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Jobs completed</p>
              <p className="text-2xl font-bold">{stats.completedJobs}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total earnings</p>
              <p className="text-2xl font-bold">{formatRupee(stats.totalEarnings ?? 0)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Success rate</p>
              <p className="text-2xl font-bold">{stats.successRate ?? 0}%</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Profile views</p>
              <p className="text-2xl font-bold">{stats.profileViews}</p>
            </div>
          </div>

          {user.phone && (
            <p className="text-sm text-muted-foreground">Phone: {user.phone}</p>
          )}
        </CardContent>
      </Card>

      {ratings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Client ratings</CardTitle>
            <CardDescription>Ratings from completed gigs on GigConnect</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {ratings.map((r, i) => (
              <div
                key={`${r.jobTitle}-${i}`}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <div>
                  <p className="text-sm font-medium">{r.jobTitle}</p>
                  {r.completedAt && (
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.completedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <span className="text-sm font-semibold text-yellow-600">{r.rating}⭐</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Completed gigs</CardTitle>
          <CardDescription>Recent work history on the platform</CardDescription>
        </CardHeader>
        <CardContent>
          {recentGigs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No completed gigs yet.</p>
          ) : (
            <div className="space-y-4">
              {recentGigs.map((gig) => (
                <div
                  key={gig.id}
                  className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-border last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="font-medium flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      {gig.jobTitle}
                    </p>
                    {gig.category && (
                      <p className="text-xs text-muted-foreground">{gig.category}</p>
                    )}
                    {gig.location && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {gig.location}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-700 dark:text-green-400">
                      {formatRupee(gig.budget)}
                    </p>
                    {gig.rating != null && (
                      <p className="text-xs text-yellow-600">{gig.rating}⭐ rating</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
