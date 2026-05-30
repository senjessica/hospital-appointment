'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { useDoctors, useSchedules, useDoctorAppointments, appointmentMutations } from '@/lib/use-mock-api';
import { toast } from 'sonner';
import { QRCodeDisplay } from '@/components/qr-code-display';

export default function BookAppointmentPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { doctors, isLoading: loadingDoctors } = useDoctors();
  
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [isVirtual, setIsVirtual] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<{ code: string; isVirtual?: boolean } | null>(null);

  // Pre-select specialty if query param exists
  useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const spec = params.get('specialty');
      if (spec) {
        setSelectedSpecialty(spec);
      }
    }
  });

  const { schedules } = useSchedules(selectedDoctorId);
  const { appointments: doctorAppointments } = useDoctorAppointments(selectedDoctorId);

  // Derive unique specialties
  const specialties = useMemo(() => {
    if (!doctors) return [];
    const specs = doctors.map((d: any) => d.specialization).filter(Boolean);
    return Array.from(new Set(specs));
  }, [doctors]);

  // Filter doctors by specialty
  const filteredDoctors = useMemo(() => {
    if (!doctors || !selectedSpecialty) return [];
    return doctors.filter((d: any) => d.specialization === selectedSpecialty);
  }, [doctors, selectedSpecialty]);

  // Selected doctor details
  const selectedDoctorObj = useMemo(() => {
    if (!doctors || !selectedDoctorId) return null;
    return doctors.find((d: any) => d.id === selectedDoctorId);
  }, [doctors, selectedDoctorId]);

  // Check if a time slot is already booked on the selected date
  const isTimeSlotBooked = (time: string) => {
    if (!doctorAppointments || !selectedDate) return false;
    
    return doctorAppointments.some((apt: any) => {
      if (apt.appointmentDate !== selectedDate) return false;
      
      const aptStart = apt.appointmentTime;
      if (!aptStart) return false;
      const [startHour, startMinute] = aptStart.split(':').map(Number);
      const startTotalMinutes = startHour * 60 + startMinute;
      
      const duration = apt.duration || 30;
      const endTotalMinutes = startTotalMinutes + duration;
      
      const [checkHour, checkMinute] = time.split(':').map(Number);
      const checkTotalMinutes = checkHour * 60 + checkMinute;
      
      return checkTotalMinutes >= startTotalMinutes && checkTotalMinutes < endTotalMinutes;
    });
  };

  // Generate available time slots for the selected date matching doctor's weekday schedule
  const timeSlots = useMemo(() => {
    if (!selectedDate || !schedules || schedules.length === 0) return [];
    
    // Get French day of the week from the date
    const daysOfWeekFrench = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const dateObj = new Date(selectedDate);
    const dayName = daysOfWeekFrench[dateObj.getDay()];
    
    // Find the schedule matching the day of the week
    const schedule: any = schedules.find((s: any) => s.dayOfWeek.toLowerCase() === dayName.toLowerCase()); 
    if (!schedule) return [];

    const slots = [];
    let currentHour = parseInt(schedule.startTime.split(':')[0]);
    const endHour = parseInt(schedule.endTime.split(':')[0]);
    
    // Skip optional lunch breaks dynamically
    const breakStartHour = schedule.breakStartTime ? parseInt(schedule.breakStartTime.split(':')[0]) : 12;
    const breakEndHour = schedule.breakEndTime ? parseInt(schedule.breakEndTime.split(':')[0]) : 13;
    
    while (currentHour < endHour) {
      if (currentHour < breakStartHour || currentHour >= breakEndHour) {
        const slot1 = `${currentHour.toString().padStart(2, '0')}:00`;
        const slot2 = `${currentHour.toString().padStart(2, '0')}:30`;
        
        slots.push({
          time: slot1,
          booked: isTimeSlotBooked(slot1)
        });
        slots.push({
          time: slot2,
          booked: isTimeSlotBooked(slot2)
        });
      }
      currentHour++;
    }
    return slots;
  }, [selectedDate, schedules, doctorAppointments]);

  const toggleTimeSlot = (time: string) => {
    setSelectedTimeSlots(prev => {
      if (prev.includes(time)) {
        return prev.filter(t => t !== time).sort();
      } else {
        return [...prev, time].sort();
      }
    });
  };

  const handleBook = async () => {
    if (!user) {
      toast.error('You must be logged in to book an appointment');
      return;
    }

    if (!selectedDoctorId || !selectedDate || selectedTimeSlots.length === 0 || !reason) {
      toast.error('Please fill in all fields and select at least one time slot');
      return;
    }

    const sortedSlots = [...selectedTimeSlots].sort();
    const startTime = sortedSlots[0];
    const durationMinutes = sortedSlots.length * 30;

    try {
      setIsSubmitting(true);
      const appointment = await appointmentMutations.create({
        patientId: user.id,
        doctorId: selectedDoctorId,
        appointmentDate: selectedDate,
        appointmentTime: startTime,
        duration: durationMinutes,
        reason: reason,
        isVirtual: isVirtual,
        notes: `Durée : ${durationMinutes} minutes. ${isVirtual ? 'Téléconsultation Vidéo.' : 'Consultation en Cabinet.'}`
      });
      
      setBookingSuccess({ code: appointment.code || 'UNKNOWN', isVirtual: !!appointment.isVirtual });
      toast.success('Appointment booked successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to book appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  if (bookingSuccess) {
    return (
      <div className="max-w-2xl mx-auto mt-10 animate-in zoom-in-95 duration-500">
        <Card className="glass border-2 border-green-500/50 shadow-2xl shadow-green-500/20 text-center p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 via-green-500 to-green-600" />
          <CardHeader>
            <div className="w-20 h-20 bg-gradient-to-tr from-green-400 to-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <CardTitle className="text-4xl font-extrabold text-foreground mb-3">Booking Confirmed!</CardTitle>
            <CardDescription className="text-lg font-medium">Your appointment has been successfully scheduled.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-white/40 dark:bg-black/20 p-8 rounded-2xl border border-white/20 shadow-inner flex flex-col items-center">
              <p className="text-sm text-primary font-bold uppercase tracking-widest mb-3">Your Appointment Code</p>
              <div className="inline-block bg-background/80 dark:bg-black/40 px-8 py-4 rounded-xl border border-primary/20 shadow-sm mb-6">
                <p className="text-5xl font-mono font-black tracking-widest text-primary drop-shadow-sm">{bookingSuccess.code}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                <QRCodeDisplay value={bookingSuccess.code} size={150} />
              </div>
              {bookingSuccess.isVirtual ? (
                <div className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary font-semibold text-sm max-w-md mx-auto">
                  🩺 <strong>Téléconsultation active :</strong> C'est un rendez-vous à distance. Vous n'avez pas besoin de vous déplacer ! Rejoignez la consultation directement depuis votre Tableau de Bord ou l'onglet Mes Rendez-vous.
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-6 font-medium max-w-md mx-auto">
                  Veuillez présenter ce code ou QR code à l'accueil du cabinet dès votre arrivée.
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-center gap-4 pt-4">
            <Button variant="outline" className="h-12 px-6 rounded-xl font-bold border-2" onClick={() => router.push('/dashboard')}>Go to Dashboard</Button>
            <Button className="h-12 px-6 rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30" onClick={() => router.push('/appointments')}>View My Appointments</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center mb-10 animate-in fade-in slide-in-from-top-8 duration-700">
        <h1 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight mb-3">Book an <span className="text-primary">Appointment</span></h1>
        <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto">Schedule a new visit with our top healthcare professionals in just a few clicks.</p>
      </div>

      <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden relative animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary via-secondary to-primary" />
        <CardContent className="space-y-8 p-8 md:p-10">
          
          {/* Specialty Selection */}
          <div className="space-y-3 group">
            <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider ml-1 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">1</span>
              Select Specialty
            </label>
            <select
              className="w-full h-14 rounded-xl border border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 px-4 text-base font-medium text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50"
              value={selectedSpecialty}
              onChange={(e) => {
                setSelectedSpecialty(e.target.value);
                setSelectedDoctorId('');
                setSelectedDate('');
                setSelectedTimeSlots([]);
              }}
              disabled={loadingDoctors}
            >
              <option value="" className="text-muted-foreground">-- Choose a medical specialty --</option>
              {specialties.map((spec: string) => (
                <option key={spec} value={spec} className="font-medium text-foreground bg-background">{spec}</option>
              ))}
            </select>
          </div>

          {/* Doctor Selection */}
          {selectedSpecialty && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider ml-1 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">2</span>
                Select Doctor
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {filteredDoctors.map((doc: any) => (
                  <div 
                    key={doc.id}
                    onClick={() => {
                      setSelectedDoctorId(doc.id);
                      setSelectedDate('');
                      setSelectedTimeSlots([]);
                    }}
                    className={`relative p-5 rounded-2xl cursor-pointer transition-all duration-300 border-2 overflow-hidden ${
                      selectedDoctorId === doc.id 
                        ? 'border-primary bg-primary/5 shadow-md shadow-primary/10 scale-[1.02]' 
                        : 'border-white/20 dark:border-white/5 bg-white/30 dark:bg-black/10 hover:border-primary/40 hover:bg-white/50'
                    }`}
                  >
                    {selectedDoctorId === doc.id && (
                      <div className="absolute top-3 right-3 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      </div>
                    )}
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/30 flex items-center justify-center text-primary font-bold text-xl shadow-inner">
                        {doc.name.charAt(0)}
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-lg text-foreground">{doc.name}</div>
                        <div className="text-sm font-medium text-muted-foreground">{doc.specialization}</div>
                        <div className="text-xs font-bold text-yellow-500 mt-1 flex items-center gap-1">
                          {doc.rating} <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        </div>
                        {doc.availableDays && (
                          <div className="text-[10px] font-bold text-primary mt-2 bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full inline-block">
                            📅 Dispo : {doc.availableDays.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Date Selection */}
          {selectedDoctorId && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider ml-1 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">3</span>
                Select Date
              </label>
              <input
                type="date"
                className="w-full h-14 rounded-xl border border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 px-4 text-base font-medium text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all duration-300"
                value={selectedDate}
                min={today}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTimeSlots([]);
                }}
              />
            </div>
          )}

          {/* Time Selection */}
          {selectedDate && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider ml-1 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">4</span>
                  Available Time Slots
                </div>
                {selectedTimeSlots.length > 0 && (
                  <span className="text-primary bg-primary/10 px-3 py-1 rounded-full text-xs font-extrabold animate-in zoom-in-50">
                    Duration: {selectedTimeSlots.length * 30} mins
                  </span>
                )}
              </label>
              <div className="bg-white/30 dark:bg-black/10 p-4 rounded-2xl border border-white/20">
                <p className="text-xs font-semibold text-muted-foreground mb-4">You can select multiple consecutive slots for a longer appointment.</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {timeSlots.map(({ time, booked }) => {
                    const isSelected = selectedTimeSlots.includes(time);
                    return (
                      <Button
                        key={time}
                        variant={isSelected ? "default" : "outline"}
                        className={`h-12 font-bold rounded-xl transition-all duration-300 ${
                          booked 
                            ? 'opacity-40 cursor-not-allowed bg-secondary/50 border-dashed hover:bg-secondary/50 hover:text-foreground' 
                            : isSelected 
                              ? 'shadow-md shadow-primary/30 scale-105' 
                              : 'hover:border-primary/50 hover:bg-primary/5'
                        }`}
                        disabled={booked}
                        onClick={() => toggleTimeSlot(time)}
                      >
                        {time}
                        {booked && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500/50" title="Booked" />}
                      </Button>
                    )
                  })}
                  {timeSlots.length === 0 && (
                    <div className="col-span-full text-center py-6 text-red-500 font-bold bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-sm">
                      ⚠️ Le médecin n'a pas de consultations programmées ce jour-là. <br className="hidden sm:inline" />
                      Ses jours de consultation sont : <span className="underline">{selectedDoctorObj?.availableDays?.join(', ')}</span>. Veuillez sélectionner une autre date.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Consultation Type */}
          {selectedTimeSlots.length > 0 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider ml-1 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">5</span>
                Type de Consultation
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => setIsVirtual(false)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all duration-300 border-2 flex items-center gap-4 ${
                    !isVirtual
                      ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                      : 'border-white/20 dark:border-white/5 bg-white/30 dark:bg-black/10 hover:border-primary/40'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg">
                    🏥
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-foreground">En Clinique</div>
                    <div className="text-xs text-muted-foreground font-medium">Consultation physique classique</div>
                  </div>
                </div>

                <div
                  onClick={() => setIsVirtual(true)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all duration-300 border-2 flex items-center gap-4 ${
                    isVirtual
                      ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                      : 'border-white/20 dark:border-white/5 bg-white/30 dark:bg-black/10 hover:border-primary/40'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg">
                    💻
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-foreground">Téléconsultation</div>
                    <div className="text-xs text-muted-foreground font-medium">Vidéo sécurisée en ligne</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reason */}
          {selectedTimeSlots.length > 0 && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider ml-1 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">6</span>
                Reason for Visit
              </label>
              <input
                type="text"
                placeholder="Briefly describe your symptoms or reason for visit..."
                className="w-full h-14 rounded-xl border border-white/30 dark:border-white/10 bg-white/50 dark:bg-black/20 px-4 text-base font-medium text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all duration-300"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          )}

        </CardContent>
        <div className="p-8 bg-white/40 dark:bg-black/20 border-t border-white/20 backdrop-blur-sm flex justify-end">
          <Button 
            onClick={handleBook} 
            disabled={selectedTimeSlots.length === 0 || !reason || isSubmitting}
            className="w-full sm:w-auto h-14 px-10 text-lg font-bold rounded-xl shadow-xl shadow-primary/30 transition-all hover:-translate-y-1 disabled:hover:translate-y-0"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Confirming...
              </span>
            ) : 'Confirm Appointment'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
