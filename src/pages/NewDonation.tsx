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
import { Loader2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { autoMatchForDonation } from '@/lib/autoMatch';

const CATEGORIES = ['food','clothes','books','electronics','furniture','medical','toys','household','other'] as const;

export default function NewDonation() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', category: 'food', quantity: 1, condition: '',
    lat: null as number | null, lng: null as number | null, address: '', pickup_notes: '', radius: 5,
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const uploadImage = async (file: File) => {
    if (!user) return;
    setUploading(true);
    const path = `${user.id}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from('donation-media').upload(path, file);
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from('donation-media').getPublicUrl(path);
    setImages((p) => [...p, data.publicUrl]);
    setUploading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.lat || !form.lng) { toast.error(t('common.locationFailed')); return; }
    setSaving(true);
    const { data: inserted, error } = await supabase.from('donations').insert({
      donor_id: user.id,
      title: form.title, description: form.description, category: form.category as any,
      quantity: form.quantity, condition: form.condition, images,
      lat: form.lat, lng: form.lng, address: form.address, pickup_notes: form.pickup_notes, radius_km: form.radius,
    }).select().single();
    if (error) { setSaving(false); toast.error(error.message); return; }
    toast.success(t('donation.saved'));
    if (inserted) {
      try {
        const n = await autoMatchForDonation(inserted as any);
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
      <h1 className="font-display text-3xl font-bold">{t('donation.new')}</h1>
      <Card className="mt-6 p-6">
        <form onSubmit={submit} className="space-y-5">
          <div><Label>{t('donation.title')}</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t('donation.titlePlaceholder')} /></div>
          <div><Label>{t('donation.description')}</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t('donation.descriptionPlaceholder')} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>{t('donation.category')}</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{t(`categories.${c}`)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>{t('donation.quantity')}</Label><Input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
            <div><Label>{t('donation.condition')}</Label><Input value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} /></div>
          </div>

          <div>
            <Label>{t('donation.images')}</Label>
            <div className="mt-2 flex flex-wrap gap-3">
              {images.map((url, i) => (
                <div key={i} className="relative h-24 w-24 overflow-hidden rounded-lg border">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImages((p) => p.filter((_, j) => j !== i))} className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-background/80"><X className="h-3 w-3" /></button>
                </div>
              ))}
              <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-lg border-2 border-dashed hover:border-primary">
                {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
              </label>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">{t('donation.location')}</Label>
            <LocationField lat={form.lat} lng={form.lng} address={form.address} radius={form.radius}
              onChange={(v) => setForm({ ...form, ...v })} />
          </div>

          <div><Label>{t('donation.pickupNotes')}</Label><Textarea rows={2} value={form.pickup_notes} onChange={(e) => setForm({ ...form, pickup_notes: e.target.value })} /></div>

          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{t('donation.publish')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
