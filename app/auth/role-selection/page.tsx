import { RoleSelection } from '@/components/auth/role-selection';

export const metadata = {
  title: 'Choose Role - GigConnect',
  description: 'Select your role on GigConnect',
};

export default function RoleSelectionPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-secondary/20 px-4 py-8">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold text-primary">Welcome to GigConnect</div>
          <p className="text-muted-foreground">Let&apos;s get you started on the right path</p>
        </div>
        
        <RoleSelection />
      </div>
    </div>
  );
}
