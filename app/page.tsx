'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { 
  Video, 
  MapPin, 
  Clock, 
  Sparkles, 
  ShieldCheck, 
  Activity, 
  Check, 
  HelpCircle, 
  ArrowRight, 
  UserPlus, 
  LogIn, 
  Calendar, 
  Award, 
  ThumbsUp,
  ChevronRight,
  Timer,
  Wallet,
  Leaf,
  Stethoscope,
  Heart,
  Users
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, user, isLoading, register } = useAuth();
  
  // Registration Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // Symptom Checker State
  const [selectedSymptom, setSelectedSymptom] = useState<number | null>(0);

  // Calculator State
  const [distance, setDistance] = useState(15); // km
  const [transport, setTransport] = useState<'car' | 'transit'>('car');
  const [waitingTime, setWaitingTime] = useState(45); // minutes

  // Active consultation comparison tab
  const [activeTab, setActiveTab] = useState<'all' | 'tele' | 'physical'>('all');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('Veuillez remplir les champs obligatoires (Nom, Email, Mot de passe)');
      return;
    }

    setRegLoading(true);
    try {
      await register({ name, email, password, phone });
      toast.success('Compte créé avec succès ! Bienvenue sur MediCare.');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'L\'inscription a échoué');
    } finally {
      setRegLoading(false);
    }
  };

  // Symptoms DB
  const symptoms = [
    {
      id: 0,
      name: "Rhume, toux, légère fièvre",
      recommendation: "Téléconsultation",
      reason: "Idéal pour éviter la contagion, diagnostic rapide de 1er recours et envoi sécurisé d'une ordonnance directement sur votre smartphone.",
      icon: "🤒",
      type: "tele"
    },
    {
      id: 1,
      name: "Renouvellement d'ordonnance",
      recommendation: "Téléconsultation",
      reason: "Rapide et efficace. Votre médecin habituel examine votre dossier médical à distance et prolonge votre traitement en moins de 10 minutes.",
      icon: "📝",
      type: "tele"
    },
    {
      id: 2,
      name: "Traumatisme (entorse, fracture)",
      recommendation: "Consultation en Physique",
      reason: "Nécessite obligatoirement un examen palpatoire, des radiographies en cabinet ou clinique et la pose éventuelle d'une attelle/plâtre.",
      icon: "🤕",
      type: "physical"
    },
    {
      id: 3,
      name: "Suivi psychologique ou thérapie",
      recommendation: "Téléconsultation",
      reason: "Bénéficiez du confort et de l'intimité de votre domicile pour vos séances régulières. Confidentialité 100% assurée par appel vidéo crypté.",
      icon: "🧠",
      type: "tele"
    },
    {
      id: 4,
      name: "Douleur abdominale aiguë",
      recommendation: "Consultation en Physique",
      reason: "Un examen clinique minutieux (palpation de l'abdomen) est indispensable pour éliminer des urgences chirurgicales comme l'appendicite.",
      icon: "🤢",
      type: "physical"
    },
    {
      id: 5,
      name: "Bilan pédiatrique du nourrisson",
      recommendation: "Consultation en Physique",
      reason: "Essentiel pour peser, mesurer la croissance du bébé, effectuer l'auscultation cardiaque/pulmonaire physique et administrer les vaccins obligatoires.",
      icon: "👶",
      type: "physical"
    }
  ];

  // Calculations
  const timeSaved = (distance * 2 * (transport === 'car' ? 2 : 4)) + waitingTime + 15; // travel roundtrip + wait room + check-in
  const moneySaved = (distance * 2 * (transport === 'car' ? 0.25 : 0.15)) * 1.2; // fuel/tickets + wear
  const co2Saved = (distance * 2 * (transport === 'car' ? 0.12 : 0.03)).toFixed(2); // kg of CO2

  return (
    <div className="relative min-h-screen bg-background overflow-x-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[10%] left-[-10%] w-[40vw] h-[40vw] bg-primary/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[35vw] h-[35vw] bg-secondary/30 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[20%] w-[30vw] h-[30vw] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="sticky top-4 z-50 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass rounded-2xl border border-white/20 dark:border-white/5 shadow-xl shadow-primary/5 px-6 py-4 flex items-center justify-between transition-all duration-300">
          <Link href="/" className="flex items-center gap-3 font-extrabold text-2xl text-foreground group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/25 transform group-hover:rotate-6 transition-transform duration-300">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="tracking-tight">MediCare<span className="text-primary">.</span></span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-muted-foreground">
            <a href="#merits" className="hover:text-foreground transition-colors">Nos Solutions</a>
            <a href="#selector" className="hover:text-foreground transition-colors">Quelle consultation ?</a>
            <a href="#calculator" className="hover:text-foreground transition-colors">Calculateur</a>
            <a href="#register" className="hover:text-foreground transition-colors">S'inscrire</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {isLoading ? (
              <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            ) : isAuthenticated ? (
              <Button asChild className="bg-primary hover:bg-primary/95 text-white font-bold rounded-xl px-5 shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all duration-300">
                <Link href="/dashboard" className="flex items-center gap-2">
                  Mon Espace <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild className="text-foreground hover:bg-secondary/40 font-bold rounded-xl px-4 transition-colors">
                  <Link href="/login" className="flex items-center gap-2">
                    <LogIn className="w-4 h-4 text-primary" /> Se connecter
                  </Link>
                </Button>
                <Button asChild className="bg-primary hover:bg-primary/95 text-white font-bold rounded-xl px-5 shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all duration-300 hidden sm:inline-flex">
                  <Link href="#register" className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4" /> S'inscrire
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-8 text-left animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> Une santé hybride connectée et de proximité
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-foreground">
              Prenez soin de votre santé, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-primary via-primary to-cyan-500 bg-clip-text text-transparent">
                à votre façon
              </span>.
            </h1>

            <p className="text-muted-foreground text-lg sm:text-xl font-medium leading-relaxed max-w-2xl">
              MediCare réconcilie le meilleur du digital et du physique. Choisissez la <strong className="text-foreground font-semibold">Téléconsultation en ligne</strong> pour la rapidité et la flexibilité, ou la <strong className="text-foreground font-semibold">Consultation en Physique</strong> pour un examen complet de proximité.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/95 text-white font-extrabold text-base h-14 rounded-2xl px-8 shadow-xl shadow-primary/25 hover:-translate-y-1 transition-all duration-300">
                <a href="#register" className="flex items-center gap-3">
                  Rejoindre l'application <ArrowRight className="w-5 h-5" />
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild className="border-border hover:bg-secondary/40 font-extrabold text-base h-14 rounded-2xl px-8 hover:-translate-y-1 transition-all duration-300">
                <a href="#merits" className="flex items-center gap-3">
                  Découvrir nos consultations
                </a>
              </Button>
            </div>

            {/* Quick Stats Banner */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-border/60 max-w-lg">
              <div>
                <p className="text-3xl font-extrabold text-primary">10 min</p>
                <p className="text-xs font-semibold text-muted-foreground mt-1">Délai moyen visio</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-primary">100%</p>
                <p className="text-xs font-semibold text-muted-foreground mt-1">Médecins agréés</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-primary">24h/7</p>
                <p className="text-xs font-semibold text-muted-foreground mt-1">Prise de RDV</p>
              </div>
            </div>
          </div>

          {/* Hero Right Visuals - Split visual of Virtual & Physical */}
          <div className="lg:col-span-5 relative h-[500px] flex items-center justify-center animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
            <div className="relative w-full h-full max-w-md bg-gradient-to-tr from-primary/10 to-secondary/20 border border-white/20 dark:border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden group">
              {/* Decorative design assets inside container */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-all duration-500" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-cyan-400/20 rounded-full blur-3xl group-hover:bg-cyan-400/30 transition-all duration-500" />

              {/* Virtual Panel Card */}
              <div className="glass rounded-2xl border-white/30 p-4 shadow-lg transform -rotate-3 hover:rotate-0 hover:scale-105 transition-all duration-300 relative z-10 w-[85%] self-start border flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white shadow-md shadow-primary/20">
                  <Video className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h4 className="font-extrabold text-foreground text-sm">Téléconsultation</h4>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">En ligne, instantanée & sécurisée</p>
                  <div className="inline-flex items-center gap-1.5 text-[10px] text-green-500 font-bold mt-1 bg-green-500/10 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" /> Sans déplacement
                  </div>
                </div>
              </div>

              {/* Stethoscope Center Circle */}
              <div className="absolute top-[44%] left-[44%] transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-cyan-500 flex items-center justify-center shadow-xl shadow-primary/30 z-20 animate-pulse border-4 border-background">
                <Activity className="w-7 h-7 text-white" />
              </div>

              {/* Physical Panel Card */}
              <div className="glass rounded-2xl border-white/30 p-4 shadow-lg transform rotate-3 hover:rotate-0 hover:scale-105 transition-all duration-300 relative z-10 w-[85%] self-end border flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h4 className="font-extrabold text-foreground text-sm">Consultation Physique</h4>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">En cabinet, auscultation clinique</p>
                  <div className="inline-flex items-center gap-1.5 text-[10px] text-primary font-bold mt-1 bg-primary/10 px-2 py-0.5 rounded-full">
                    <Award className="w-3 h-3" /> Équipement & Palpation
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Merits Comparison Section */}
      <section id="merits" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border/50">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary tracking-wide">
            Le duel des consultations
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            L'excellence médicale sous toutes ses formes
          </h2>
          <p className="text-muted-foreground text-lg font-medium">
            Pourquoi choisir quand vous pouvez avoir le meilleur des deux mondes ? Découvrez comment la téléconsultation et la consultation en cabinet se complètent parfaitement.
          </p>

          {/* Selector Tabs */}
          <div className="inline-flex p-1.5 rounded-2xl bg-secondary/50 border border-border/50 mt-6 gap-1">
            <button 
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${activeTab === 'all' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Vue d'ensemble
            </button>
            <button 
              onClick={() => setActiveTab('tele')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${activeTab === 'tele' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Téléconsultation (En Ligne)
            </button>
            <button 
              onClick={() => setActiveTab('physical')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${activeTab === 'physical' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Consultation Physique
            </button>
          </div>
        </div>

        {/* Side-by-Side Presentation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* Teleconsultation Merits Card */}
          <div className={`glass border-white/20 rounded-3xl p-8 shadow-xl flex flex-col justify-between transition-all duration-500 relative overflow-hidden group ${activeTab === 'physical' ? 'opacity-30 blur-[2px] scale-98 pointer-events-none' : 'scale-100'}`}>
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-cyan-500" />
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                  <Video className="w-7 h-7" />
                </div>
                <span className="text-xs font-extrabold uppercase bg-green-500/10 text-green-600 px-3 py-1 rounded-full border border-green-500/15">
                  100% Flexibilité
                </span>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold text-foreground">La Téléconsultation (Visio)</h3>
                <p className="text-sm font-semibold text-primary">Consultez en ligne de n'importe où en quelques clics</p>
                <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                  Idéal pour la médecine générale de premier recours, la téléconsultation offre un confort et un gain de temps inégalés sans sacrifier la qualité médicale.
                </p>
              </div>

              {/* Benefits list */}
              <ul className="space-y-3.5 pt-4">
                {[
                  { title: "Zéro déplacement & attente", desc: "Pas de transports, pas de salle d'attente bondée de microbes." },
                  { title: "Flexibilité horaire maximale", desc: "Des rendez-vous disponibles tôt le matin, tard le soir et le week-end." },
                  { title: "Sécurité & Zéro contamination", desc: "Idéal en cas de suspicion de virus contagieux (grippe, covid...)." },
                  { title: "Ordonnance numérique instantanée", desc: "Envoyée directement sur l'application et acceptée en pharmacie." },
                  { title: "Idéal pour les suivis réguliers", desc: "Parfait pour le suivi psychologique, nutritionnel ou les renouvellements." }
                ].map((item, idx) => (
                  <li key={idx} className="flex gap-3 text-left">
                    <div className="mt-1 w-5 h-5 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    </div>
                    <div>
                      <h5 className="text-sm font-extrabold text-foreground">{item.title}</h5>
                      <p className="text-xs font-semibold text-muted-foreground mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="pt-8 mt-8 border-t border-border/50">
              <Button asChild className="w-full bg-primary hover:bg-primary/95 text-white font-bold rounded-xl py-5 shadow-lg shadow-primary/20 transition-all duration-300">
                <a href="#register">Choisir la Téléconsultation</a>
              </Button>
            </div>
          </div>

          {/* Physical Consultation Merits Card */}
          <div className={`glass border-white/20 rounded-3xl p-8 shadow-xl flex flex-col justify-between transition-all duration-500 relative overflow-hidden group ${activeTab === 'tele' ? 'opacity-30 blur-[2px] scale-98 pointer-events-none' : 'scale-100'}`}>
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-cyan-500 to-cyan-600" />
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-600 shadow-inner">
                  <MapPin className="w-7 h-7" />
                </div>
                <span className="text-xs font-extrabold uppercase bg-cyan-500/10 text-cyan-600 px-3 py-1 rounded-full border border-cyan-500/15">
                  100% Diagnostic
                </span>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold text-foreground">La Consultation en Physique</h3>
                <p className="text-sm font-semibold text-cyan-600">Rencontrez votre praticien en cabinet ou clinique</p>
                <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                  Parce que certains diagnostics exigent une proximité directe, la consultation classique reste le fondement indispensable de l'auscultation clinique approfondie.
                </p>
              </div>

              {/* Benefits list */}
              <ul className="space-y-3.5 pt-4">
                {[
                  { title: "Examen clinique complet (palpatoire)", desc: "Auscultation pulmonaire, cardiaque, palpation abdominale et tests réflexes." },
                  { title: "Accès immédiat aux plateaux techniques", desc: "Réalisation d'ECG, de prélèvements, de sutures ou d'actes de petite chirurgie." },
                  { title: "Contact humain privilégié", desc: "Une proximité rassurante propice à l'écoute physique et au lien de confiance." },
                  { title: "Essentiel pour les cas complexes/urgents", desc: "Douleurs intenses, traumatismes physiques, premiers bilans complets." },
                  { title: "Prise en charge de la petite enfance", desc: "Vaccinations indispensables et suivi méticuleux de la croissance des bébés." }
                ].map((item, idx) => (
                  <li key={idx} className="flex gap-3 text-left">
                    <div className="mt-1 w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-cyan-500" />
                    </div>
                    <div>
                      <h5 className="text-sm font-extrabold text-foreground">{item.title}</h5>
                      <p className="text-xs font-semibold text-muted-foreground mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="pt-8 mt-8 border-t border-border/50">
              <Button asChild variant="outline" className="w-full border-border hover:bg-secondary/40 text-foreground font-bold rounded-xl py-5 transition-all duration-300">
                <a href="#register">Choisir le Physique</a>
              </Button>
            </div>
          </div>

        </div>
      </section>

      {/* Interactive Symptom Guide Component */}
      <section id="selector" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-secondary/30 rounded-3xl border border-border/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Selector Description */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary tracking-wide">
              Guide médical intéractif
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground leading-tight">
              Téléconsultation ou Cabinet ? <br />
              Trouvez le bon format en 1 clic.
            </h2>
            <p className="text-muted-foreground font-medium leading-relaxed">
              Sélectionnez un symptôme ou un cas d'usage typique de notre base de données. Notre algorithme vous aiguille instantanément vers le mode de consultation le plus sécurisé et adapté.
            </p>
            
            <div className="bg-background/80 backdrop-blur-md rounded-2xl p-5 border border-border/60 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl shrink-0 mt-0.5">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h5 className="font-extrabold text-sm text-foreground">Besoin d'aide ?</h5>
                <p className="text-xs text-muted-foreground font-medium mt-1">Les conseils ci-contre sont indicatifs. En cas d'urgence absolue, composez directement le 15 (SAMU).</p>
              </div>
            </div>
          </div>

          {/* Interactive symptoms selector */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {symptoms.map((symptom, idx) => (
                <button
                  key={symptom.id}
                  onClick={() => setSelectedSymptom(idx)}
                  className={`p-4 rounded-2xl text-left border transition-all duration-300 flex items-center gap-3.5 ${
                    selectedSymptom === idx
                      ? 'bg-primary border-primary text-white shadow-xl shadow-primary/20 scale-[1.02]'
                      : 'bg-background hover:bg-secondary/40 border-border text-foreground hover:scale-[1.01]'
                  }`}
                >
                  <span className="text-2xl shrink-0">{symptom.icon}</span>
                  <div>
                    <h5 className="font-bold text-sm leading-snug">{symptom.name}</h5>
                    <p className={`text-[10px] font-bold mt-1 ${selectedSymptom === idx ? 'text-white/80' : 'text-primary'}`}>
                      {symptom.recommendation}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Displaying Recommendation */}
            {selectedSymptom !== null && (
              <div className="glass rounded-3xl p-6 border-white/30 dark:border-white/5 shadow-xl animate-in fade-in slide-in-from-top-3 duration-500 text-left relative overflow-hidden">
                {/* Visual Accent */}
                <div className={`absolute top-0 left-0 w-2 h-full ${symptoms[selectedSymptom].type === 'tele' ? 'bg-primary' : 'bg-cyan-500'}`} />
                
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center pl-2">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-white ${
                    symptoms[selectedSymptom].type === 'tele' ? 'bg-primary' : 'bg-cyan-500'
                  }`}>
                    {symptoms[selectedSymptom].type === 'tele' ? <Video className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Notre recommandation</span>
                    <h4 className="font-extrabold text-lg text-foreground mt-0.5">
                      Optez pour une <span className={symptoms[selectedSymptom].type === 'tele' ? 'text-primary' : 'text-cyan-600'}>{symptoms[selectedSymptom].recommendation}</span>
                    </h4>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm font-semibold pl-2 mt-4 leading-relaxed bg-secondary/20 p-4 rounded-xl border border-secondary/30">
                  {symptoms[selectedSymptom].reason}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Teleconsultation Savings Calculator Section */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border/50">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary tracking-wide">
            Calculateur d'impact intelligent
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Mesurez vos économies grâce à la téléconsultation
          </h2>
          <p className="text-muted-foreground text-lg font-medium">
            Entrez vos habitudes de déplacement de santé et observez instantanément le temps, l'argent et l'empreinte carbone que vous préservez en choisissant la visio sécurisée.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Sliders */}
          <div className="lg:col-span-5 glass rounded-3xl p-8 border-white/20 shadow-xl space-y-6 text-left">
            <h4 className="text-lg font-extrabold text-foreground border-b border-border/60 pb-3 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" /> Mes paramètres cliniques
            </h4>
            
            {/* Slider 1: Distance */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-bold">
                <label className="text-foreground/80">Distance cabinet (Aller simple)</label>
                <span className="text-primary font-mono text-base">{distance} km</span>
              </div>
              <input
                type="range"
                min="2"
                max="100"
                value={distance}
                onChange={(e) => setDistance(parseInt(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                <span>Très proche (2 km)</span>
                <span>Éloigné (100 km)</span>
              </div>
            </div>

            {/* Selector: Transport */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground/80 block">Mode de transport habituel</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTransport('car')}
                  className={`py-2 px-4 rounded-xl text-xs font-bold border transition-all duration-300 ${
                    transport === 'car' 
                      ? 'bg-primary/10 border-primary text-primary shadow-sm' 
                      : 'bg-background hover:bg-secondary/40 border-border text-foreground'
                  }`}
                >
                  🚗 Voiture personnelle
                </button>
                <button
                  onClick={() => setTransport('transit')}
                  className={`py-2 px-4 rounded-xl text-xs font-bold border transition-all duration-300 ${
                    transport === 'transit' 
                      ? 'bg-primary/10 border-primary text-primary shadow-sm' 
                      : 'bg-background hover:bg-secondary/40 border-border text-foreground'
                  }`}
                >
                  🚌 Transports publics
                </button>
              </div>
            </div>

            {/* Slider 2: Waiting room time */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-bold">
                <label className="text-foreground/80">Temps d'attente moyen en salle</label>
                <span className="text-primary font-mono text-base">{waitingTime} min</span>
              </div>
              <input
                type="range"
                min="10"
                max="180"
                step="5"
                value={waitingTime}
                onChange={(e) => setWaitingTime(parseInt(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                <span>Rapide (10 min)</span>
                <span>Long (3h)</span>
              </div>
            </div>
          </div>

          {/* Results dashboard */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Time saved */}
            <div className="bg-gradient-to-tr from-primary to-primary/80 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between h-56 text-left relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
              <div className="absolute top-[-10%] right-[-10%] w-24 h-24 bg-white/10 rounded-full blur-xl" />
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1">
                <span className="text-xs uppercase font-extrabold tracking-wider text-white/70">Temps Préservé</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">{timeSaved} min</h3>
                <p className="text-[10px] font-semibold text-white/80 mt-1 leading-snug">Équivaut à l'aller-retour, l'attente et l'admission évités.</p>
              </div>
            </div>

            {/* Card 2: Money saved */}
            <div className="bg-gradient-to-tr from-green-500 to-green-600 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between h-56 text-left relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
              <div className="absolute top-[-10%] right-[-10%] w-24 h-24 bg-white/10 rounded-full blur-xl" />
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1">
                <span className="text-xs uppercase font-extrabold tracking-wider text-white/70">Budget Épargné</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">{moneySaved.toFixed(2)} €</h3>
                <p className="text-[10px] font-semibold text-white/80 mt-1 leading-snug">Économie sur le carburant, péages, parking ou tickets.</p>
              </div>
            </div>

            {/* Card 3: CO2 saved */}
            <div className="bg-gradient-to-tr from-cyan-500 to-cyan-600 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between h-56 text-left relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
              <div className="absolute top-[-10%] right-[-10%] w-24 h-24 bg-white/10 rounded-full blur-xl" />
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1">
                <span className="text-xs uppercase font-extrabold tracking-wider text-white/70">CO₂ Évité</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">{co2Saved} kg</h3>
                <p className="text-[10px] font-semibold text-white/80 mt-1 leading-snug">Réduction directe de votre empreinte carbone individuelle.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Interactive Unified Register Section */}
      <section id="register" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border/50">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Register Left Marketing */}
          <div className="lg:col-span-6 space-y-8 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary tracking-wide">
              Inscription patient gratuite
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              Prenez votre premier rendez-vous en moins de 3 minutes
            </h2>
            
            <p className="text-muted-foreground text-lg font-medium leading-relaxed">
              En créant votre compte Patient sur MediCare, vous accédez instantanément à l'ensemble de notre réseau médical. Réservez vos rendez-vous physiques ou visios d'une seule interface fluide.
            </p>

            {/* Checklist of value points */}
            <div className="space-y-4 pt-2">
              {[
                { title: "Dossier Médical Sécurisé", desc: "Vos ordonnances, comptes-rendus et historiques cryptés." },
                { title: "Praticiens agréés et notés", desc: "Consultez des médecins d'expérience aux avis vérifiés." },
                { title: "Notifications SMS / Email", desc: "Rappels automatiques de rendez-vous pour ne rien oublier." },
                { title: "Intégration d'ordonnances en pharmacie", desc: "Transmission directe et sans papiers pour récupérer vos soins." }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-sm text-foreground">{item.title}</h5>
                    <p className="text-xs font-semibold text-muted-foreground mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Register Right Form */}
          <div className="lg:col-span-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
            <Card className="glass border-white/20 dark:border-white/5 shadow-2xl rounded-3xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
              
              <div className="p-8">
                <div className="text-center mb-6">
                  <h4 className="text-2xl font-extrabold text-foreground">Rejoindre MediCare</h4>
                  <p className="text-sm text-muted-foreground font-semibold mt-1">Créez votre compte patient gratuitement</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  {/* Name field */}
                  <div className="space-y-1 text-left">
                    <label htmlFor="reg-name" className="text-xs font-bold text-foreground/85 ml-1">
                      Nom complet *
                    </label>
                    <Input
                      id="reg-name"
                      type="text"
                      placeholder="Jean Dupont"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={regLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-11 px-4 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>

                  {/* Email field */}
                  <div className="space-y-1 text-left">
                    <label htmlFor="reg-email" className="text-xs font-bold text-foreground/85 ml-1">
                      Adresse email *
                    </label>
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="jean.dupont@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={regLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-11 px-4 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Password field */}
                    <div className="space-y-1 text-left">
                      <label htmlFor="reg-password" className="text-xs font-bold text-foreground/85 ml-1">
                        Mot de passe *
                      </label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="••••••••"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={regLoading}
                        className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-11 px-4 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                      />
                    </div>

                    {/* Phone field */}
                    <div className="space-y-1 text-left">
                      <label htmlFor="reg-phone" className="text-xs font-bold text-foreground/85 ml-1">
                        Téléphone
                      </label>
                      <Input
                        id="reg-phone"
                        type="tel"
                        placeholder="06 12 34 56 78"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={regLoading}
                        className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-11 px-4 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-white font-extrabold text-base h-12 rounded-xl shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-1 mt-4"
                    disabled={regLoading}
                  >
                    {regLoading ? (
                      <span className="flex items-center gap-2 justify-center">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Création du compte...
                      </span>
                    ) : (
                      'Créer mon compte patient'
                    )}
                  </Button>

                  <p className="text-center text-sm font-medium mt-4">
                    Déjà inscrit ?{' '}
                    <Link href="/login" className="text-primary font-bold hover:text-primary/80 transition-colors">
                      Se connecter
                    </Link>
                  </p>
                </form>
              </div>
            </Card>
          </div>

        </div>
      </section>

      {/* Testimonials / Social Proof Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-border/50">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary tracking-wide">
            Retours d'expérience
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Recommandé par les patients et les médecins
          </h2>
          <p className="text-muted-foreground text-lg font-medium">
            Découvrez comment notre approche hybride physique & digitale transforme le quotidien médical de notre communauté.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {[
            {
              quote: "La téléconsultation m'a sauvé la mise pour mon renouvellement d'ordonnance alors que j'étais en voyage professionnel. J'ai eu mon médecin en 5 minutes et mon ordonnance en pharmacie instantanément.",
              name: "Amélie Bernard",
              role: "Patient MediCare",
              avatar: "👩‍💼",
              rating: 5
            },
            {
              quote: "Pour mes douleurs thoraciques, l'orientation automatique m'a conseillé un rendez-vous physique. Dr. Laurent a pu me faire un ECG complet en cabinet. Ce système hybride rassure et protège les patients.",
              name: "Thomas Rousseau",
              role: "Patient MediCare",
              avatar: "👨‍💻",
              rating: 5
            },
            {
              quote: "Cette application me permet de libérer des créneaux pour les urgences physiques nécessitant palpation, tout en assurant les consultations de suivi simples confortablement par appel vidéo.",
              name: "Dr. Sophie Richard",
              role: "Médecin Généraliste",
              avatar: "👩‍⚕️",
              rating: 5
            }
          ].map((testi, idx) => (
            <div key={idx} className="glass rounded-3xl p-6 border-white/20 dark:border-white/5 shadow-xl flex flex-col justify-between relative group hover:scale-[1.02] transition-transform duration-300">
              <div className="space-y-4">
                <div className="flex gap-1">
                  {[...Array(testi.rating)].map((_, i) => (
                    <ThumbsUp key={i} className="w-4 h-4 text-primary fill-primary/10" />
                  ))}
                </div>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed italic">
                  "{testi.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-6 mt-6 border-t border-border/50">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg">
                  {testi.avatar}
                </div>
                <div>
                  <h5 className="font-extrabold text-sm text-foreground">{testi.name}</h5>
                  <p className="text-xs text-muted-foreground font-semibold">{testi.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary/40 border-t border-border/50 py-12 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <Link href="/" className="flex items-center gap-3 font-extrabold text-xl text-foreground">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <span>MediCare.</span>
              </Link>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                MediCare est un service de gestion d'agenda médical et de téléconsultation agréé, respectueux des règles européennes RGPD et de l'hébergement des données de santé (HDS).
              </p>
            </div>

            <div>
              <h5 className="font-extrabold text-sm text-foreground mb-4">Téléconsultation</h5>
              <ul className="space-y-2 text-xs font-semibold text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Comment ça marche ?</a></li>
                <li><a href="#" className="hover:text-foreground">Matériel requis</a></li>
                <li><a href="#" className="hover:text-foreground">Remboursement Sécurité Sociale</a></li>
                <li><a href="#" className="hover:text-foreground">Ordonnances électroniques</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-extrabold text-sm text-foreground mb-4">Auscultation en Physique</h5>
              <ul className="space-y-2 text-xs font-semibold text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Nos cabinets médicaux</a></li>
                <li><a href="#" className="hover:text-foreground">Équipements cliniques</a></li>
                <li><a href="#" className="hover:text-foreground">Urgences médicales</a></li>
                <li><a href="#" className="hover:text-foreground">Spécialités disponibles</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-extrabold text-sm text-foreground mb-4">Support & Légal</h5>
              <ul className="space-y-2 text-xs font-semibold text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">IT Helpdesk</a></li>
                <li><a href="#" className="hover:text-foreground">Mentions Légales</a></li>
                <li><a href="#" className="hover:text-foreground">Données Personnelles HDS</a></li>
                <li><a href="#" className="hover:text-foreground">CGU / CGV</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-border/40 text-center flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-muted-foreground">
            <p>© {new Date().getFullYear()} MediCare Inc. Tous droits réservés.</p>
            <p>Développé avec passion pour l'excellence médicale hybride.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
