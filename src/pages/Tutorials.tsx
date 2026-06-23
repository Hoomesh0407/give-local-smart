import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Subtitles, BookOpen, CheckCircle2, Maximize } from 'lucide-react';
import { SceneRenderer } from '@/components/TutorialScenes';
import { speak, cancelSpeech, loadVoices, hasVoiceForLang } from '@/lib/tts';

type TutorialItem = { title: string; desc: string; steps: string[] };

export default function Tutorials() {
  const { t, i18n } = useTranslation();
  const list = t('tutorials.list', { returnObjects: true }) as TutorialItem[];
  const lang = (i18n.language?.startsWith('te') ? 'te' : 'en') as 'en' | 'te';

  const [active, setActive] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [completed, setCompleted] = useState<boolean[]>(() => list.map(() => false));
  const [voiceReady, setVoiceReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const tutorial = list[active];
  const totalSteps = tutorial.steps.length;
  const progress = Math.round(((step + (playing ? 0.5 : 0)) / totalSteps) * 100);

  useEffect(() => {
    loadVoices().then(() => setVoiceReady(true));
    return () => cancelSpeech();
  }, []);

  // Reset when tutorial changes
  useEffect(() => {
    cancelSpeech();
    setStep(0);
    setPlaying(false);
  }, [active]);

  // Narrate the current step whenever playing or step changes
  useEffect(() => {
    if (!playing) {
      cancelSpeech();
      return;
    }
    const text = tutorial.steps[step];
    if (!text) return;
    if (muted) {
      // Auto-advance with a timer if muted
      const t = setTimeout(() => advance(), Math.min(2500 + text.length * 35, 9000));
      return () => clearTimeout(t);
    }
    speak(text, lang, {
      onEnd: () => {
        if (playingRef.current) advance();
      },
    });
    return () => cancelSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step, active, muted, lang]);

  const advance = () => {
    setStep((s) => {
      if (s + 1 >= totalSteps) {
        setPlaying(false);
        setCompleted((c) => c.map((v, i) => (i === active ? true : v)));
        return s;
      }
      return s + 1;
    });
  };

  const handlePlay = () => {
    if (step >= totalSteps - 1 && !playing) setStep(0);
    setPlaying((p) => !p);
  };

  const handleReplay = () => {
    cancelSpeech();
    setStep(0);
    setPlaying(true);
  };

  const goFullscreen = () => {
    stageRef.current?.requestFullscreen?.().catch(() => {});
  };

  const teluguMissing = lang === 'te' && voiceReady && !hasVoiceForLang('te');

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">{t('tutorials.title')}</h1>
        <p className="text-muted-foreground">{t('tutorials.subtitle')}</p>
        {teluguMissing && (
          <p className="mt-2 rounded-md bg-accent/20 px-3 py-2 text-sm text-accent-foreground">{t('tutorials.voiceMissing')}</p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,360px]">
        <Card className="overflow-hidden">
          <div ref={stageRef} className="relative aspect-video bg-background">
            <SceneRenderer tutorialIdx={active} stepIdx={step} />

            {/* Step badge */}
            <div className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold shadow backdrop-blur">
              {t('tutorials.step')} {step + 1} / {totalSteps}
            </div>

            {/* Caption */}
            {captions && (
              <div className="absolute bottom-4 left-4 right-4 mx-auto max-w-3xl rounded-lg bg-black/75 px-4 py-3 text-center text-sm leading-relaxed text-white backdrop-blur md:text-base">
                {tutorial.steps[step]}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
            <div className="flex items-center gap-2">
              <Button onClick={handlePlay} size="sm" className="gap-2">
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? t('tutorials.pause') : t('tutorials.play')}
              </Button>
              <Button onClick={handleReplay} variant="outline" size="sm" className="gap-2">
                <RotateCcw className="h-4 w-4" /> {t('tutorials.replay')}
              </Button>
              <Button onClick={() => setMuted((m) => !m)} variant="outline" size="sm" className="gap-2">
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {muted ? t('tutorials.unmute') : t('tutorials.mute')}
              </Button>
              <Button onClick={() => setCaptions((c) => !c)} variant="outline" size="sm" className="gap-2">
                <Subtitles className="h-4 w-4" /> {t('tutorials.captions')}
              </Button>
              <Button onClick={goFullscreen} variant="outline" size="sm" className="gap-2">
                <Maximize className="h-4 w-4" /> {t('tutorials.fullscreen')}
              </Button>
            </div>
            <Button onClick={advance} size="sm" variant="secondary" className="gap-2">
              <CheckCircle2 className="h-4 w-4" /> {t('common.next')}
            </Button>
          </div>

          <div className="border-t p-4">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <span>{t('tutorials.progress')}</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        </Card>

        <div className="space-y-2">
          {list.map((l, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${active === i ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
            >
              <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${completed[i] ? 'bg-success text-success-foreground' : 'gradient-warm text-accent-foreground'}`}>
                {completed[i] ? <CheckCircle2 className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{l.title}</div>
                <div className="text-xs text-muted-foreground">{l.desc}</div>
                <div className="mt-1 text-[10px] text-muted-foreground">{l.steps.length} {t('tutorials.step').toLowerCase()}s</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
