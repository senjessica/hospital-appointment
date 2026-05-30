'use client';

import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Profile <span className="text-primary">Settings</span></h1>
        <p className="text-lg text-muted-foreground font-medium">Manage your personal account information and preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-2">
          <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-primary" />
            <CardHeader className="bg-white/40 dark:bg-black/20 border-b border-border/40 pb-6 pt-8 px-8">
              <CardTitle className="text-2xl font-bold">Personal Information</CardTitle>
              <CardDescription className="text-base mt-1">Update your profile details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-primary/30 relative group cursor-pointer overflow-hidden">
                    <span className="relative z-10 group-hover:scale-110 transition-transform duration-300">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{user?.name || 'User'}</h3>
                    <p className="text-sm text-primary font-bold uppercase tracking-wider mb-3">{user?.role || 'Guest'}</p>
                    <Button variant="outline" className="h-10 rounded-xl font-bold border-2 shadow-sm">Change Avatar</Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/40">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Full Name</label>
                    <Input
                      type="text"
                      defaultValue={user?.name || ''}
                      className="h-14 rounded-xl border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 text-foreground font-medium shadow-inner opacity-70 cursor-not-allowed"
                      disabled
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Email Address</label>
                    <Input
                      type="email"
                      defaultValue={user?.email || ''}
                      className="h-14 rounded-xl border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 text-foreground font-medium shadow-inner opacity-70 cursor-not-allowed"
                      disabled
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      </div>
                      <Input
                        type="tel"
                        defaultValue={user?.phone || ''}
                        className="h-14 pl-12 rounded-xl border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 text-foreground font-medium shadow-inner focus-visible:ring-primary/50 transition-all duration-300 hover:border-primary/30"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Role</label>
                    <Input
                      type="text"
                      defaultValue={user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ''}
                      className="h-14 rounded-xl border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 text-foreground font-medium shadow-inner opacity-70 cursor-not-allowed"
                      disabled
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-border/40 flex justify-end">
                  <Button className="h-14 px-8 text-lg font-bold rounded-xl shadow-lg shadow-primary/30 opacity-70 cursor-not-allowed" disabled>
                    Save Changes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Account Info */}
        <div className="space-y-8">
          <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
            <CardHeader className="bg-white/40 dark:bg-black/20 border-b border-border/40 pb-4 pt-6 px-6">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Account Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6 px-6">
              <div className="bg-white/40 dark:bg-black/20 p-4 rounded-2xl border border-white/20">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Member Since</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <p className="text-base font-bold text-foreground">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                  </p>
                </div>
              </div>
              <div className="bg-white/40 dark:bg-black/20 p-4 rounded-2xl border border-white/20">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Account Status</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <p className="text-sm font-black uppercase tracking-widest text-green-600 dark:text-green-400">
                    Active
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
