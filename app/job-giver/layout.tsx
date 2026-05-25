import { Sidebar } from '@/components/dashboard/sidebar';
import { AuthWrapper } from '@/components/dashboard/auth-wrapper';

const jobGiverLinks = [
  { href: '/job-giver/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/job-giver/post-job', label: 'Post a Job', icon: '✍️' },
  { href: '/job-giver/my-jobs', label: 'My Jobs', icon: '📋' },
  { href: '/job-giver/applications', label: 'Applications', icon: '📥' },
  { href: '/job-giver/messages', label: 'Messages', icon: '💬' },
  { href: '/job-giver/profile', label: 'Company Profile', icon: '🏢' },
  { href: '/job-giver/analytics', label: 'Analytics', icon: '📈' },
];

export default function JobGiverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper role="job-giver">
      <div className="flex">
        <Sidebar role="job-giver" links={jobGiverLinks} userName="" />
        <main className="flex-1 md:ml-0 pt-16 md:pt-0">
          <div className="min-h-screen bg-background">{children}</div>
        </main>
      </div>
    </AuthWrapper>
  );
}
