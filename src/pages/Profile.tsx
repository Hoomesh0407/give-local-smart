import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function Profile() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle().then(({ data }) => setProfile(data));
  }, [user]);

  if (!profile) return <div className="container py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: profile.full_name, phone: profile.phone, bio: profile.bio,
      city: profile.city, state: profile.state,
      is_donor: profile.is_donor, is_receiver: profile.is_receiver,
    }).eq('id', user!.id);
    setSaving(false);
    if (error) toast.error(error.message); else toast.success(t('common.save'));
  };

  return (
    <div className="container max-w-2xl py-10">
      <h1 className="mb-6 font-display text-3xl font-bold">{t('nav.profile')}</h1>
      <Card className="space-y-4 p-6">
        <div><Label>{t('auth.fullName')}</Label><Input value={profile.full_name ?? ''} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} /></div>
        <div><Label>{t('auth.phone')}</Label><Input value={profile.phone ?? ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><Label>City</Label><Input value={profile.city ?? ''} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></div>
          <div><Label>State</Label><Input value={profile.state ?? ''} onChange={(e) => setProfile({ ...profile, state: e.target.value })} /></div>
        </div>
        <div><Label>Bio</Label><Textarea rows={3} value={profile.bio ?? ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /></div>
        <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={profile.is_donor} onCheckedChange={(v) => setProfile({ ...profile, is_donor: !!v })} />{t('auth.iAmDonor')}</label>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={profile.is_receiver} onCheckedChange={(v) => setProfile({ ...profile, is_receiver: !!v })} />{t('auth.iAmReceiver')}</label>
        </div>
        <Button onClick={save} disabled={saving} className="w-full">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{t('common.save')}</Button>
      </Card>
    </div>
  );
}
