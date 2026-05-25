import { PostJobForm } from '@/components/jobs/post-job-form';

export const metadata = {
  title: 'Post a Job - GigConnect',
  description: 'Create and post a new gig',
};

export default function PostJobPage() {
  return <PostJobForm />;
}
