import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckCheck } from 'lucide-react';

export default function Notifications() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = () => supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setItems(data ?? []));
    load();
    const ch = supabase.channel('notif-page').on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, load).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user]);

  const markAll = async () => { await supabase.from('notifications').update({ read: true }).eq('user_id', user!.id).eq('read', false); };

  return (
    <div className="container max-w-3xl py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">{t('notif.title')}</h1>
        <Button variant="outline" size="sm" onClick={markAll} className="gap-2"><CheckCheck className="h-4 w-4" />{t('notif.markAll')}</Button>
      </div>
      {items.length === 0 ? (
        <Card className="grid place-items-center p-12 text-center"><Bell className="mb-2 h-8 w-8 text-muted-foreground" /><div className="text-muted-foreground">{t('notif.empty')}</div></Card>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card key={n.id} className={`p-4 ${!n.read ? 'border-primary/30 bg-primary/5' : ''}`}>
              <div className="font-semibold">{n.title}</div>
              {n.body && <div className="text-sm text-muted-foreground">{n.body}</div>}
              <div className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
