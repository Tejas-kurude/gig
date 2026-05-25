import { Sidebar } from '@/components/dashboard/sidebar';
import { AuthWrapper } from '@/components/dashboard/auth-wrapper';

const adminLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthWrapper role="admin">
      <div className="flex">
        <Sidebar role="admin" links={adminLinks} userName="" />
        <main className="flex-1 md:ml-0 pt-16 md:pt-0">
          <div className="min-h-screen bg-background">{children}</div>
        </main>
      </div>
    </AuthWrapper>
  );
}
