import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LocationField } from '@/components/LocationField';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { autoMatchForRequest } from '@/lib/autoMatch';

const CATEGORIES = ['food','clothes','books','electronics','furniture','medical','toys','household','other'] as const;
const URGENCIES = ['low','normal','high','critical'] as const;

export default function NewRequest() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', category: 'food', quantity: 1, urgency: 'normal',
    lat: null as number | null, lng: null as number | null, address: '', radius: 5,
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.lat || !form.lng) { toast.error(t('common.locationFailed')); return; }
    setSaving(true);
    const { data: inserted, error } = await supabase.from('requests').insert({
      receiver_id: user.id,
      title: form.title, description: form.description, category: form.category as any,
      quantity: form.quantity, urgency: form.urgency as any,
      lat: form.lat, lng: form.lng, address: form.address, radius_km: form.radius,
    }).select().single();
    if (error) { setSaving(false); toast.error(error.message); return; }
    toast.success(t('request.saved'));
    if (inserted) {
      try {
        const n = await autoMatchForRequest(inserted as any);
        if (n > 0) toast.success(t('match.foundCount', { count: n }));
      } catch {
        toast.error(t('match.checkFailed'));
      }
    }
    setSaving(false);
    nav('/dashboard');
  };

  return (
    <div className="container max-w-3xl py-10">
      <h1 className="font-display text-3xl font-bold">{t('request.new')}</h1>
      <Card className="mt-6 p-6">
        <form onSubmit={submit} className="space-y-5">
          <div><Label>{t('request.title')}</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t('request.titlePlaceholder')} /></div>
          <div><Label>{t('request.description')}</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>{t('donation.category')}</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{t(`categories.${c}`)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>{t('donation.quantity')}</Label><Input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
            <div>
              <Label>{t('request.urgency')}</Label>
              <Select value={form.urgency} onValueChange={(v) => setForm({ ...form, urgency: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{URGENCIES.map((u) => <SelectItem key={u} value={u}>{t(`request.levels.${u}`)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="mb-2 block">{t('donation.location')}</Label>
            <LocationField lat={form.lat} lng={form.lng} address={form.address} radius={form.radius} onChange={(v) => setForm({ ...form, ...v })} />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{t('request.publish')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
