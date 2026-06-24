import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, Star, Mail, Phone } from 'lucide-react';

export default function UserProfile() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    // RLS ensures this only returns rows when caller has a mutually-accepted match (or self/admin)
    supabase.from('profiles').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      if (!data) setNotFound(true); else setProfile(data);
    });
  }, [id]);

  if (notFound) return (
    <div className="container max-w-2xl py-10">
      <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Link>
      <Card className="p-6 text-center text-muted-foreground">
        {t('match.privacyNote')}
      </Card>
    </div>
  );
  if (!profile) return <div className="container py-10">{t('common.loading')}</div>;

  return (
    <div className="container max-w-2xl py-10">
      <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Link>
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
            {(profile.full_name ?? '?').slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold">{profile.full_name || '—'}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {(profile.city || profile.state) && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{[profile.city, profile.state].filter(Boolean).join(', ')}</span>}
              <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5" />{profile.trust_score ?? 0}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {profile.is_donor && <Badge variant="secondary">{t('auth.iAmDonor')}</Badge>}
              {profile.is_receiver && <Badge variant="secondary">{t('auth.iAmReceiver')}</Badge>}
            </div>
          </div>
        </div>

        {profile.bio && <p className="mt-4 text-sm">{profile.bio}</p>}

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Card className="p-3 text-center"><div className="text-2xl font-bold">{profile.total_donations ?? 0}</div><div className="text-xs text-muted-foreground">Donations</div></Card>
          <Card className="p-3 text-center"><div className="text-2xl font-bold">{profile.total_received ?? 0}</div><div className="text-xs text-muted-foreground">Received</div></Card>
          <Card className="p-3 text-center"><div className="text-2xl font-bold">{profile.trust_score ?? 0}</div><div className="text-xs text-muted-foreground">Trust</div></Card>
        </div>

        {(profile.email || profile.phone) && (
          <Card className="mt-4 border-success/30 bg-success/5 p-4">
            <div className="mb-2 text-sm font-semibold text-success">{t('match.contactRevealed')}</div>
            <div className="space-y-1 text-sm">
              {profile.email && <div className="flex items-center gap-2"><Mail className="h-4 w-4" /><a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a></div>}
              {profile.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" /><a className="underline" href={`tel:${profile.phone}`}>{profile.phone}</a></div>}
            </div>
          </Card>
        )}
      </Card>
    </div>
  );
}
