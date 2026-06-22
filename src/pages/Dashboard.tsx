import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Heart, HandHeart, Award, Sparkles, MapPin } from 'lucide-react';
import { trustBadge } from '@/lib/matching';

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle().then(({ data }) => setProfile(data));
    supabase.from('donations').select('*').eq('donor_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setDonations(data ?? []));
    supabase.from('requests').select('*').eq('receiver_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setRequests(data ?? []));
    supabase.from('matches').select('*').or(`donor_id.eq.${user.id},receiver_id.eq.${user.id}`).order('created_at', { ascending: false }).then(({ data }) => setMatches(data ?? []));
  }, [user]);

  const badge = trustBadge(Number(profile?.trust_score ?? 50));

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">{profile?.full_name || user?.email}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="gap-2"><Link to="/donate/new"><Plus className="h-4 w-4" />{t('donation.new')}</Link></Button>
          <Button asChild variant="secondary" className="gap-2"><Link to="/request/new"><Plus className="h-4 w-4" />{t('request.new')}</Link></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Heart} label={t('dashboard.donationsMade')} value={donations.length} tone="primary" />
        <StatCard icon={HandHeart} label={t('dashboard.requestsMade')} value={requests.length} tone="accent" />
        <StatCard icon={Sparkles} label={t('dashboard.activeMatches')} value={matches.filter(m => ['pending','donor_accepted','receiver_accepted','mutual_accepted'].includes(m.status)).length} tone="secondary" />
        <StatCard icon={Award} label={t('dashboard.trustScore')} value={Math.round(Number(profile?.trust_score ?? 50))} subtitle={t(`trust.${badge}`)} tone="success" />
      </div>

      <Tabs defaultValue="donations" className="mt-10">
        <TabsList>
          <TabsTrigger value="donations">{t('donation.myDonations')}</TabsTrigger>
          <TabsTrigger value="requests">{t('request.myRequests')}</TabsTrigger>
          <TabsTrigger value="matches">{t('match.suggested')}</TabsTrigger>
        </TabsList>
        <TabsContent value="donations" className="mt-4">
          {donations.length === 0 ? <Empty msg={t('donation.none')} /> : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {donations.map((d) => <ItemCard key={d.id} item={d} type="donation" />)}
            </div>
          )}
        </TabsContent>
        <TabsContent value="requests" className="mt-4">
          {requests.length === 0 ? <Empty msg={t('request.none')} /> : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {requests.map((r) => <ItemCard key={r.id} item={r} type="request" />)}
            </div>
          )}
        </TabsContent>
        <TabsContent value="matches" className="mt-4">
          {matches.length === 0 ? <Empty msg={t('notif.empty')} /> : (
            <div className="space-y-3">
              {matches.map((m) => (
                <Link to={`/matches/${m.id}`} key={m.id}>
                  <Card className="flex items-center justify-between p-4 transition hover:shadow-soft">
                    <div>
                      <div className="font-semibold">{t('match.score')}: {Math.round(Number(m.score))}</div>
                      <div className="text-xs text-muted-foreground">{m.distance_km ? `${Number(m.distance_km).toFixed(1)} km` : ''}</div>
                    </div>
                    <Badge>{t(`donation.status.${m.status === 'mutual_accepted' ? 'matched' : 'available'}`, { defaultValue: m.status })}</Badge>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtitle, tone }: any) {
  const tones: any = {
    primary: 'gradient-hero text-primary-foreground',
    accent: 'gradient-warm text-accent-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    success: 'bg-success text-success-foreground',
  };
  return (
    <Card className="p-5">
      <div className={`mb-3 grid h-10 w-10 place-items-center rounded-lg ${tones[tone]}`}><Icon className="h-5 w-5" /></div>
      <div className="font-display text-3xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      {subtitle && <div className="mt-1 text-xs font-medium text-primary">{subtitle}</div>}
    </Card>
  );
}
function Empty({ msg }: { msg: string }) {
  return <Card className="grid place-items-center p-12 text-sm text-muted-foreground">{msg}</Card>;
}
function ItemCard({ item, type }: any) {
  const { t } = useTranslation();
  return (
    <Card className="overflow-hidden p-0">
      {item.images?.[0] ? <img src={item.images[0]} alt={item.title} className="h-36 w-full object-cover" /> : <div className="h-36 gradient-card" />}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">{item.title}</h3>
          <Badge variant="secondary" className="shrink-0">{t(`categories.${item.category}`)}</Badge>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1 text-muted-foreground"><MapPin className="h-3 w-3" />{item.address || `${item.lat.toFixed(2)}, ${item.lng.toFixed(2)}`}</span>
          <Badge variant="outline">{t(`${type}.status.${item.status}`, { defaultValue: item.status })}</Badge>
        </div>
      </div>
    </Card>
  );
}
