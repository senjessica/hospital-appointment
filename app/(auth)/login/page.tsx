'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-background">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] mix-blend-multiply opacity-70 animate-pulse duration-10000" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/60 rounded-full blur-[120px] mix-blend-multiply opacity-70 animate-pulse duration-7000 delay-1000" />
      </div>

      <div className="relative w-full max-w-md px-4 z-10">
        <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary to-primary/60 shadow-xl shadow-primary/20 mb-6 transform rotate-3 hover:rotate-0 transition-transform duration-300">
            <svg
              className="w-10 h-10 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-foreground tracking-tight">MediCare<span className="text-primary">.</span></h1>
          <p className="text-muted-foreground mt-3 font-medium text-lg">Next-Gen Hospital Management</p>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
          <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            <CardHeader className="space-y-3 pt-8 pb-4 text-center">
              <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
              <CardDescription className="text-base">Sign in to your portal</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2 relative group">
                  <label htmlFor="email" className="text-sm font-semibold text-foreground/80 ml-1">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                  />
                </div>

                <div className="space-y-2 relative group">
                  <div className="flex items-center justify-between ml-1">
                    <label htmlFor="password" className="text-sm font-semibold text-foreground/80">
                      Password
                    </label>
                    <Link href="#" className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">Forgot?</Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold text-lg h-12 rounded-xl shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-1"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-3">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Authenticating...
                    </span>
                  ) : (
                    'Sign In'
                  )}
                </Button>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/60" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest">
                    <span className="bg-background/80 px-4 text-muted-foreground backdrop-blur-sm rounded-full">Demo Accounts</span>
                  </div>
                </div>

                <div className="bg-secondary/40 backdrop-blur-md border border-secondary/50 rounded-xl p-4 space-y-3 text-sm shadow-inner">
                  <div className="flex justify-between items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" onClick={() => {setEmail('patient@example.com'); setPassword('password')}}>
                    <span className="font-semibold text-primary">Patient</span>
                    <span className="font-mono text-xs bg-background/50 px-2 py-1 rounded-md">patient@example.com</span>
                  </div>
                  <div className="flex justify-between items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" onClick={() => {setEmail('doctor@example.com'); setPassword('password')}}>
                    <span className="font-semibold text-primary">Doctor</span>
                    <span className="font-mono text-xs bg-background/50 px-2 py-1 rounded-md">doctor@example.com</span>
                  </div>
                  <div className="flex justify-between items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" onClick={() => {setEmail('admin@example.com'); setPassword('password')}}>
                    <span className="font-semibold text-primary">Admin</span>
                    <span className="font-mono text-xs bg-background/50 px-2 py-1 rounded-md">admin@example.com</span>
                  </div>
                </div>
                <p className="text-center text-sm font-semibold mt-4">
                  Nouveau sur MediCare ?{' '}
                  <Link href="/register" className="text-primary hover:underline">
                    Créer un compte
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8 font-medium">
          Need support?{' '}
          <Link href="/support" className="text-primary hover:text-primary/80 transition-colors">
            Contact IT Helpdesk
          </Link>
        </p>
      </div>
    </div>
  );
}
