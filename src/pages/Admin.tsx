import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Heart, HandHeart, MessageSquare, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

export default function Admin() {
  const { t } = useTranslation();
  const [counts, setCounts] = useState({ users: 0, donations: 0, requests: 0, messages: 0, stories: 0 });
  const [messages, setMessages] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('donations').select('id', { count: 'exact', head: true }),
      supabase.from('requests').select('id', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('id', { count: 'exact', head: true }),
      supabase.from('success_stories').select('id', { count: 'exact', head: true }),
    ]).then(([u, d, r, m, s]) => setCounts({ users: u.count ?? 0, donations: d.count ?? 0, requests: r.count ?? 0, messages: m.count ?? 0, stories: s.count ?? 0 }));
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).then(({ data }) => setMessages(data ?? []));
    supabase.from('success_stories').select('*').order('created_at', { ascending: false }).then(({ data }) => setStories(data ?? []));
  }, []);

  const resolveMsg = async (id: string) => {
    const { error } = await supabase.from('contact_messages').update({ resolved: true }).eq('id', id);
    if (error) toast.error(error.message); else { toast.success(t('admin.resolve')); setMessages((p) => p.map((m) => m.id === id ? { ...m, resolved: true } : m)); }
  };
  const togglePublish = async (s: any) => {
    const { error } = await supabase.from('success_stories').update({ published: !s.published }).eq('id', s.id);
    if (error) toast.error(error.message); else setStories((p) => p.map((x) => x.id === s.id ? { ...x, published: !x.published } : x));
  };

  return (
    <div className="container py-10">
      <h1 className="font-display text-3xl font-bold">{t('admin.title')}</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat icon={Users} label={t('admin.users')} value={counts.users} />
        <Stat icon={Heart} label={t('admin.donations')} value={counts.donations} />
        <Stat icon={HandHeart} label={t('admin.requests')} value={counts.requests} />
        <Stat icon={MessageSquare} label={t('admin.messages')} value={counts.messages} />
        <Stat icon={BookOpen} label={t('admin.stories')} value={counts.stories} />
      </div>

      <Tabs defaultValue="messages" className="mt-10">
        <TabsList>
          <TabsTrigger value="messages">{t('admin.messages')}</TabsTrigger>
          <TabsTrigger value="stories">{t('admin.stories')}</TabsTrigger>
        </TabsList>
        <TabsContent value="messages" className="mt-4 space-y-2">
          {messages.length === 0 ? <Card className="p-8 text-center text-sm text-muted-foreground">—</Card> : messages.map((m) => (
            <Card key={m.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{m.name} <span className="text-xs text-muted-foreground">· {m.email}</span></div>
                  <p className="mt-1 text-sm">{m.message}</p>
                  <div className="mt-2 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge variant={m.resolved ? 'secondary' : 'default'}>{m.resolved ? '✓' : '•'}</Badge>
                  {!m.resolved && <Button size="sm" variant="outline" onClick={() => resolveMsg(m.id)}>{t('admin.resolve')}</Button>}
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="stories" className="mt-4 space-y-2">
          {stories.length === 0 ? <Card className="p-8 text-center text-sm text-muted-foreground">—</Card> : stories.map((s) => (
            <Card key={s.id} className="flex items-center justify-between p-4">
              <div><div className="font-semibold">{s.title}</div><p className="text-sm text-muted-foreground line-clamp-1">{s.story}</p></div>
              <Button size="sm" variant={s.published ? 'secondary' : 'default'} onClick={() => togglePublish(s)}>{s.published ? '✓' : t('admin.publish')}</Button>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
function Stat({ icon: Icon, label, value }: any) {
  return <Card className="p-5"><div className="mb-2 grid h-9 w-9 place-items-center rounded-lg gradient-hero text-primary-foreground"><Icon className="h-4 w-4" /></div><div className="font-display text-3xl font-bold">{value}</div><div className="text-xs text-muted-foreground">{label}</div></Card>;
}
