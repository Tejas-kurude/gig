import { Suspense } from 'react';
import { BrowseJobsClient } from '@/components/jobs/browse-jobs-client';

export const metadata = {
  title: 'Browse Jobs - GigConnect',
  description: 'Find and apply for gigs',
};

export default function BrowseJobsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-muted-foreground">Loading jobs...</p>}>
      <BrowseJobsClient />
    </Suspense>
  );
}
