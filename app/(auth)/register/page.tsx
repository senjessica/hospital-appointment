'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter();
  const { register, isAuthenticated } = useAuth();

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

    if (!name || !email || !password) {
      toast.error('Veuillez remplir les champs obligatoires (Nom, Email, Mot de passe)');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        name,
        email,
        password,
        phone,
        dateOfBirth,
        address,
      });
      toast.success('Inscription réussie ! Bienvenue sur MediCare.');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'L\'inscription a échoué');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-y-auto py-12 px-4">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-background z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] mix-blend-multiply opacity-70 animate-pulse duration-10000" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/60 rounded-full blur-[120px] mix-blend-multiply opacity-70 animate-pulse duration-7000 delay-1000" />
      </div>

      <div className="relative w-full max-w-xl z-10 my-auto">
        <div className="text-center mb-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <Link href="/" className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-primary/60 shadow-xl shadow-primary/20 mb-4 transform rotate-3 hover:rotate-0 transition-transform duration-300">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </Link>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Créer un compte<span className="text-primary">.</span></h1>
          <p className="text-muted-foreground mt-2 font-medium">Rejoignez MediCare pour gérer vos consultations</p>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
          <Card className="glass border-white/20 shadow-2xl rounded-3xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            <CardHeader className="space-y-2 pt-6 pb-2 text-center">
              <CardTitle className="text-xl font-bold">Inscription Patient</CardTitle>
              <CardDescription className="text-sm">Bénéficiez des téléconsultations et rendez-vous physiques</CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Nom complet */}
                  <div className="space-y-1">
                    <label htmlFor="name" className="text-xs font-bold text-foreground/80 ml-1">
                      Nom Complet *
                    </label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Jean Dupont"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-10 px-3 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label htmlFor="email" className="text-xs font-bold text-foreground/80 ml-1">
                      Adresse Email *
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="jean.dupont@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-10 px-3 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Mot de passe */}
                  <div className="space-y-1">
                    <label htmlFor="password" className="text-xs font-bold text-foreground/80 ml-1">
                      Mot de passe *
                    </label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-10 px-3 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>

                  {/* Téléphone */}
                  <div className="space-y-1">
                    <label htmlFor="phone" className="text-xs font-bold text-foreground/80 ml-1">
                      Téléphone
                    </label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="06 12 34 56 78"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-10 px-3 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Date de naissance */}
                  <div className="md:col-span-1 space-y-1">
                    <label htmlFor="dob" className="text-xs font-bold text-foreground/80 ml-1">
                      Date de Naissance
                    </label>
                    <Input
                      id="dob"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-10 px-2 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300 text-sm"
                    />
                  </div>

                  {/* Adresse */}
                  <div className="md:col-span-2 space-y-1">
                    <label htmlFor="address" className="text-xs font-bold text-foreground/80 ml-1">
                      Adresse Résidentielle
                    </label>
                    <Input
                      id="address"
                      type="text"
                      placeholder="123 Rue de la Paix, Paris"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/50 dark:bg-black/20 border-white/30 dark:border-white/10 h-10 px-3 rounded-xl focus:ring-2 focus:ring-primary/50 transition-all duration-300"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold text-base h-11 rounded-xl shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 mt-2"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2 justify-center">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Création du compte...
                    </span>
                  ) : (
                    'S\'inscrire'
                  )}
                </Button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/60" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                    <span className="bg-background/80 px-3 text-muted-foreground backdrop-blur-sm rounded-full">Ou</span>
                  </div>
                </div>

                <p className="text-center text-sm font-medium">
                  Déjà membre ?{' '}
                  <Link href="/login" className="text-primary font-bold hover:text-primary/80 transition-colors">
                    Se connecter
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6 font-medium">
          En vous inscrivant, vous acceptez nos{' '}
          <Link href="#" className="underline hover:text-foreground transition-colors">
            Conditions Générales d'Utilisation
          </Link>{' '}
          et notre{' '}
          <Link href="#" className="underline hover:text-foreground transition-colors">
            Politique de Confidentialité
          </Link>
        </p>
      </div>
    </div>
  );
}
