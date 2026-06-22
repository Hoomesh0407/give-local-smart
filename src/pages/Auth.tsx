import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Heart, Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function Auth() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(params.get('mode') === 'signup' ? 'signup' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isDonor, setIsDonor] = useState(true);
  const [isReceiver, setIsReceiver] = useState(true);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const nav = useNavigate();

  useEffect(() => { if (user) nav('/dashboard', { replace: true }); }, [user, nav]);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { full_name: fullName, preferred_language: i18n.language },
          },
        });
        if (error) {
          if (error.message.includes('already')) toast.error(t('auth.emailExists'));
          else toast.error(error.message);
          return;
        }
        // Update profile with phone & roles after signup auto-confirmed
        const { data: { user: u } } = await supabase.auth.getUser();
        if (u) {
          await supabase.from('profiles').update({ phone, is_donor: isDonor, is_receiver: isReceiver, email_verified: true }).eq('id', u.id);
        }
        toast.success(t('auth.signupSuccess'));
        nav('/dashboard', { replace: true });
      } else if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { toast.error(t('auth.invalidCreds')); return; }
        toast.success(t('auth.success'));
        nav('/dashboard', { replace: true });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) { toast.error(error.message); return; }
        toast.success(t('auth.resetSent'));
        setMode('signin');
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 gradient-hero opacity-95" />
      <div className="relative grid min-h-screen place-items-center px-4 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-primary-foreground/90 hover:text-primary-foreground"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Link>
          <Card className="p-8 shadow-elegant">
            <div className="mb-6 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl gradient-hero"><Heart className="h-6 w-6 text-primary-foreground" fill="currentColor" /></div>
              <div>
                <h1 className="font-display text-2xl font-bold">{mode === 'signup' ? t('auth.createAccount') : mode === 'forgot' ? t('auth.resetTitle') : t('auth.welcome')}</h1>
                <p className="text-sm text-muted-foreground">{mode === 'signup' ? t('auth.subCreate') : mode === 'signin' ? t('auth.subWelcome') : ''}</p>
              </div>
            </div>

            <form onSubmit={handle} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <Label>{t('auth.fullName')}</Label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
              )}
              <div>
                <Label>{t('auth.email')}</Label>
                <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              {mode !== 'forgot' && (
                <div>
                  <Label>{t('auth.password')}</Label>
                  <Input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                </div>
              )}
              {mode === 'signup' && (
                <>
                  <div>
                    <Label>{t('auth.phone')}</Label>
                    <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                    <label className="flex items-center gap-2 text-sm"><Checkbox checked={isDonor} onCheckedChange={(v) => setIsDonor(!!v)} />{t('auth.iAmDonor')}</label>
                    <label className="flex items-center gap-2 text-sm"><Checkbox checked={isReceiver} onCheckedChange={(v) => setIsReceiver(!!v)} />{t('auth.iAmReceiver')}</label>
                    <p className="text-xs text-muted-foreground">{t('auth.bothRoles')}</p>
                  </div>
                </>
              )}
              {mode === 'signin' && (
                <div className="flex items-center justify-end text-sm">
                  <button type="button" className="text-primary hover:underline" onClick={() => setMode('forgot')}>{t('auth.forgot')}</button>
                </div>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === 'signup' ? t('auth.signup') : mode === 'forgot' ? t('auth.sendReset') : t('auth.signin')}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              {mode === 'forgot' ? (
                <button onClick={() => setMode('signin')} className="text-primary hover:underline">{t('auth.backToSignIn')}</button>
              ) : mode === 'signin' ? (
                <span>{t('auth.noAccount')} <button onClick={() => setMode('signup')} className="font-semibold text-primary hover:underline">{t('auth.signup')}</button></span>
              ) : (
                <span>{t('auth.hasAccount')} <button onClick={() => setMode('signin')} className="font-semibold text-primary hover:underline">{t('auth.signin')}</button></span>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
