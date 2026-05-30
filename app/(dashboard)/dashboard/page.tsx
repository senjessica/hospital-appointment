'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useAppointments } from '@/lib/use-mock-api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const { appointments, isLoading } = useAppointments(user?.id);

  const [checkerStep, setCheckerStep] = useState(1);
  const [selectedSymptom, setSelectedSymptom] = useState('');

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

  const formatDate = (dateString?: string, timeString?: string) => {
    if (!dateString || !timeString) return 'Date non spécifiée';
    return `${new Date(dateString).toLocaleDateString('fr-FR', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })} à ${timeString}`;
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Welcome back, <span className="text-primary">{user?.name}</span>!</h1>
        <p className="text-lg text-muted-foreground font-medium">
          {user?.role === 'patient' && 'Manage your medical appointments and health records with ease.'}
          {user?.role === 'doctor' && 'View your schedule and manage patient appointments efficiently.'}
          {user?.role === 'admin' && 'Monitor the hospital appointment system and ensure smooth operations.'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-150">
        <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-transform duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground">{appointments.length}</div>
            <p className="text-sm text-primary font-semibold mt-2">All time records</p>
          </CardContent>
        </Card>

        <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-transform duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Upcoming</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground">
              {appointments.filter((a) => a.status === 'confirmed').length}
            </div>
            <p className="text-sm text-primary font-semibold mt-2">Scheduled visits</p>
          </CardContent>
        </Card>

        <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-transform duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground">
              {appointments.filter((a) => a.status === 'completed').length}
            </div>
            <p className="text-sm text-primary font-semibold mt-2">Successfully finished</p>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
        
        {/* Left Side: Recent Appointments */}
        <div className="lg:col-span-2">
          <Card className="glass border-white/20 shadow-2xl overflow-hidden rounded-3xl">
            <CardHeader className="bg-white/40 dark:bg-black/20 border-b border-border/40 pb-6 pt-8 px-8">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold">Recent Appointments</CardTitle>
                  <CardDescription className="text-base mt-1">Your latest medical activities</CardDescription>
                </div>
                {user?.role === 'patient' && (
                  <Link href="/appointments/book">
                    <Button className="bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/30 rounded-xl px-6 h-12 hover:-translate-y-0.5 transition-all">
                      Book Appointment
                    </Button>
                  </Link>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-8">
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-muted/40 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : appointments.length > 0 ? (
                <div className="space-y-4">
                  {appointments.slice(0, 5).map((appointment) => (
                    <div
                      key={appointment.id}
                      className="group flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl bg-white/40 dark:bg-black/20 border border-white/30 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/5 transition-all duration-300 hover:shadow-md gap-4"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{appointment.doctorName}</p>
                          {appointment.isVirtual && (
                            <Badge className="bg-primary/10 text-primary border-0 rounded-md text-[10px] font-bold py-0.5 px-2">
                              💻 Téléconsultation
                            </Badge>
                          )}
                        </div>
                        <p className="text-base text-muted-foreground mt-1">{appointment.reason}</p>
                        <div className="flex items-center gap-2 mt-3">
                          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          <p className="text-sm font-semibold text-foreground/80">{formatDate(appointment.appointmentDate, appointment.appointmentTime)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {appointment.isVirtual && appointment.status === 'confirmed' && (
                          <Link href={`/telehealth/${appointment.id}`}>
                            <Button className="bg-gradient-to-r from-primary to-secondary text-white font-bold h-11 px-5 rounded-xl shadow-md shadow-primary/20 text-sm transition-transform active:scale-95">
                              📹 Rejoindre
                            </Button>
                          </Link>
                        )}
                        <Badge className={`${getStatusColor(appointment.status)} border-0 px-4 py-1.5 rounded-lg font-bold uppercase tracking-wider text-xs shadow-sm`}>
                          {appointment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white/20 dark:bg-black/10 rounded-2xl border border-dashed border-border/60">
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                  </div>
                  <p className="text-lg font-medium text-foreground">No appointments yet</p>
                  <p className="text-sm text-muted-foreground mt-1 mb-6">You haven't scheduled any medical visits.</p>
                  {user?.role === 'patient' && (
                    <Link href="/appointments/book">
                      <Button className="font-bold rounded-xl shadow-md h-12 px-8">
                        Book your first appointment
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: AI Triage Symptom Checker */}
        {user?.role === 'patient' && (
          <div className="lg:col-span-1">
            <Card className="glass border-white/20 shadow-2xl overflow-hidden rounded-3xl flex flex-col h-full">
              <CardHeader className="bg-white/40 dark:bg-black/20 border-b border-border/40 pb-6 pt-8 px-6">
                <CardTitle className="text-xl font-bold flex items-center gap-2">🩺 Orientation Médicale</CardTitle>
                <CardDescription className="text-sm mt-1">Identifiez le bon spécialiste en fonction de vos symptômes.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col justify-between">
                {checkerStep === 1 ? (
                  <div className="space-y-4">
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Sélectionnez votre symptôme principal :</p>
                    <div className="space-y-3">
                      <button
                        onClick={() => { setSelectedSymptom('cardio'); setCheckerStep(2); }}
                        className="w-full text-left p-4 rounded-xl border border-white/20 bg-white/20 dark:bg-white/5 hover:bg-primary/5 hover:border-primary/30 transition-all font-medium text-sm flex items-center gap-3"
                      >
                        <span>🫀</span>
                        <div>
                          <div className="font-bold text-foreground">Douleur / Palpitation</div>
                          <div className="text-[10px] text-muted-foreground">Poitrine, essoufflement, pouls rapide</div>
                        </div>
                      </button>

                      <button
                        onClick={() => { setSelectedSymptom('dermato'); setCheckerStep(2); }}
                        className="w-full text-left p-4 rounded-xl border border-white/20 bg-white/20 dark:bg-white/5 hover:bg-primary/5 hover:border-primary/30 transition-all font-medium text-sm flex items-center gap-3"
                      >
                        <span>🩺</span>
                        <div>
                          <div className="font-bold text-foreground">Problème Cutané</div>
                          <div className="text-[10px] text-muted-foreground">Éruption, démangeaisons, grain de beauté</div>
                        </div>
                      </button>

                      <button
                        onClick={() => { setSelectedSymptom('general'); setCheckerStep(2); }}
                        className="w-full text-left p-4 rounded-xl border border-white/20 bg-white/20 dark:bg-white/5 hover:bg-primary/5 hover:border-primary/30 transition-all font-medium text-sm flex items-center gap-3"
                      >
                        <span>🤒</span>
                        <div>
                          <div className="font-bold text-foreground">Symptômes Généraux</div>
                          <div className="text-[10px] text-muted-foreground">Fièvre, toux, fatigue intense, grippe</div>
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                      <div className="text-xs font-semibold uppercase tracking-wider">Spécialiste Recommandé :</div>
                      <div className="text-lg font-extrabold mt-1">
                        {selectedSymptom === 'cardio' && 'Cardiologue 🫀'}
                        {selectedSymptom === 'dermato' && 'Dermatologue 🩺'}
                        {selectedSymptom === 'general' && 'Médecin Généraliste 🤒'}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground space-y-2 leading-relaxed">
                      {selectedSymptom === 'cardio' && (
                        <p className="border-l-2 border-red-500/50 pl-2 text-red-600 dark:text-red-400">
                          ⚠️ <strong>Attention :</strong> Si vous ressentez une douleur intense et persistante irradiant vers le bras gauche, composez immédiatement le 15 (Samu).
                        </p>
                      )}
                      {selectedSymptom === 'dermato' && (
                        <p>Nous vous recommandons de faire surveiller toute anomalie ou modification rapide de votre peau.</p>
                      )}
                      {selectedSymptom === 'general' && (
                        <p>Idéal pour un premier diagnostic général, prescription d'examens complémentaires ou traitement courant.</p>
                      )}
                    </div>

                    <div className="pt-2 space-y-2">
                      <Link
                        href={`/appointments/book?specialty=${
                          selectedSymptom === 'cardio' ? 'Cardiologue' :
                          selectedSymptom === 'dermato' ? 'Dermatologue' : 'Médecin Généraliste'
                        }`}
                      >
                        <Button className="w-full bg-primary hover:bg-primary/95 text-white font-bold h-11 rounded-xl text-xs">
                          Prendre RDV en 1-Clic
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        onClick={() => setCheckerStep(1)}
                        className="w-full h-11 text-xs text-muted-foreground hover:bg-transparent"
                      >
                        Retour aux symptômes
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
