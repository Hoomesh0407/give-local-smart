import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Search, Heart, HandHeart, Plus } from 'lucide-react';
import { distanceKm, computeMatchScore } from '@/lib/matching';
import { getCurrentPosition } from '@/lib/geo';
import { toast } from 'sonner';

const CATS = ['all','food','clothes','books','electronics','furniture','medical','toys','household','other'];

export default function Feed() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [donations, setDonations] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    supabase.from('donations').select('*').eq('status', 'available').order('created_at', { ascending: false }).limit(100).then(({ data }) => setDonations(data ?? []));
    supabase.from('requests').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(100).then(({ data }) => setRequests(data ?? []));
  }, []);

  const useLoc = async () => {
    try { const p = await getCurrentPosition(); setPos(p); toast.success(t('common.locationSet')); } catch { toast.error(t('common.locationFailed')); }
  };

  const filter = (items: any[]) => items
    .filter((i) => cat === 'all' || i.category === cat)
    .filter((i) => !query || i.title?.toLowerCase().includes(query.toLowerCase()) || i.description?.toLowerCase().includes(query.toLowerCase()))
    .map((i) => ({ ...i, _dist: pos ? distanceKm(pos.lat, pos.lng, i.lat, i.lng) : null }))
    .sort((a, b) => (a._dist ?? 0) - (b._dist ?? 0));

  const fd = useMemo(() => filter(donations), [donations, query, cat, pos]);
  const fr = useMemo(() => filter(requests), [requests, query, cat, pos]);

  const createMatch = async (donation: any) => {
    if (!user) { toast.error(t('nav.signin')); return; }
    // Find user's open requests in same category
    const { data: myReqs } = await supabase.from('requests').select('*').eq('receiver_id', user.id).eq('category', donation.category).eq('status', 'open');
    const req = myReqs?.[0];
    const dist = distanceKm(donation.lat, donation.lng, req?.lat ?? donation.lat, req?.lng ?? donation.lng);
    const score = computeMatchScore({
      sameCategory: true, distanceKm: dist, maxRadiusKm: Math.max(donation.radius_km, req?.radius_km ?? 5),
      urgency: req?.urgency ?? 'normal', donorTrust: 60, receiverTrust: 60, donorVerified: true, receiverVerified: true,
    });
    const { error } = await supabase.from('matches').insert({
      donation_id: donation.id, request_id: req?.id ?? null,
      donor_id: donation.donor_id, receiver_id: user.id,
      score, distance_km: dist, initiated_by: user.id, receiver_accepted: true,
      status: 'receiver_accepted',
    });
    if (error) toast.error(error.message);
    else {
      await supabase.from('notifications').insert({ user_id: donation.donor_id, title: t('match.matchedNotif'), body: donation.title, type: 'match' });
      toast.success(t('match.accepted'));
    }
  };

  return (
    <div className="container py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">{t('feed.title')}</h1>
          <p className="text-muted-foreground">{t('feed.subtitle')}</p>
        </div>
        <Button variant="outline" onClick={useLoc} className="gap-2"><MapPin className="h-4 w-4" />{t('donation.useGPS')}</Button>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t('common.search')} value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="sm:w-56"><SelectValue /></SelectTrigger>
          <SelectContent>{CATS.map((c) => <SelectItem key={c} value={c}>{c === 'all' ? t('common.filter') : t(`categories.${c}`)}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="donations">
        <TabsList>
          <TabsTrigger value="donations" className="gap-2"><Heart className="h-4 w-4" />{t('feed.donations')} ({fd.length})</TabsTrigger>
          <TabsTrigger value="requests" className="gap-2"><HandHeart className="h-4 w-4" />{t('feed.requests')} ({fr.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="donations" className="mt-4">
          {fd.length === 0 ? <Empty /> : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {fd.map((d) => (
                <Card key={d.id} className="overflow-hidden p-0 transition hover:shadow-elegant">
                  {d.images?.[0] ? <img src={d.images[0]} alt={d.title} className="h-44 w-full object-cover" /> : <div className="h-44 gradient-card" />}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{d.title}</h3>
                      <Badge variant="secondary" className="shrink-0">{t(`categories.${d.category}`)}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{d.description}</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-muted-foreground"><MapPin className="h-3 w-3" />{d._dist != null ? `${d._dist.toFixed(1)} ${t('feed.km')}` : (d.address?.slice(0, 24) || '—')}</span>
                      {user && user.id !== d.donor_id && (
                        <Button size="sm" onClick={() => createMatch(d)} className="gap-1"><Plus className="h-3 w-3" />{t('match.accept')}</Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="requests" className="mt-4">
          {fr.length === 0 ? <Empty /> : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {fr.map((r) => (
                <Card key={r.id} className="p-4 transition hover:shadow-soft">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{r.title}</h3>
                    <Badge variant={r.urgency === 'critical' ? 'destructive' : 'secondary'}>{t(`request.levels.${r.urgency}`)}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.description}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <Badge variant="outline">{t(`categories.${r.category}`)}</Badge>
                    <span className="flex items-center gap-1 text-muted-foreground"><MapPin className="h-3 w-3" />{r._dist != null ? `${r._dist.toFixed(1)} ${t('feed.km')}` : (r.address?.slice(0,24) || '—')}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
function Empty() { const { t } = useTranslation(); return <Card className="grid place-items-center p-12 text-sm text-muted-foreground">{t('notif.empty')}</Card>; }
