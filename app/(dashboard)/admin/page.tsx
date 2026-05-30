'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { ProtectedRoute } from '@/components/protected-route';
import { Button } from '@/components/ui/button';
import { appointmentMutations } from '@/lib/use-mock-api';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
// QR scanning uses the BarcodeDetector Web API where available

type ScanMethod = 'manual' | 'camera' | 'upload';

export default function AdminPage() {
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedAppointment, setVerifiedAppointment] = useState<any>(null);
  
  const [scanMethod, setScanMethod] = useState<ScanMethod>('manual');
  const [cameraActive, setCameraActive] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const verifyCode = async (code: string) => {
    if (!code.trim()) return;
    try {
      setIsVerifying(true);
      setVerifiedAppointment(null);
      stopCamera();
      const appointment = await appointmentMutations.verifyCode(code.trim().toUpperCase());
      setVerifiedAppointment(appointment);
      toast.success('Appointment verified successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Invalid appointment code');
      if (scanMethod === 'camera') {
        startCamera();
      }
    } finally {
      setIsVerifying(false);
      setVerificationCode('');
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode.trim()) {
      toast.error('Please enter an appointment code');
      return;
    }
    await verifyCode(verificationCode);
  };

  const scanFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !cameraActive || isVerifying) return;
    
    const video = videoRef.current;
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      // Use the native BarcodeDetector Web API (Chrome 83+, Edge 83+, Android)
      if ('BarcodeDetector' in window) {
        try {
          // @ts-ignore – BarcodeDetector is not yet in all TS libs
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const barcodes = await detector.detect(video);
          if (barcodes.length > 0 && barcodes[0].rawValue) {
            verifyCode(barcodes[0].rawValue);
            return;
          }
        } catch (_) {
          // detector failed – keep scanning
        }
      }
    }
    
    if (cameraActive && !isVerifying) {
      animationFrameRef.current = requestAnimationFrame(scanFrame);
    }
  }, [cameraActive, isVerifying]);

  const startCamera = async () => {
    setVerifiedAppointment(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        await videoRef.current.play();
        streamRef.current = stream;
        setCameraActive(true);
        animationFrameRef.current = requestAnimationFrame(scanFrame);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      toast.error('Could not access camera. Please check permissions.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    
    // Use native BarcodeDetector Web API (Chrome 83+)
    if (!('BarcodeDetector' in window)) {
      toast.error('QR image scanning requires Chrome or Edge 83+. Please enter the code manually.');
      setScanMethod('manual');
      return;
    }

    setIsVerifying(true);
    setVerifiedAppointment(null);

    try {
      const bitmap = await createImageBitmap(file);
      // @ts-ignore
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const barcodes = await detector.detect(bitmap);

      if (barcodes.length > 0 && barcodes[0].rawValue) {
        await verifyCode(barcodes[0].rawValue);
      } else {
        toast.error('No QR code detected in this image. Try a clearer photo.');
        setIsVerifying(false);
      }
    } catch (err) {
      toast.error('Failed to read image. Please try again.');
      setIsVerifying(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30';
      case 'completed':
        return 'bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30';
      case 'cancelled':
        return 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30';
    }
  };

  return (
    <ProtectedRoute requiredRoles={['admin']}>
      <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Administration <span className="text-primary">Panel</span></h1>
          <p className="text-lg text-muted-foreground font-medium">Manage hospital operations, staff, and verify patient appointments.</p>
        </div>

        {/* Verification Section */}
        <Card className="glass border-white/20 shadow-2xl overflow-hidden rounded-3xl relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary via-secondary to-primary" />
          <CardHeader className="bg-white/40 dark:bg-black/20 border-b border-border/40 pb-6 pt-8 px-8 ml-1.5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-primary/60 text-white flex items-center justify-center shadow-lg shadow-primary/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
              </div>
              <div>
                <CardTitle className="text-2xl font-bold">Verify Appointment</CardTitle>
                <CardDescription className="text-base mt-1">Authenticate patient arrivals using their code or QR Code</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8 ml-1.5">
            
            <div className="flex flex-col md:flex-row gap-6">
              {/* Scan Method Selector */}
              <div className="w-full md:w-64 flex flex-col gap-3 shrink-0">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Verification Method</p>
                
                <Button 
                  variant={scanMethod === 'manual' ? 'default' : 'outline'} 
                  className={`justify-start h-14 px-4 font-bold rounded-xl transition-all ${scanMethod === 'manual' ? 'shadow-md shadow-primary/20 scale-[1.02]' : 'hover:border-primary/50'}`}
                  onClick={() => { setScanMethod('manual'); stopCamera(); }}
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  Enter Code Manually
                </Button>
                
                <Button 
                  variant={scanMethod === 'camera' ? 'default' : 'outline'} 
                  className={`justify-start h-14 px-4 font-bold rounded-xl transition-all ${scanMethod === 'camera' ? 'shadow-md shadow-primary/20 scale-[1.02]' : 'hover:border-primary/50'}`}
                  onClick={() => { setScanMethod('camera'); startCamera(); }}
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Scan with Camera
                </Button>
                
                <Button 
                  variant={scanMethod === 'upload' ? 'default' : 'outline'} 
                  className={`justify-start h-14 px-4 font-bold rounded-xl transition-all ${scanMethod === 'upload' ? 'shadow-md shadow-primary/20 scale-[1.02]' : 'hover:border-primary/50'}`}
                  onClick={() => { setScanMethod('upload'); stopCamera(); }}
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  Upload QR Image
                </Button>
              </div>

              {/* Interaction Area */}
              <div className="flex-1 min-w-0 bg-white/30 dark:bg-black/10 rounded-2xl border border-white/20 p-6 flex flex-col justify-center min-h-[250px]">
                
                {scanMethod === 'manual' && (
                  <form onSubmit={handleVerify} className="flex flex-col gap-4 max-w-xl mx-auto w-full animate-in fade-in zoom-in-95 duration-300">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-foreground/80 uppercase tracking-wider text-center block">
                        Secure Appointment Code
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. APT-1234"
                          className="w-full h-16 pl-12 rounded-xl border border-white/40 dark:border-white/10 bg-white/70 dark:bg-black/30 px-4 text-2xl font-mono text-center text-foreground ring-offset-background uppercase tracking-[0.2em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all duration-300 shadow-inner"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                        />
                      </div>
                    </div>
                    <Button type="submit" disabled={isVerifying || !verificationCode} className="h-14 w-full bg-primary hover:bg-primary/90 text-white font-bold text-lg rounded-xl shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-1 mt-2">
                      {isVerifying ? (
                        <span className="flex items-center gap-2">
                          <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                          Verifying...
                        </span>
                      ) : 'Verify Code'}
                    </Button>
                  </form>
                )}

                {scanMethod === 'camera' && (
                  <div className="flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-300">
                    <div className="relative w-full max-w-sm aspect-square bg-black/5 rounded-2xl overflow-hidden border-2 border-dashed border-primary/40 flex items-center justify-center">
                      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted></video>
                      <canvas ref={canvasRef} className="hidden"></canvas>
                      
                      {!cameraActive && !isVerifying && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground p-6 text-center z-10 bg-white/80 dark:bg-black/80 backdrop-blur-sm">
                          <svg className="w-12 h-12 mb-3 text-primary/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                          <p className="font-bold text-foreground">Camera is off</p>
                          <Button onClick={startCamera} className="mt-4" variant="outline">Start Camera</Button>
                        </div>
                      )}
                      
                      {cameraActive && (
                        <div className="absolute inset-0 border-[6px] border-primary/30 rounded-2xl pointer-events-none z-10 flex items-center justify-center">
                          <div className="w-48 h-48 border-2 border-primary/50 relative">
                            <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-primary" />
                            <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-primary" />
                            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-primary" />
                            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-primary" />
                            <div className="w-full h-0.5 bg-primary/40 absolute top-1/2 left-0 -translate-y-1/2 animate-scan" />
                          </div>
                        </div>
                      )}
                      
                      {isVerifying && (
                        <div className="absolute inset-0 bg-white/90 dark:bg-black/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                           <span className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
                           <p className="font-bold text-primary animate-pulse">Verifying QR Code...</p>
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium text-muted-foreground mt-4 text-center">Point your camera at the patient's QR code</p>
                  </div>
                )}

                {scanMethod === 'upload' && (
                  <div className="flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-300 w-full h-full min-h-[200px]">
                    <div className="w-full max-w-md">
                      <label htmlFor="qr-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-primary/40 rounded-2xl cursor-pointer bg-white/40 dark:bg-black/20 hover:bg-white/60 dark:hover:bg-black/40 transition-colors group">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          </div>
                          <p className="mb-2 text-lg font-bold text-foreground">Click to upload QR Image</p>
                          <p className="text-sm text-muted-foreground font-medium">SVG, PNG, JPG or GIF</p>
                        </div>
                        <input id="qr-upload" type="file" accept="image/*" className="hidden" onChange={handleFileUpload} disabled={isVerifying} />
                      </label>
                      
                      {isVerifying && (
                        <div className="mt-4 flex items-center justify-center text-primary font-bold">
                          <span className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin mr-3" />
                          Processing Image...
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
              </div>
            </div>

            {verifiedAppointment && (
              <div className="mt-10 p-8 bg-green-500/5 dark:bg-green-500/10 border border-green-500/20 rounded-3xl animate-in zoom-in-95 duration-500 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-500/30">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-foreground">Valid Appointment Found</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">Matched Code:</span>
                        <span className="text-lg font-mono font-black text-primary">{verifiedAppointment.code}</span>
                      </div>
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(verifiedAppointment.status)} px-4 py-2 text-sm uppercase tracking-widest font-bold shadow-sm`}>
                    {verifiedAppointment.status}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                  <div className="bg-white/50 dark:bg-black/40 p-4 rounded-2xl border border-white/20 shadow-sm">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Doctor</p>
                    <p className="font-bold text-lg text-foreground">{verifiedAppointment.doctorName}</p>
                  </div>
                  <div className="bg-white/50 dark:bg-black/40 p-4 rounded-2xl border border-white/20 shadow-sm">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Date & Time</p>
                    <p className="font-bold text-lg text-foreground">
                      {verifiedAppointment.appointmentDate} <span className="text-primary mx-1">/</span> {verifiedAppointment.appointmentTime}
                    </p>
                  </div>
                  <div className="bg-white/50 dark:bg-black/40 p-4 rounded-2xl border border-white/20 shadow-sm">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Reason</p>
                    <p className="font-bold text-lg text-foreground truncate" title={verifiedAppointment.reason}>{verifiedAppointment.reason}</p>
                  </div>
                  <div className="bg-white/50 dark:bg-black/40 p-4 rounded-2xl border border-white/20 shadow-sm">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Location</p>
                    <p className="font-bold text-lg text-foreground">{verifiedAppointment.location || 'Not specified'}</p>
                  </div>
                </div>
                
                <div className="mt-8 flex flex-wrap gap-4 relative z-10 pt-6 border-t border-green-500/20">
                  <Button className="h-14 px-10 rounded-xl font-bold text-lg bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/30 transition-all hover:-translate-y-1" onClick={() => {
                    toast.success("Patient Checked In Successfully!");
                    setVerifiedAppointment(null);
                    setVerificationCode('');
                  }}>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Check-In Patient
                  </Button>
                  <Button variant="outline" className="h-14 px-8 rounded-xl font-bold text-lg border-2" onClick={() => setVerifiedAppointment(null)}>
                    Clear Scan
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
          <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-foreground">1,234</div>
              <p className="text-sm font-semibold text-primary mt-2">Registered accounts</p>
            </CardContent>
          </Card>

          <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-foreground">5,678</div>
              <p className="text-sm font-semibold text-primary mt-2">All appointments</p>
            </CardContent>
          </Card>

          <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Active Doctors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-foreground">245</div>
              <p className="text-sm font-semibold text-primary mt-2">Available for shifts</p>
            </CardContent>
          </Card>

          <Card className="glass border-white/20 shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-[40px] -mr-16 -mt-16" />
            <CardHeader className="pb-2 relative z-10">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">System Uptime</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-black text-green-500">99.9%</div>
              <p className="text-sm font-semibold text-green-600/70 mt-2">Operational last 30 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Admin Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
          <Card className="glass border-white/20 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer rounded-3xl group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 group-hover:to-primary/10 transition-colors duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-white/50 dark:bg-black/20 border border-white/30 dark:border-white/10 flex items-center justify-center text-primary mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">Doctor Management</CardTitle>
              <CardDescription className="font-medium mt-1">Manage staff and schedules</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Add, edit, and manage doctor profiles, specializations, and availability schedules in real-time.
              </p>
            </CardContent>
          </Card>

          <Card className="glass border-white/20 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer rounded-3xl group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 group-hover:to-primary/10 transition-colors duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-white/50 dark:bg-black/20 border border-white/30 dark:border-white/10 flex items-center justify-center text-primary mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
              <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">System Analytics</CardTitle>
              <CardDescription className="font-medium mt-1">View insights and reports</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Access detailed analytics on user activity, appointment trends, and system performance metrics.
              </p>
            </CardContent>
          </Card>

          <Card className="glass border-white/20 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer rounded-3xl group overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 group-hover:to-primary/10 transition-colors duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-white/50 dark:bg-black/20 border border-white/30 dark:border-white/10 flex items-center justify-center text-primary mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">System Settings</CardTitle>
              <CardDescription className="font-medium mt-1">Configure global parameters</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Manage system configurations, hospital working hours, automated notifications, and security logs.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
