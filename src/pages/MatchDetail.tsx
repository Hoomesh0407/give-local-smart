import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, ArrowLeft, Phone, Mail, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export default function MatchDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [match, setMatch] = useState<any>(null);
  const [donation, setDonation] = useState<any>(null);
  const [contact, setContact] = useState<any>(null);

  const load = () => {
    if (!id) return;
    supabase.from('matches').select('*').eq('id', id).maybeSingle().then(async ({ data }) => {
      setMatch(data);
      if (!data) return;
      if (data.donation_id) supabase.from('donations').select('*').eq('id', data.donation_id).maybeSingle().then(({ data: d }) => setDonation(d));
      if (data.donor_accepted && data.receiver_accepted) {
        const otherId = (data.donor_id === (await supabase.auth.getUser()).data.user?.id) ? data.receiver_id : data.donor_id;
        const { data: c } = await supabase.from('profiles').select('id, full_name, email, phone, city, state, avatar_url, bio, trust_score').eq('id', otherId).maybeSingle();
        setContact(c);
      }
    });
  };
  useEffect(load, [id]);

  if (!match) return <div className="container py-10">{t('common.loading')}</div>;

  const isDonor = user?.id === match.donor_id;
  const myAccepted = isDonor ? match.donor_accepted : match.receiver_accepted;
  const otherAccepted = isDonor ? match.receiver_accepted : match.donor_accepted;
  const mutual = match.donor_accepted && match.receiver_accepted;

  const accept = async () => {
    const upd: any = isDonor ? { donor_accepted: true } : { receiver_accepted: true };
    const other = isDonor ? match.receiver_accepted : match.donor_accepted;
    upd.status = other ? 'mutual_accepted' : (isDonor ? 'donor_accepted' : 'receiver_accepted');
    const { error } = await supabase.from('matches').update(upd).eq('id', match.id);
    if (error) toast.error(error.message); else {
      const notifyId = isDonor ? match.receiver_id : match.donor_id;
      await supabase.from('notifications').insert({ user_id: notifyId, title: t('match.accepted'), body: donation?.title, type: 'match', link: `/matches/${match.id}` });
      load();
      toast.success(t('match.accepted'));
    }
  };
  const reject = async () => {
    const { error } = await supabase.from('matches').update({ status: 'rejected' }).eq('id', match.id);
    if (error) toast.error(error.message); else load();
  };

  return (
    <div className="container max-w-3xl py-10">
      <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Link>
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">{donation?.title ?? t('match.suggested')}</h1>
            <p className="text-sm text-muted-foreground">{t('match.score')}: <span className="font-semibold text-primary">{Math.round(Number(match.score))}</span> · {match.distance_km ? `${Number(match.distance_km).toFixed(1)} km` : '—'}</p>
          </div>
          <Badge>{mutual ? t('match.mutual') : t('match.pending')}</Badge>
        </div>

        {donation && (
          <div className="mt-4 grid gap-3 rounded-lg bg-muted/30 p-4 sm:grid-cols-2">
            <div><strong>{t('donation.category')}:</strong> {t(`categories.${donation.category}`)}</div>
            <div><strong>{t('donation.quantity')}:</strong> {donation.quantity}</div>
            <div className="sm:col-span-2 flex items-center gap-1 text-sm"><MapPin className="h-4 w-4" />{donation.address || `${donation.lat.toFixed(3)}, ${donation.lng.toFixed(3)}`}</div>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {!mutual ? (
            <>
              <p className="text-sm text-muted-foreground">{t('match.privacyNote')}</p>
              {myAccepted ? (
                <p className="rounded-md bg-primary/10 p-3 text-sm">{t('match.waitingOther')}</p>
              ) : (
                match.status !== 'rejected' && (
                  <div className="flex gap-2">
                    <Button onClick={accept} className="gap-2"><Check className="h-4 w-4" />{t('match.accept')}</Button>
                    <Button variant="outline" onClick={reject} className="gap-2"><X className="h-4 w-4" />{t('match.reject')}</Button>
                  </div>
                )
              )}
            </>
          ) : (
            <Card className="border-success/30 bg-success/5 p-4">
              <div className="mb-2 font-semibold text-success">{t('match.contactRevealed')}</div>
              {contact ? (
                <div className="space-y-1 text-sm">
                  <div><strong>{contact.full_name}</strong> {contact.city ? `· ${contact.city}` : ''}</div>
                  {contact.email && <div className="flex items-center gap-2"><Mail className="h-4 w-4" /><a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a></div>}
                  {contact.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" /><a className="underline" href={`tel:${contact.phone}`}>{contact.phone}</a></div>}
                  {contact.bio && <div className="pt-2 text-muted-foreground">{contact.bio}</div>}
                  <div className="pt-2"><Link to={`/users/${contact.id}`} className="text-primary underline">{t('nav.profile')} →</Link></div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
              )}
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
}
