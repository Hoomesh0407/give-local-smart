import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function ResetPassword() {
  const { t } = useTranslation();
  const [pw, setPw] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success(t('auth.success')); nav('/dashboard', { replace: true }); }
  };

  return (
    <div className="grid min-h-screen place-items-center gradient-hero p-4">
      <Card className="w-full max-w-md p-8 shadow-elegant">
        <h1 className="mb-2 font-display text-2xl font-bold">{t('auth.resetTitle')}</h1>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div><Label>{t('auth.password')}</Label><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} /></div>
          <Button type="submit" className="w-full" disabled={loading}>{t('common.save')}</Button>
        </form>
      </Card>
    </div>
  );
}
