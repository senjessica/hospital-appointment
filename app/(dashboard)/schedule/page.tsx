'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProtectedRoute } from '@/components/protected-route';
import { useAuth } from '@/lib/auth-context';
import { useDoctorAppointments, useSchedules, appointmentMutations } from '@/lib/use-mock-api';
import { mockSaveSchedule, mockDeleteSchedule } from '@/lib/mock-data';
import { Schedule } from '@/lib/types';
import { toast } from 'sonner';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const DAY_SHORT: Record<string, string> = {
  Lundi: 'Lun', Mardi: 'Mar', Mercredi: 'Mer', Jeudi: 'Jeu',
  Vendredi: 'Ven', Samedi: 'Sam', Dimanche: 'Dim',
};
const DAY_COLOR: Record<string, string> = {
  Lundi: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Mardi: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  Mercredi: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  Jeudi: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  Vendredi: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  Samedi: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  Dimanche: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

const EMPTY_FORM = {
  dayOfWeek: 'Lundi',
  startTime: '08:00',
  endTime: '18:00',
  slotDuration: 30,
  maxPatientsPerDay: 12,
  breakStartTime: '12:00',
  breakEndTime: '13:00',
};

function getPatientName(patientId: string): string {
  if (patientId === 'p1') return 'Jean Dupont';
  try {
    const stored = localStorage.getItem('mockUsers');
    if (stored) {
      const users = JSON.parse(stored);
      const u = Object.values(users).find((us: any) => us.id === patientId);
      if (u) return (u as any).name;
    }
  } catch (_) {}
  return 'Patient #' + patientId.slice(-4);
}

export default function DoctorSchedulePage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState<'agenda' | 'disponibilites'>('agenda');

  // ── Appointments ──
  const { appointments: rawAppointments, isLoading, mutate } = useDoctorAppointments(user?.id);
  const filtered = (rawAppointments || []).filter((a: any) => a.appointmentDate === selectedDate);

  const confirmedCount = filtered.filter((a: any) => a.status === 'confirmed').length;
  const pendingCount = filtered.filter((a: any) => a.status === 'pending').length;
  const completedCount = filtered.filter((a: any) => a.status === 'completed').length;

  const handleUpdateStatus = async (id: string, status: 'completed' | 'cancelled') => {
    try {
      await appointmentMutations.update(id, { status });
      toast.success(status === 'completed' ? 'Consultation terminée.' : 'Rendez-vous annulé.');
      mutate();
    } catch (e: any) { toast.error(e.message); }
  };

  // ── Schedules ──
  const { schedules, mutate: mutateSchedules } = useSchedules(user?.id);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  const openAdd = () => { setForm({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); };
  const openEdit = (s: Schedule) => {
    setForm({
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
      slotDuration: s.slotDuration,
      maxPatientsPerDay: s.maxPatientsPerDay,
      breakStartTime: s.breakStartTime || '12:00',
      breakEndTime: s.breakEndTime || '13:00',
    });
    setEditingId(s.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!user?.id) return;
    if (form.startTime >= form.endTime) {
      toast.error('L\'heure de fin doit être après l\'heure de début.'); return;
    }
    setSaving(true);
    try {
      await mockSaveSchedule({ ...(editingId ? { id: editingId } : {}), ...form, doctorId: user.id });
      toast.success(editingId ? 'Créneau mis à jour !' : 'Créneau ajouté !');
      setShowForm(false);
      mutateSchedules();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (s: Schedule) => {
    if (!user?.id) return;
    if (!window.confirm(`Supprimer le créneau du ${s.dayOfWeek} ?`)) return;
    try {
      await mockDeleteSchedule(s.id, user.id);
      toast.success('Créneau supprimé.');
      mutateSchedules();
    } catch (e: any) { toast.error(e.message); }
  };

  // Compute weekly view
  const scheduleByDay: Record<string, Schedule[]> = {};
  DAYS.forEach(d => { scheduleByDay[d] = []; });
  (schedules || []).forEach((s: Schedule) => {
    if (scheduleByDay[s.dayOfWeek]) scheduleByDay[s.dayOfWeek].push(s);
  });

  const getStatusColor = (status: string) => {
    if (status === 'confirmed') return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    if (status === 'completed') return 'bg-green-500/20 text-green-300 border-green-500/30';
    if (status === 'cancelled') return 'bg-red-500/20 text-red-300 border-red-500/30';
    return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
  };

  return (
    <ProtectedRoute requiredRoles={['doctor']}>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Mon <span className="text-primary">Agenda</span>
            </h1>
            <p className="text-muted-foreground font-medium mt-1">
              Gérez vos rendez-vous et configurez vos disponibilités.
            </p>
          </div>
          {/* Tabs */}
          <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 gap-1">
            <button
              onClick={() => setActiveTab('agenda')}
              className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'agenda' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              📅 Agenda
            </button>
            <button
              onClick={() => setActiveTab('disponibilites')}
              className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'disponibilites' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              ⚙️ Disponibilités
            </button>
          </div>
        </div>

        {/* ══════════════════════════════ AGENDA TAB ══════════════════════════════ */}
        {activeTab === 'agenda' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              <Card className="glass border-white/20 shadow-xl rounded-3xl overflow-hidden">
                <CardHeader className="pb-4 border-b border-border/40">
                  <CardTitle className="text-base font-bold">Sélectionner une date</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-white/20 bg-white/5 text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <div className="space-y-2 pt-2">
                    {[
                      { label: 'Total', value: filtered.length, cls: 'bg-white/5 text-foreground' },
                      { label: 'Confirmés', value: confirmedCount, cls: 'bg-blue-500/10 text-blue-300' },
                      { label: 'En attente', value: pendingCount, cls: 'bg-yellow-500/10 text-yellow-300' },
                      { label: 'Terminés', value: completedCount, cls: 'bg-green-500/10 text-green-300' },
                    ].map(row => (
                      <div key={row.label} className={`flex justify-between items-center text-sm px-3 py-2 rounded-xl ${row.cls}`}>
                        <span className="font-medium">{row.label}</span>
                        <span className="font-black text-lg">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Timeline */}
            <div className="lg:col-span-3">
              <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden">
                <CardHeader className="bg-white/5 border-b border-border/40 px-8 py-6">
                  <CardTitle className="text-2xl font-bold">Timeline des consultations</CardTitle>
                  <CardDescription>
                    {new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  {isLoading ? (
                    <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />)}</div>
                  ) : filtered.length > 0 ? (
                    <div className="space-y-3">
                      {filtered.map((apt: any) => (
                        <div key={apt.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 transition-all gap-4">
                          <div className="flex items-center gap-5">
                            <div className="w-20 shrink-0 text-center bg-primary/10 border border-primary/20 py-3 rounded-xl">
                              <p className="font-black text-xl text-primary">{apt.appointmentTime}</p>
                              <p className="text-[10px] font-bold text-primary/70 uppercase">{apt.duration || 30} min</p>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-lg text-foreground">{getPatientName(apt.patientId)}</p>
                                {apt.isVirtual && <Badge className="bg-primary/15 text-primary border-0 text-[10px] font-bold">💻 Vidéo</Badge>}
                              </div>
                              <p className="text-sm text-muted-foreground mt-0.5">{apt.reason || 'Consultation'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className={`${getStatusColor(apt.status)} border text-xs font-bold px-3 py-1`}>{apt.status}</Badge>
                            {apt.status === 'confirmed' && (
                              <>
                                <Button size="sm" onClick={() => handleUpdateStatus(apt.id, 'completed')}
                                  className="h-8 px-3 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg">
                                  ✓ Terminer
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                                  className="h-8 px-3 text-xs text-red-400 border-red-500/30 hover:bg-red-500/10 rounded-lg">
                                  Annuler
                                </Button>
                              </>
                            )}
                            {apt.isVirtual && apt.status === 'confirmed' && (
                              <Button size="sm" asChild className="h-8 px-3 text-xs bg-gradient-to-r from-primary to-secondary text-white rounded-lg">
                                <a href={`/telehealth/${apt.id}`}>📹 Vidéo</a>
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 rounded-2xl border border-dashed border-white/10">
                      <div className="text-4xl mb-4">📭</div>
                      <p className="font-bold text-lg text-foreground">Aucun rendez-vous ce jour</p>
                      <p className="text-muted-foreground text-sm mt-1">Votre agenda est libre pour cette date.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* ══════════════════════════════ DISPONIBILITÉS TAB ══════════════════════ */}
        {activeTab === 'disponibilites' && (
          <div className="space-y-6">
            {/* Weekly grid */}
            <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden">
              <CardHeader className="bg-white/5 border-b border-border/40 px-8 py-6 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold">Emploi du temps hebdomadaire</CardTitle>
                  <CardDescription className="mt-1">Vos créneaux de consultation actifs par jour de la semaine.</CardDescription>
                </div>
                <Button onClick={openAdd} className="bg-primary hover:bg-primary/90 text-white font-bold h-11 px-5 rounded-xl shadow-lg shadow-primary/30">
                  + Ajouter un créneau
                </Button>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {DAYS.map(day => {
                    const daySchedules = scheduleByDay[day];
                    const hasSlots = daySchedules.length > 0;
                    return (
                      <div
                        key={day}
                        className={`rounded-2xl border p-4 transition-all ${hasSlots ? 'bg-white/5 border-white/15' : 'bg-white/2 border-white/8 opacity-60'}`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className={`text-xs font-black uppercase tracking-wider px-2 py-1 rounded-lg border ${DAY_COLOR[day]}`}>
                            {DAY_SHORT[day]}
                          </span>
                          {hasSlots
                            ? <span className="text-[10px] text-green-400 font-bold">● Actif</span>
                            : <span className="text-[10px] text-gray-500 font-bold">— Repos</span>
                          }
                        </div>

                        {hasSlots ? (
                          <div className="space-y-2">
                            {daySchedules.map(s => (
                              <div key={s.id} className="bg-white/5 rounded-xl p-3 border border-white/10">
                                <p className="font-bold text-sm text-foreground">
                                  {s.startTime} → {s.endTime}
                                </p>
                                <p className="text-[11px] text-muted-foreground mt-1">
                                  ⏱ {s.slotDuration} min/patient · max {s.maxPatientsPerDay} patients
                                </p>
                                {s.breakStartTime && (
                                  <p className="text-[11px] text-amber-400/80 mt-0.5">☕ Pause : {s.breakStartTime}–{s.breakEndTime}</p>
                                )}
                                <div className="flex gap-1.5 mt-3">
                                  <button onClick={() => openEdit(s)} className="flex-1 text-[11px] font-bold py-1 rounded-lg bg-primary/15 text-primary hover:bg-primary/25 transition-colors">
                                    Modifier
                                  </button>
                                  <button onClick={() => handleDelete(s)} className="flex-1 text-[11px] font-bold py-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                                    Supprimer
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <button onClick={() => { setForm({ ...EMPTY_FORM, dayOfWeek: day }); setEditingId(null); setShowForm(true); }}
                            className="w-full mt-2 py-3 rounded-xl border border-dashed border-white/15 text-[11px] text-muted-foreground hover:text-primary hover:border-primary/40 transition-all">
                            + Ajouter
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="glass border-white/20 shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="bg-white/5 border-b border-border/40 px-8 py-5">
                <CardTitle className="text-lg font-bold">Récapitulatif de la semaine</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Jours actifs', value: Object.values(scheduleByDay).filter(v => v.length > 0).length, unit: 'jours' },
                    { label: 'Patients max/sem.', value: (schedules || []).reduce((acc: number, s: Schedule) => acc + s.maxPatientsPerDay, 0), unit: 'patients' },
                    { label: 'Créneaux totaux', value: (schedules || []).length, unit: 'créneaux' },
                    { label: 'Durée moy. slot', value: (schedules || []).length ? Math.round((schedules || []).reduce((acc: number, s: Schedule) => acc + s.slotDuration, 0) / (schedules || []).length) : 0, unit: 'min' },
                  ].map(stat => (
                    <div key={stat.label} className="bg-white/5 rounded-2xl border border-white/10 p-4 text-center">
                      <p className="text-3xl font-black text-primary">{stat.value}</p>
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-1">{stat.unit}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ══════════════════════════════ MODAL FORM ══════════════════════════════ */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[#0f1629] border border-white/15 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <h2 className="font-extrabold text-xl text-foreground">
                  {editingId ? 'Modifier le créneau' : 'Ajouter un créneau'}
                </h2>
                <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center">
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Day */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Jour de la semaine</label>
                  <div className="grid grid-cols-4 gap-2">
                    {DAYS.map(d => (
                      <button
                        key={d}
                        onClick={() => setForm(f => ({ ...f, dayOfWeek: d }))}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border ${form.dayOfWeek === d ? 'bg-primary text-white border-primary shadow-md' : 'bg-white/5 text-muted-foreground border-white/10 hover:border-primary/40 hover:text-foreground'}`}
                      >
                        {DAY_SHORT[d]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Times */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Heure début</label>
                    <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                      className="w-full h-11 px-3 rounded-xl border border-white/15 bg-white/5 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Heure fin</label>
                    <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                      className="w-full h-11 px-3 rounded-xl border border-white/15 bg-white/5 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                </div>

                {/* Break */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">☕ Pause début</label>
                    <input type="time" value={form.breakStartTime} onChange={e => setForm(f => ({ ...f, breakStartTime: e.target.value }))}
                      className="w-full h-11 px-3 rounded-xl border border-white/15 bg-white/5 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">☕ Pause fin</label>
                    <input type="time" value={form.breakEndTime} onChange={e => setForm(f => ({ ...f, breakEndTime: e.target.value }))}
                      className="w-full h-11 px-3 rounded-xl border border-white/15 bg-white/5 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                </div>

                {/* Slot & Max */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Durée slot (min)</label>
                    <select value={form.slotDuration} onChange={e => setForm(f => ({ ...f, slotDuration: Number(e.target.value) }))}
                      className="w-full h-11 px-3 rounded-xl border border-white/15 bg-white/5 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/50">
                      {[15, 20, 30, 45, 60].map(v => <option key={v} value={v} className="bg-[#0f1629]">{v} min</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Max patients/jour</label>
                    <input type="number" min={1} max={50} value={form.maxPatientsPerDay}
                      onChange={e => setForm(f => ({ ...f, maxPatientsPerDay: Number(e.target.value) }))}
                      className="w-full h-11 px-3 rounded-xl border border-white/15 bg-white/5 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 flex gap-3">
                <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1 h-12 rounded-xl font-bold border-white/20">
                  Annuler
                </Button>
                <Button onClick={handleSave} disabled={saving} className="flex-1 h-12 rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30">
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Enregistrement…
                    </span>
                  ) : editingId ? 'Mettre à jour' : 'Ajouter le créneau'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
