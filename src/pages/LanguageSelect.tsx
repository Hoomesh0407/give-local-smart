import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heart, Globe, Check } from 'lucide-react';
import { setLanguage } from '@/i18n';
import { useState } from 'react';

export default function LanguageSelect() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [picked, setPicked] = useState<'en' | 'te' | null>(null);

  const choose = (lang: 'en' | 'te') => { setPicked(lang); setLanguage(lang); };
  const cont = () => { if (!picked) setLanguage('en'); localStorage.setItem('cdc.welcomed', '1'); nav('/', { replace: true }); };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 gradient-hero opacity-95" />
      <div className="absolute inset-0 [background-image:radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.15),transparent_50%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.1),transparent_50%)]" />
      <div className="relative grid min-h-screen place-items-center px-4 py-12">
        <div className="w-full max-w-xl animate-scale-in">
          <div className="mb-8 flex flex-col items-center text-center text-primary-foreground">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/20 backdrop-blur-md shadow-elegant">
              <Heart className="h-8 w-8" fill="currentColor" />
            </div>
            <h1 className="font-display text-4xl font-bold sm:text-5xl">Community Donation Connect</h1>
            <p className="mt-2 text-primary-foreground/85">కమ్యూనిటీ డొనేషన్ కనెక్ట్</p>
          </div>

          <Card className="p-8 shadow-elegant">
            <div className="mb-6 flex items-center gap-3">
              <Globe className="h-5 w-5 text-primary" />
              <div>
                <h2 className="text-xl font-bold">{t('lang.title')}</h2>
                <p className="text-sm text-muted-foreground">{t('lang.subtitle')}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { code: 'en' as const, label: 'English', native: 'English', flag: '🇬🇧' },
                { code: 'te' as const, label: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
              ].map((l) => (
                <button key={l.code} onClick={() => choose(l.code)}
                  className={`group relative overflow-hidden rounded-xl border-2 p-5 text-left transition-all ${picked === l.code ? 'border-primary bg-primary/5 shadow-soft' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{l.flag}</span>
                    <div className="flex-1">
                      <div className={`font-display text-xl font-semibold ${l.code === 'te' ? 'font-telugu' : ''}`}>{l.native}</div>
                      <div className="text-xs text-muted-foreground">{l.label}</div>
                    </div>
                    {picked === l.code && <div className="grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></div>}
                  </div>
                </button>
              ))}
            </div>

            <Button className="mt-6 w-full" size="lg" onClick={cont}>{t('lang.continue')}</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
