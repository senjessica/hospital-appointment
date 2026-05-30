'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: 'home' },
    ...(user?.role === 'patient' ? [{ href: '/appointments', label: 'My Appointments', icon: 'calendar' }] : []),
    ...(user?.role === 'doctor' ? [{ href: '/schedule', label: 'Schedule', icon: 'clock' }] : []),
    ...(user?.role === 'admin' ? [{ href: '/admin', label: 'Administration', icon: 'settings' }] : []),
  ];

  return (
    <div className="sticky top-4 z-50 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto transition-all duration-300">
      <nav className="glass rounded-2xl w-full border border-white/20 shadow-lg shadow-primary/5 transition-all duration-300">
        <div className="px-4 sm:px-6">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/dashboard" className="flex items-center gap-3 font-extrabold text-xl text-foreground group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center shadow-md shadow-primary/20 transform group-hover:rotate-6 transition-transform duration-300">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span>MediCare<span className="text-primary">.</span></span>
            </Link>

            {/* Nav Items */}
            <div className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                    pathname === item.href
                      ? 'bg-primary text-white shadow-md shadow-primary/30'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* User Menu & Hamburger */}
            <div className="flex items-center gap-2 sm:gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="w-12 h-12 rounded-xl p-0 hover:bg-secondary/60 transition-colors border border-transparent hover:border-white/20">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary font-bold shadow-inner">
                      {user?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 glass rounded-xl border-white/20 p-2 shadow-2xl">
                  <DropdownMenuLabel className="flex flex-col space-y-1 p-3">
                    <p className="text-base font-bold">{user?.name}</p>
                    <p className="text-xs font-medium text-muted-foreground">{user?.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/50 my-1" />
                  <DropdownMenuGroup className="p-1">
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer font-medium focus:bg-primary/10 focus:text-primary transition-colors py-2.5">
                      <Link href="/profile">Profile Settings</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer font-medium focus:bg-primary/10 focus:text-primary transition-colors py-2.5">
                      <Link href="/help">Help & Support</Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator className="bg-border/50 my-1" />
                  <DropdownMenuItem onClick={handleLogout} className="rounded-lg text-destructive cursor-pointer font-bold focus:bg-destructive/10 focus:text-destructive transition-colors py-2.5 m-1">
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Hamburger Toggle */}
              <Button
                variant="ghost"
                className="md:hidden w-12 h-12 rounded-xl p-0 hover:bg-secondary/60 transition-colors border border-transparent hover:border-white/20"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <svg className="w-6 h-6 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </Button>
            </div>
          </div>
        </div>

        {/* Collapsible Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-4 space-y-2 bg-[#0B0D17]/80 backdrop-blur-xl rounded-b-2xl animate-in slide-in-from-top-5 duration-300">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                  pathname === item.href
                    ? 'bg-primary text-white shadow-md shadow-primary/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </div>
  );
};
