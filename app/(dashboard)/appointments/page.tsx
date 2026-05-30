'use client';

import { useAuth } from '@/lib/auth-context';
import { useAppointments, appointmentMutations } from '@/lib/use-mock-api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { QRCodeDisplay } from '@/components/qr-code-display';
import { toast } from 'sonner';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { appointments, isLoading, mutate } = useAppointments(user?.id);

  const formatDate = (dateString?: string, timeString?: string) => {
    if (!dateString || !timeString) return 'Date non spécifiée';
    return `${new Date(dateString).toLocaleDateString('fr-FR', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })} à ${timeString}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100/80 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'completed':
        return 'bg-green-100/80 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'cancelled':
        return 'bg-red-100/80 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'pending':
        return 'bg-yellow-100/80 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default:
        return 'bg-gray-100/80 text-gray-800 dark:bg-gray-800/50 dark:text-gray-300';
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) {
      try {
        await appointmentMutations.cancel(appointmentId);
        toast.success("Rendez-vous annulé avec succès");
        mutate(); // Reactive reload of list
      } catch (err: any) {
        toast.error(err.message || "Erreur lors de l'annulation du rendez-vous");
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">My <span className="text-primary">Appointments</span></h1>
        <p className="text-lg text-muted-foreground font-medium">View and manage your upcoming and past medical visits.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Booking Call to Action */}
        <div className="lg:col-span-1">
          <Card className="glass border-white/20 shadow-2xl sticky top-24 overflow-hidden rounded-3xl group">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary" />
            <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-500" />
            <CardHeader className="relative z-10 pt-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-primary/60 text-white flex items-center justify-center mb-4 shadow-lg shadow-primary/20 transform group-hover:scale-105 transition-transform duration-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
              <CardTitle className="text-2xl font-bold">Need a new appointment?</CardTitle>
              <CardDescription className="text-base">Schedule a visit with a specialist</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 pb-8">
              <p className="text-sm text-muted-foreground mb-6 font-medium">
                Choose a doctor, check their availability, and secure your time slot instantly in our modernized system.
              </p>
              <Link href="/appointments/book">
                <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 rounded-xl shadow-lg shadow-primary/30 hover:-translate-y-1 transition-all duration-300">
                  Book an Appointment
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Appointments List */}
        <div className="lg:col-span-2">
          <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-white/40 dark:bg-black/20 border-b border-border/40 pb-6 pt-8 px-8">
              <CardTitle className="text-2xl font-bold">Your Appointments</CardTitle>
              <CardDescription className="text-base mt-1">All your scheduled medical visits</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-muted/40 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : appointments.length > 0 ? (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="group p-6 rounded-2xl bg-white/40 dark:bg-black/20 border border-white/30 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/5 transition-all duration-300 hover:shadow-md space-y-4 relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between">
                        <div className="text-left">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-xl text-foreground group-hover:text-primary transition-colors">{appointment.doctorName}</p>
                            {appointment.isVirtual && (
                              <Badge className="bg-primary/10 text-primary border-0 rounded-md text-[10px] font-bold py-0.5 px-2">
                                💻 Téléconsultation
                              </Badge>
                            )}
                          </div>
                          <p className="text-base text-muted-foreground mt-1 font-medium">{appointment.reason}</p>
                        </div>
                        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
                          <Badge className={`${getStatusColor(appointment.status)} border-0 px-4 py-1.5 rounded-lg font-bold uppercase tracking-wider text-xs shadow-sm`}>
                            {appointment.status}
                          </Badge>
                          
                          {/* Cancel Button for patients */}
                          {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelAppointment(appointment.id)}
                              className="text-xs text-red-500 border-red-500/20 hover:border-red-500 hover:bg-red-500/10 font-bold px-3 py-1.5 h-8 rounded-lg shadow-sm transition-transform active:scale-95"
                            >
                              Annuler
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 text-sm text-foreground/80 font-semibold bg-background/50 dark:bg-black/40 p-3 rounded-xl border border-white/10 shadow-inner">
                          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          {formatDate(appointment.appointmentDate, appointment.appointmentTime)}
                        </div>
                        
                        {appointment.code && (
                          <div className="flex items-center gap-3 text-sm bg-primary/5 p-3 rounded-xl border border-primary/20">
                            <span className="text-xs text-primary font-bold uppercase tracking-wider">Code:</span>
                            <span className="font-mono font-black text-lg tracking-widest text-primary flex-1">{appointment.code}</span>
                            
                            {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 px-2 text-primary hover:bg-primary/20 hover:text-primary">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md glass border-white/20">
                                  <DialogHeader>
                                    <DialogTitle className="text-2xl font-bold text-center">Your QR Code</DialogTitle>
                                    <DialogDescription className="text-center text-base">
                                      Show this to the receptionist to check in.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="flex flex-col items-center justify-center py-6">
                                    <div className="bg-white p-4 rounded-3xl shadow-lg border border-gray-100">
                                      <QRCodeDisplay value={appointment.code} size={200} />
                                    </div>
                                    <p className="mt-6 text-3xl font-mono font-black tracking-[0.2em] text-primary">{appointment.code}</p>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {appointment.location && (
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span className="font-medium">{appointment.location}</span>
                        </div>
                      )}
                      
                      {appointment.notes && (
                        <div className="text-sm text-muted-foreground bg-secondary/30 dark:bg-secondary/10 p-4 rounded-xl border border-secondary/50 font-medium italic text-left">
                          "{appointment.notes}"
                        </div>
                      )}

                      {appointment.isVirtual && appointment.status === 'confirmed' && (
                        <div className="pt-2 text-left">
                          <Link href={`/telehealth/${appointment.id}`}>
                            <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary text-white font-bold h-12 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2">
                              📹 Rejoindre la Téléconsultation
                            </Button>
                          </Link>
                        </div>
                      )}
                      
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white/20 dark:bg-black/10 rounded-2xl border border-dashed border-border/60">
                  <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <p className="text-xl font-bold text-foreground">No appointments booked yet</p>
                  <p className="text-base text-muted-foreground mt-2 mb-8 max-w-md mx-auto">Your appointment history is currently empty. Schedule a new visit to get started.</p>
                  <Link href="/appointments/book">
                    <Button className="h-14 px-8 text-lg font-bold rounded-xl shadow-lg shadow-primary/30 hover:-translate-y-1 transition-all duration-300">
                      Book your first appointment
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
