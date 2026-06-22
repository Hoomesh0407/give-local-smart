import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowRight, Heart, Users, Sparkles, MapPin, Shield, Award, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useState } from 'react';
import { toast } from 'sonner';

export default function Home() {
  const { t } = useTranslation();
  const faqs = t('home.faqs', { returnObjects: true }) as { q: string; a: string }[];
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const sendContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from('contact_messages').insert(contact);
    setSending(false);
    if (error) toast.error(error.message);
    else { toast.success(t('home.contactSent')); setContact({ name: '', email: '', message: '' }); }
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-95" />
        <div className="absolute inset-0 [background-image:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_45%),radial-gradient(circle_at_80%_60%,rgba(255,180,80,0.2),transparent_45%)]" />
        <div className="container relative grid items-center gap-10 py-20 text-primary-foreground md:grid-cols-2 md:py-28">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> {t('home.heroEyebrow')}
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{t('home.heroTitle')}</h1>
            <p className="mt-5 max-w-xl text-lg text-primary-foreground/85">{t('home.heroSub')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary" className="gap-2 shadow-warm">
                <Link to="/donate/new"><Heart className="h-5 w-5" fill="currentColor" />{t('home.ctaDonate')}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2 border-white/40 bg-white/10 text-primary-foreground hover:bg-white/20 hover:text-primary-foreground">
                <Link to="/request/new">{t('home.ctaRequest')}</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="gap-2 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground">
                <Link to="/feed">{t('home.ctaExplore')} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { k: '12,400+', l: t('home.statsDonations'), icon: Heart },
                { k: '8,720+', l: t('home.statsLives'), icon: Users },
                { k: '38', l: t('home.statsCities'), icon: MapPin },
                { k: '4.9★', l: t('home.statsRating'), icon: Award },
              ].map((s, i) => (
                <Card key={i} className="border-white/20 bg-white/10 p-5 text-primary-foreground backdrop-blur shadow-elegant animate-float" style={{ animationDelay: `${i * 0.2}s` }}>
                  <s.icon className="mb-2 h-5 w-5 opacity-80" />
                  <div className="font-display text-3xl font-bold">{s.k}</div>
                  <div className="text-xs opacity-80">{s.l}</div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section className="container py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{t('home.howTitle')}</h2>
          <p className="mt-3 text-muted-foreground">{t('home.howSub')}</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { icon: Heart, title: t('home.step1Title'), body: t('home.step1Body') },
            { icon: Sparkles, title: t('home.step2Title'), body: t('home.step2Body') },
            { icon: Users, title: t('home.step3Title'), body: t('home.step3Body') },
          ].map((s, i) => (
            <Card key={i} className="gradient-card group relative overflow-hidden p-7 transition-all hover:-translate-y-1 hover:shadow-elegant">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl gradient-warm text-accent-foreground shadow-warm">
                <s.icon className="h-6 w-6" />
              </div>
              <div className="absolute right-5 top-5 font-display text-4xl font-bold text-primary/10">0{i + 1}</div>
              <h3 className="text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* VERIFIED */}
      <section className="bg-muted/30 py-20">
        <div className="container grid items-center gap-10 md:grid-cols-2">
          <div>
            <Shield className="mb-4 h-10 w-10 text-primary" />
            <h2 className="font-display text-3xl font-bold sm:text-4xl">{t('home.verifiedTitle')}</h2>
            <p className="mt-3 text-muted-foreground">{t('home.verifiedSub')}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['newcomer', 'helper', 'champion', 'hero'].map((b, i) => (
              <Card key={b} className="p-5 text-center transition-transform hover:scale-105">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full gradient-hero shadow-soft"><Award className="h-7 w-7 text-primary-foreground" /></div>
                <div className="mt-3 font-semibold">{t(`trust.${b}`)}</div>
                <div className="text-xs text-muted-foreground">{i === 0 ? '0-39' : i === 1 ? '40-59' : i === 2 ? '60-74' : '75-89'} pts</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container py-20">
        <h2 className="mb-8 text-center font-display text-3xl font-bold sm:text-4xl">{t('home.faqTitle')}</h2>
        <Accordion type="single" collapsible className="mx-auto max-w-2xl">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`i${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CONTACT */}
      <section id="contact" className="bg-muted/30 py-20">
        <div className="container grid gap-10 md:grid-cols-2">
          <div>
            <MessageCircle className="mb-4 h-10 w-10 text-primary" />
            <h2 className="font-display text-3xl font-bold sm:text-4xl">{t('home.contactTitle')}</h2>
            <p className="mt-3 max-w-md text-muted-foreground">{t('home.contactSub')}</p>
          </div>
          <Card className="p-6 shadow-soft">
            <form onSubmit={sendContact} className="space-y-4">
              <div><Label>{t('home.contactName')}</Label><Input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} required /></div>
              <div><Label>{t('home.contactEmail')}</Label><Input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} required /></div>
              <div><Label>{t('home.contactMessage')}</Label><Textarea rows={4} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} required /></div>
              <Button type="submit" className="w-full" disabled={sending}>{t('home.contactSend')}</Button>
            </form>
          </Card>
        </div>
      </section>
    </div>
  );
}
