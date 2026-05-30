'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAppointments, useDoctorAppointments } from '@/lib/use-mock-api';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';

interface Message {
  sender: 'doctor' | 'patient';
  text: string;
  time: string;
}

// Animated canvas that simulates a remote video feed
function SimulatedVideoFeed({ name, role }: { name: string; role: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let t = 0;
    const draw = () => {
      t += 0.008;
      const w = canvas.width;
      const h = canvas.height;

      // Dark gradient background
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0f1629');
      bg.addColorStop(1, '#1a2040');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Animated concentric rings (heartbeat-like pulse)
      for (let i = 3; i >= 0; i--) {
        const radius = 80 + i * 28 + Math.sin(t * 2 + i) * 8;
        const alpha = (0.08 - i * 0.015) + Math.sin(t + i) * 0.02;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 - 20, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(99,102,241,${Math.max(0, alpha)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Avatar circle
      const grad = ctx.createRadialGradient(w / 2, h / 2 - 20, 10, w / 2, h / 2 - 20, 68);
      grad.addColorStop(0, '#6366f1');
      grad.addColorStop(1, '#4338ca');
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 20, 62, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Initials
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.floor(w * 0.1)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name.charAt(0).toUpperCase(), w / 2, h / 2 - 20);

      // Name label
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `600 ${Math.floor(w * 0.055)}px Inter, sans-serif`;
      ctx.fillText(name, w / 2, h / 2 + 68);

      // Role label
      ctx.fillStyle = 'rgba(99,102,241,0.9)';
      ctx.font = `bold ${Math.floor(w * 0.038)}px Inter, sans-serif`;
      ctx.fillText(role.toUpperCase(), w / 2, h / 2 + 92);

      // Subtle noise scanlines
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.02})`;
        ctx.fillRect(0, y, w, 1);
      }

      // "LIVE" badge
      const liveAlpha = 0.7 + Math.sin(t * 3) * 0.3;
      ctx.fillStyle = `rgba(239,68,68,${liveAlpha})`;
      ctx.beginPath();
      ctx.roundRect(12, 12, 48, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.floor(w * 0.038)}px Inter, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText('LIVE', 18, 25);

      frameRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameRef.current);
  }, [name, role]);

  return (
    <canvas
      ref={canvasRef}
      width={640}
      height={480}
      className="w-full h-full object-cover"
    />
  );
}

export default function TelehealthPage() {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useAuth();

  const { appointments: patientAppointments } = useAppointments(
    user?.role === 'patient' ? user?.id : undefined
  );
  const { appointments: doctorAppointments } = useDoctorAppointments(
    user?.role === 'doctor' ? user?.id : undefined
  );

  const [appointment, setAppointment] = useState<any>(null);
  const [micActive, setMicActive] = useState(true);
  const [videoActive, setVideoActive] = useState(true);
  const [chatOpen, setChatOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [otherPartyJoined, setOtherPartyJoined] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  // Two refs: one for the video element itself, one to hold the stream
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const getPatientName = (patientId?: string) => {
    if (!patientId) return 'Patient';
    if (patientId === 'p1') return 'Jean Dupont';
    try {
      const stored = localStorage.getItem('mockUsers');
      if (stored) {
        const users = JSON.parse(stored);
        const u = Object.values(users).find((us: any) => us.id === patientId);
        if (u) return (u as any).name;
      }
    } catch (_) {}
    return 'Patient';
  };

  // Find appointment
  useEffect(() => {
    const list = user?.role === 'doctor' ? doctorAppointments : patientAppointments;
    if (list && id) {
      const apt = list.find((a: any) => a.id === id);
      if (apt) setAppointment(apt);
    }
  }, [patientAppointments, doctorAppointments, id, user?.role]);

  // Duration timer
  useEffect(() => {
    const t = setInterval(() => setCallDuration((p) => p + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Start camera — called once video element is mounted
  const startCamera = useCallback(async () => {
    if (!videoActive) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true,
      });
      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.onloadedmetadata = () => {
          localVideoRef.current?.play().catch(() => {});
          setCameraReady(true);
        };
      }
    } catch (_) {
      setCameraError(true);
    }
  }, [videoActive]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  };

  // Trigger camera once doctor has joined (video element is now rendered)
  useEffect(() => {
    if (otherPartyJoined && videoActive) startCamera();
    if (!videoActive) stopCamera();
    return () => { if (!otherPartyJoined) stopCamera(); };
  }, [otherPartyJoined, videoActive, startCamera]);

  // Simulate other party joining
  useEffect(() => {
    if (!appointment) return;
    const t = setTimeout(() => {
      setOtherPartyJoined(true);
      const name =
        user?.role === 'doctor'
          ? getPatientName(appointment.patientId)
          : appointment.doctorName || 'le médecin';
      toast.success(`${name} a rejoint la consultation.`);
      setTimeout(() => {
        const text =
          user?.role === 'doctor'
            ? `Bonjour Docteur, je suis ${getPatientName(appointment.patientId)}. Merci de me recevoir.`
            : `Bonjour ${user?.name}, je suis ${appointment.doctorName || 'votre médecin'}. Comment allez-vous ?`;
        setMessages([{
          sender: user?.role === 'doctor' ? 'patient' : 'doctor',
          text,
          time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        }]);
      }, 1500);
    }, 3000);
    return () => clearTimeout(t);
  }, [appointment]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const myRole = user?.role === 'doctor' ? 'doctor' : 'patient';
    setMessages((prev) => [...prev, {
      sender: myRole,
      text: inputText,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    }]);
    const saved = inputText;
    setInputText('');
    setTimeout(() => {
      const lower = saved.toLowerCase();
      let reply = 'Je comprends. Laissez-moi analyser cela.';
      if (lower.includes('fièvre') || lower.includes('tête')) reply = "C'est noté. Hydratez-vous bien et prenez du paracétamol si nécessaire.";
      else if (lower.includes('coeur') || lower.includes('palpitation')) reply = 'Restez calme. Avez-vous ces sensations au repos ou à l\'effort ?';
      else if (lower.includes('merci') || lower.includes('revoir')) reply = 'Je vous en prie. Prenez soin de vous !';
      else if (lower.includes('ordonnance')) reply = 'Je vous transmets l\'ordonnance directement sur l\'application.';
      setMessages((prev) => [...prev, {
        sender: user?.role === 'doctor' ? 'patient' : 'doctor',
        text: reply,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      }]);
    }, 2000);
  };

  const endCall = () => {
    stopCamera();
    toast.success('Téléconsultation terminée.');
    router.push('/appointments');
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const remoteName =
    user?.role === 'doctor'
      ? getPatientName(appointment?.patientId)
      : appointment?.doctorName || 'Médecin';
  const remoteRole = user?.role === 'doctor' ? 'Patient' : (appointment?.specialization || 'Praticien');

  return (
    <div className="fixed inset-0 bg-[#080b18] text-white z-50 flex flex-col font-sans">
      {/* ── Header ── */}
      <div className="h-14 px-5 border-b border-white/10 flex items-center justify-between bg-black/50 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="font-extrabold tracking-tight">Téléconsultation</span>
          <span className="hidden sm:block text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-gray-400 font-bold uppercase tracking-wider">
            Sécurisée
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm bg-white/5 border border-white/10 px-3 py-1 rounded-lg">
            {fmt(callDuration)}
          </span>
          <Button
            onClick={endCall}
            className="bg-red-500 hover:bg-red-600 h-9 px-4 rounded-xl font-bold text-sm shadow-lg shadow-red-500/30 active:scale-95 transition-transform"
          >
            Quitter
          </Button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video area */}
        <div className="flex-1 relative flex items-center justify-center bg-[#080b18] overflow-hidden">

          {otherPartyJoined ? (
            <>
              {/* Remote feed — full screen animated canvas */}
              <div className="absolute inset-0">
                <SimulatedVideoFeed name={remoteName} role={remoteRole} />
              </div>

              {/* Local camera — bottom-right pip */}
              <div className="absolute bottom-20 right-4 sm:bottom-24 sm:right-6 w-32 h-44 sm:w-52 sm:h-72 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl z-20 bg-[#111827]">
                {videoActive ? (
                  <>
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    {!cameraReady && !cameraError && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#111827]">
                        <svg className="w-6 h-6 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        <span className="text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-wider">Caméra...</span>
                      </div>
                    )}
                    {cameraError && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1a1a2e] p-2">
                        <span className="text-2xl">📷</span>
                        <span className="text-[9px] text-red-400 font-bold text-center mt-1 leading-tight">Caméra non disponible</span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#1a1a2e]">
                    <span className="text-2xl">📵</span>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-1">Caméra Off</span>
                  </div>
                )}
                <div className="absolute bottom-1.5 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest backdrop-blur-sm">
                  Vous
                </div>
              </div>

              {/* Controls bar */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/70 backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/10 shadow-2xl z-30">
                <button
                  onClick={() => setMicActive((p) => !p)}
                  title={micActive ? 'Couper micro' : 'Activer micro'}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${micActive ? 'bg-white/10 hover:bg-white/20' : 'bg-red-500/30 text-red-400'}`}
                >
                  {micActive
                    ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
                    : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/></svg>
                  }
                </button>
                <button
                  onClick={() => setVideoActive((p) => !p)}
                  title={videoActive ? 'Désactiver caméra' : 'Activer caméra'}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${videoActive ? 'bg-white/10 hover:bg-white/20' : 'bg-red-500/30 text-red-400'}`}
                >
                  {videoActive
                    ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                    : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                  }
                </button>
                <button
                  onClick={() => setChatOpen((p) => !p)}
                  title="Messagerie"
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${chatOpen ? 'bg-primary/30 text-primary' : 'bg-white/10 hover:bg-white/20'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                </button>
              </div>
            </>
          ) : (
            /* Waiting room */
            <div className="flex flex-col items-center justify-center text-center p-10 max-w-sm">
              <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-6">
                <svg className="w-9 h-9 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Connexion sécurisée…</h3>
              <p className="text-sm text-gray-400">
                En attente de {remoteName}.<br />Veuillez patienter dans la salle d'attente virtuelle.
              </p>
              <div className="mt-6 flex gap-1">
                {[0,1,2].map(i => (
                  <span key={i} className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Chat panel ── */}
        {chatOpen && (
          <div className="w-80 shrink-0 border-l border-white/10 bg-[#0e1120] flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-bold tracking-tight">Messagerie</span>
              <span className="text-[10px] bg-green-500/20 text-green-400 font-bold px-2 py-0.5 rounded-full uppercase">Crypté</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <p className="text-center text-xs text-gray-500 mt-8">La messagerie est chiffrée de bout en bout.</p>
              )}
              {messages.map((msg, i) => {
                const isMe = msg.sender === (user?.role === 'doctor' ? 'doctor' : 'patient');
                return (
                  <div key={i} className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'items-start'}`}>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${isMe ? 'bg-primary rounded-br-none text-white' : 'bg-white/8 border border-white/10 text-gray-200 rounded-bl-none'}`}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-600 mt-1 px-1">{msg.time}</span>
                  </div>
                );
              })}
            </div>
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-black/20 flex gap-2">
              <input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={otherPartyJoined ? 'Écrire un message…' : 'En attente…'}
                disabled={!otherPartyJoined}
                className="flex-1 h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-40"
              />
              <Button type="submit" disabled={!otherPartyJoined || !inputText.trim()} className="h-11 w-11 p-0 flex items-center justify-center bg-primary rounded-xl shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
