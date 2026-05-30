import { ProtectedRoute } from '@/components/protected-route';
import { Navbar } from '@/components/navbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen relative overflow-hidden">
        <Navbar />
        <main className="w-full h-screen mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
