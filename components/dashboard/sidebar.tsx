'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { clearAuth, getStoredUser } from '@/lib/auth-storage';

interface SidebarLink {
  href: string;
  label: string;
  icon: string;
}

interface SidebarProps {
  role: 'job-seeker' | 'job-giver' | 'admin';
  links: SidebarLink[];
  userName: string;
}

export function Sidebar({ role, links, userName: userNameProp }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [userName, setUserName] = useState(userNameProp);

  useEffect(() => {
    const user = getStoredUser();
    if (user?.fullName || user?.name) {
      setUserName(user.fullName || user.name || userNameProp);
    } else if (userNameProp) {
      setUserName(userNameProp);
    }
  }, [userNameProp]);

  useEffect(() => {
    const refreshUser = () => {
      const user = getStoredUser();
      if (user?.fullName || user?.name) {
        setUserName(user.fullName || user.name || '');
      }
    };
    window.addEventListener('storage', refreshUser);
    return () => window.removeEventListener('storage', refreshUser);
  }, []);

  const handleLogout = () => {
    clearAuth();
    window.location.href = '/auth/login';
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-6 py-8 border-b border-border">
        <h1 className="text-2xl font-bold text-primary">GigConnect</h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
              pathname === link.href
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-secondary'
            }`}
            onClick={() => setIsOpen(false)}
          >
            <span className="text-xl">{link.icon}</span>
            <span className="font-medium">{link.label}</span>
          </Link>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-medium text-sm">{userName}</p>
            <p className="text-xs text-muted-foreground capitalize">{role.replace('-', ' ')}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="bg-background"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative w-64 h-screen bg-card border-r border-border
        transition-transform duration-300 z-40
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {sidebarContent}
      </aside>
    </>
  );
}
