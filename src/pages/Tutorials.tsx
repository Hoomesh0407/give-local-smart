import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, Subtitles, Maximize, BookOpen, CheckCircle2 } from 'lucide-react';

export default function Tutorials() {
  const { t } = useTranslation();
  const list = t('tutorials.list', { returnObjects: true }) as { title: string; desc: string }[];
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState<number[]>(list.map(() => 0));
  const [captions, setCaptions] = useState(true);

  const completeOne = () => {
    setProgress((p) => p.map((v, i) => (i === active ? 100 : v)));
  };

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">{t('tutorials.title')}</h1>
        <p className="text-muted-foreground">{t('tutorials.subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,360px]">
        <Card className="overflow-hidden">
          <div className="relative aspect-video bg-gradient-to-br from-primary to-secondary">
            <div className="absolute inset-0 grid place-items-center text-center text-primary-foreground">
              <div className="max-w-md">
                <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-white/20 backdrop-blur">
                  <Play className="h-7 w-7" fill="currentColor" />
                </div>
                <div className="font-display text-2xl font-bold">{list[active].title}</div>
                <p className="mt-2 text-sm text-primary-foreground/85">{t('tutorials.placeholder')}</p>
              </div>
            </div>
            {/* Future: replace this div with <video controls poster="..."> referencing /tutorials/{i}.mp4 with EN/TE caption tracks */}
            {captions && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md bg-black/70 px-3 py-1 text-xs text-white">{list[active].desc}</div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setCaptions((c) => !c)} className="gap-2"><Subtitles className="h-4 w-4" />{t('tutorials.captions')}</Button>
              <Button variant="outline" size="sm" className="gap-2"><Maximize className="h-4 w-4" />{t('tutorials.fullscreen')}</Button>
            </div>
            <Button onClick={completeOne} className="gap-2"><CheckCircle2 className="h-4 w-4" />{t('common.next')}</Button>
          </div>
          <div className="border-t p-4">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>{t('tutorials.progress')}</span><span>{progress[active]}%</span></div>
            <Progress value={progress[active]} />
          </div>
        </Card>

        <div className="space-y-2">
          {list.map((l, i) => (
            <button key={i} onClick={() => setActive(i)} className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${active === i ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}>
              <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${progress[i] === 100 ? 'bg-success text-success-foreground' : 'gradient-warm text-accent-foreground'}`}>
                {progress[i] === 100 ? <CheckCircle2 className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{l.title}</div>
                <div className="text-xs text-muted-foreground">{l.desc}</div>
                <Progress value={progress[i]} className="mt-2 h-1" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
