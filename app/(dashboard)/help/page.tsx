'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function HelpPage() {
  const faqs = [
    {
      question: 'How do I book an appointment?',
      answer: 'Navigate to the Appointments page and fill in the booking form with your preferred doctor, date, and time. Submit the form to confirm your appointment.',
    },
    {
      question: 'Can I reschedule my appointment?',
      answer: 'Yes, you can reschedule scheduled appointments from your appointments list. Click on the appointment and select the reschedule option.',
    },
    {
      question: 'How do I cancel an appointment?',
      answer: 'You can cancel scheduled appointments from your appointments list. Note that cancellations should be made at least 24 hours before the appointment.',
    },
    {
      question: 'What if I forget my password?',
      answer: 'Click the "Forgot Password" link on the login page. Enter your email address and follow the password reset instructions sent to your inbox.',
    },
    {
      question: 'Is my medical information secure?',
      answer: 'Yes, all your medical information is encrypted and stored securely. We comply with all relevant healthcare data protection regulations.',
    },
    {
      question: 'How do I update my profile?',
      answer: 'Go to Profile Settings in your account menu to update your personal information, contact details, and preferences.',
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-5xl mx-auto">
      <div className="space-y-3 text-center mb-12">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">Help & <span className="text-primary">Support</span></h1>
        <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto">Find answers to common questions and learn how to get the most out of our platform.</p>
      </div>

      {/* FAQ Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, index) => (
            <Card key={index} className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 rounded-2xl group">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors flex items-start gap-3">
                  <span className="text-primary mt-0.5">Q.</span>
                  {faq.question}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <span className="text-muted-foreground font-bold mt-0.5">A.</span>
                  <p className="text-muted-foreground font-medium leading-relaxed">{faq.answer}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <Card className="glass border-2 border-primary/20 shadow-2xl rounded-3xl overflow-hidden relative mt-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
        <CardHeader className="text-center pb-8 pt-10 relative z-10">
          <CardTitle className="text-3xl font-extrabold">Still need help?</CardTitle>
          <CardDescription className="text-lg mt-2 font-medium">Our dedicated support team is ready to assist you</CardDescription>
        </CardHeader>
        <CardContent className="space-y-10 pb-10 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/40 dark:bg-black/20 p-6 rounded-2xl border border-white/20 text-center hover:bg-white/60 dark:hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <p className="font-bold text-foreground mb-1">Email Us</p>
              <p className="text-sm font-medium text-primary">support@medicare.com</p>
            </div>
            
            <div className="bg-white/40 dark:bg-black/20 p-6 rounded-2xl border border-white/20 text-center hover:bg-white/60 dark:hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              </div>
              <p className="font-bold text-foreground mb-1">Call Us</p>
              <p className="text-sm font-medium text-green-600">+1 (555) 123-4567</p>
            </div>
            
            <div className="bg-white/40 dark:bg-black/20 p-6 rounded-2xl border border-white/20 text-center hover:bg-white/60 dark:hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 bg-blue-500/10 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              </div>
              <p className="font-bold text-foreground mb-1">Live Chat</p>
              <p className="text-sm font-medium text-blue-600">Available 24/7</p>
            </div>
          </div>
          
          <div className="flex justify-center">
            <Button className="h-14 px-10 rounded-xl text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-1">
              Contact Support Now
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
