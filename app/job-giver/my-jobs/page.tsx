import { MyJobsClient } from '@/components/jobs/my-jobs-client';

export const metadata = { title: 'My Jobs - GigConnect', description: 'Manage your posted jobs' };

export default function MyJobsPage() {
  return <MyJobsClient />;
}
