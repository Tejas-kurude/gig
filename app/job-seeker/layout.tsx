import { Sidebar } from '@/components/dashboard/sidebar';
import { AuthWrapper } from '@/components/dashboard/auth-wrapper';

const jobSeekerLinks = [
  { href: '/job-seeker/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/job-seeker/browse-jobs', label: 'Browse Jobs', icon: '🔍' },
  { href: '/job-seeker/categories', label: 'Categories', icon: '📂' },
  { href: '/job-seeker/applications', label: 'Applications', icon: '📋' },
  { href: '/job-seeker/messages', label: 'Messages', icon: '💬' },
  { href: '/job-seeker/profile', label: 'Profile', icon: '👤' },
  { href: '/job-seeker/map-view', label: 'Map View', icon: '🗺️' },
  { href: '/job-seeker/analytics', label: 'Analytics', icon: '📈' },
];

export default function JobSeekerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper role="job-seeker">
      <div className="flex">
        <Sidebar role="job-seeker" links={jobSeekerLinks} userName="" />
        <main className="flex-1 md:ml-0 pt-16 md:pt-0">
          <div className="min-h-screen bg-background">{children}</div>
        </main>
      </div>
    </AuthWrapper>
  );
}
