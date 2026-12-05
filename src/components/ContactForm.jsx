import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import emailjs from '@emailjs/browser';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const Field = ({ id, label, error, children }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center">
      <Label htmlFor={id} className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground">{label}</Label>
      {error && <span className="text-[10px] text-destructive font-bold uppercase">{error}</span>}
    </div>
    {children}
  </div>
);

const ContactForm = () => {
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const sendTelegramNotification = async (data) => {
    const BOT_TOKEN = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
    const CHAT_ID = import.meta.env.VITE_TELEGRAM_CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) return;

    const message = `
*📩 New Contact Form Submission*
---
*Name*: ${data.firstName} ${data.lastName}
*Email*: ${data.email}
*Message*: 
${data.message}

*Timestamp*: ${new Date().toLocaleString()}
    `.trim();

    try {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: message,
          parse_mode: 'Markdown',
        }),
      });
    } catch (error) {
      console.error('Telegram Notification Error:', error);
    }
  };

  const onSubmit = async (data) => {
    setStatus('loading');

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    try {
      if (serviceId && templateId && publicKey && serviceId !== 'your_service_id') {
        await emailjs.send(
          serviceId,
          templateId,
          {
            from_name: `${data.firstName} ${data.lastName}`,
            from_email: data.email,
            message: data.message,
          },
          publicKey
        );
      } else {
        console.warn('EmailJS keys are not configured. Skipping email send.');
      }

      await sendTelegramNotification(data);

      setStatus('success');
      reset();
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      console.error('Submission Error:', error);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  return (
    <motion.section 
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, type: "spring", stiffness: 80, damping: 20 }}
      className="py-24 md:py-32 px-6 max-w-4xl mx-auto w-full z-10" 
      id="contact"
    >
      <div className="text-center mb-16 md:mb-20">
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter text-white">
          Let's <span className="text-white/30">Talk.</span>
        </h2>
        <p className="text-white/50 max-w-xl mx-auto mt-6 text-lg font-light">
          Interested in collaborating or have a proposition? Feel free to reach out.
        </p>
        <div className="w-16 h-1 bg-red-600 rounded-full mx-auto mt-6 shadow-[0_0_20px_rgba(220,38,38,0.6)]"></div>
      </div>

      <div className="relative">
        <Card className="rounded-[2rem] p-8 md:p-12 backdrop-blur-xl shadow-[0_40px_80px_-30px_rgba(220,38,38,0.35)]">
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field id="firstName" label="First Name" error={errors.firstName && 'Required'}>
              <Input id="firstName" placeholder="John" aria-invalid={!!errors.firstName} {...register('firstName', { required: true })} />
            </Field>
            <Field id="lastName" label="Last Name" error={errors.lastName && 'Required'}>
              <Input id="lastName" placeholder="Doe" aria-invalid={!!errors.lastName} {...register('lastName', { required: true })} />
            </Field>
          </div>

          <Field id="email" label="Email Address" error={errors.email && (errors.email.message || 'Required')}>
            <Input
              id="email" type="email" placeholder="john@example.com" aria-invalid={!!errors.email}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' },
              })}
            />
          </Field>

          <Field id="message" label="Message" error={errors.message && 'Required'}>
            <Textarea id="message" rows={5} className="resize-none" placeholder="Tell me about your project..." aria-invalid={!!errors.message} {...register('message', { required: true })} />
          </Field>

          <Button
            type="submit"
            size="lg"
            disabled={status === 'loading'}
            className="w-full h-12 rounded-xl font-bold tracking-[0.2em] uppercase shadow-xl shadow-red-900/40"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="animate-spin" />
                Sending...
              </>
            ) : (
              'Send Message'
            )}
          </Button>
        </form>
        </Card>

        {/* Status Overlay */}
        <AnimatePresence>
          {status === 'success' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md z-10 text-center p-8 rounded-[2rem] border border-white/10 shadow-xl"
            >
              <CheckCircle className="w-20 h-20 text-emerald-500 mb-6" />
              <h3 className="text-3xl font-black uppercase tracking-tighter text-white">Message Sent!</h3>
              <p className="text-white/50 mt-4 text-lg font-light">I'll get back to you as soon as possible.</p>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md z-10 text-center p-8 rounded-[2rem] border border-white/10 shadow-xl"
            >
              <AlertCircle className="w-20 h-20 text-red-500 mb-6" />
              <h3 className="text-3xl font-black uppercase tracking-tighter text-white">Oops!</h3>
              <p className="text-white/50 mt-4 text-lg font-light">Something went wrong. Please try again or reach out directly.</p>
              <Button variant="link" onClick={() => setStatus('idle')} className="mt-6 font-bold tracking-widest uppercase text-white">
                Try Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};

export default ContactForm;
