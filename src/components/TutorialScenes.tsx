import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Mail, CheckCircle2, LogIn, Camera, MapPin, Upload, Send, Gauge, Radar, Sparkles, HandHeart, Star, Award, Image as ImageIcon, FileText } from 'lucide-react';

/**
 * Animated scene per tutorial step.
 * Each tutorial id maps to an array of scenes, one per step.
 */

const fade = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 } };

function Stage({ children, gradient = 'from-primary/20 via-background to-secondary/20' }: { children: React.ReactNode; gradient?: string }) {
  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${gradient}`}>
      {children}
    </div>
  );
}

// ---------- Tutorial 0: Registration & Login ----------
const reg = [
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-center">
          <div className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-2xl">
            <HandHeart className="h-12 w-12" />
          </div>
          <div className="font-display text-3xl font-bold">Community Donation Connect</div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }} className="mx-auto mt-6 rounded-full bg-accent px-6 py-2 font-semibold text-accent-foreground shadow-lg">Get Started →</motion.div>
        </motion.div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center p-6">
        <div className="w-full max-w-sm rounded-2xl border bg-card p-5 shadow-xl">
          <div className="mb-4 flex items-center gap-2 font-semibold"><UserPlus className="h-5 w-5 text-primary" /> Sign up</div>
          {['Full name', 'you@email.com', '••••••••'].map((p, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.4 }} className="mb-2 rounded-md border bg-background px-3 py-2 text-sm text-muted-foreground">{p}</motion.div>
          ))}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="mt-3 flex gap-2">
            <div className="flex-1 rounded-md border-2 border-primary bg-primary/10 px-3 py-2 text-center text-xs font-semibold">Donor</div>
            <div className="flex-1 rounded-md border-2 border-primary bg-primary/10 px-3 py-2 text-center text-xs font-semibold">Receiver</div>
          </motion.div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage gradient="from-accent/30 via-background to-primary/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <motion.div animate={{ rotate: [0, -5, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-2xl bg-card shadow-xl">
            <Mail className="h-12 w-12 text-primary" />
          </motion.div>
          <div className="font-semibold">Verification email sent</div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8, type: 'spring' }} className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-success px-4 py-2 text-success-foreground"><CheckCircle2 className="h-4 w-4" /> Click the link</motion.div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center p-6">
        <div className="w-full max-w-sm rounded-2xl border bg-card p-5 shadow-xl text-center">
          <LogIn className="mx-auto mb-3 h-10 w-10 text-primary" />
          <div className="font-semibold">Signed in</div>
          <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.5 }} className="mx-auto mt-3 h-2 rounded-full bg-success" />
          <div className="mt-2 text-xs text-muted-foreground">Session persisted — no repeated logins</div>
        </div>
      </motion.div>
    </Stage>
  ),
];

// ---------- Tutorial 1: Donate ----------
const donate = [
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <motion.div whileHover={{ scale: 1.05 }} animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="rounded-2xl gradient-warm px-8 py-6 text-2xl font-bold text-accent-foreground shadow-2xl">
          + Donate
        </motion.div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center p-6">
        <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-xl">
          {[
            { label: 'Title', value: 'Warm winter blankets' },
            { label: 'Category', value: 'Clothes' },
            { label: 'Quantity', value: '5' },
            { label: 'Condition', value: 'Like new' },
          ].map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.35 }} className="mb-2">
              <div className="text-[10px] uppercase text-muted-foreground">{f.label}</div>
              <div className="rounded-md border bg-background px-3 py-2 text-sm font-medium">{f.value}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.5, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: i * 0.3, type: 'spring' }} className="grid h-28 w-28 place-items-center rounded-xl border-2 border-dashed border-primary bg-primary/10">
              {i === 2 ? <Upload className="h-8 w-8 text-primary" /> : <ImageIcon className="h-8 w-8 text-primary" />}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage gradient="from-secondary/30 via-background to-primary/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="mx-auto mb-3 grid h-24 w-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl">
            <MapPin className="h-12 w-12" />
          </motion.div>
          <div className="rounded-full bg-card px-4 py-2 text-sm font-semibold shadow">📍 Hyderabad, IN</div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="relative">
          <motion.div animate={{ scale: [1, 2.5], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 rounded-full bg-primary" />
          <motion.div animate={{ scale: [1, 2.5], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity, delay: 0.7 }} className="absolute inset-0 rounded-full bg-primary" />
          <div className="relative grid h-28 w-28 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl"><Send className="h-12 w-12" /></div>
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 rounded-full bg-success px-4 py-2 text-sm font-semibold text-success-foreground">Published — 3 receivers notified</motion.div>
      </motion.div>
    </Stage>
  ),
];

// ---------- Tutorial 2: Request ----------
const request = [
  () => (
    <Stage gradient="from-accent/30 via-background to-secondary/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="rounded-2xl bg-accent px-8 py-6 text-2xl font-bold text-accent-foreground shadow-2xl">
          + Request
        </motion.div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center p-6">
        <div className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-xl">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-3">
            <div className="text-[10px] uppercase text-muted-foreground">Need</div>
            <div className="rounded-md border bg-background px-3 py-2 text-sm font-medium">School books for grade 5</div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="mb-3">
            <div className="text-[10px] uppercase text-muted-foreground">Category</div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-primary"><FileText className="h-3 w-3" /> Books</div>
          </motion.div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage gradient="from-destructive/20 via-background to-accent/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-3">
          <Gauge className="h-12 w-12 text-destructive" />
          <div className="flex gap-2">
            {['Low', 'Normal', 'High', 'Critical'].map((l, i) => (
              <motion.div key={l} initial={{ opacity: 0.3, scale: 0.9 }} animate={i === 2 ? { opacity: 1, scale: 1.1 } : {}} transition={{ delay: 0.4 + i * 0.2 }} className={`rounded-full px-3 py-1 text-xs font-semibold ${i === 2 ? 'bg-destructive text-destructive-foreground shadow-lg' : 'bg-muted text-muted-foreground'}`}>
                {l}
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="relative">
          <motion.div animate={{ scale: [1, 3], opacity: [0.5, 0] }} transition={{ duration: 2.5, repeat: Infinity }} className="absolute inset-0 rounded-full bg-accent" />
          <div className="relative grid h-28 w-28 place-items-center rounded-full bg-accent text-accent-foreground shadow-2xl"><Radar className="h-12 w-12" /></div>
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">2 donors alerted nearby</motion.div>
      </motion.div>
    </Stage>
  ),
];

// ---------- Tutorial 3: Matching ----------
const matching = [
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="flex items-center gap-8">
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="grid h-20 w-20 place-items-center rounded-2xl bg-primary text-primary-foreground"><HandHeart className="h-10 w-10" /></motion.div>
          <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1, repeat: Infinity }}><Sparkles className="h-8 w-8 text-accent" /></motion.div>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }} className="grid h-20 w-20 place-items-center rounded-2xl bg-accent text-accent-foreground"><Send className="h-10 w-10" /></motion.div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center p-6">
        <div className="w-full max-w-sm space-y-2">
          {[{ k: 'Category', v: '✓ Books' }, { k: 'Distance', v: '2.3 km' }, { k: 'Urgency', v: 'High' }, { k: 'Trust', v: '4.8 ★' }].map((row, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.3 }} className="flex items-center justify-between rounded-lg border bg-card px-4 py-2 shadow-sm">
              <span className="text-sm text-muted-foreground">{row.k}</span>
              <span className="font-semibold">{row.v}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage gradient="from-success/20 via-background to-primary/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: 360 }} transition={{ type: 'spring', duration: 1 }} className="mx-auto mb-3 grid h-32 w-32 place-items-center rounded-full bg-success text-success-foreground shadow-2xl">
            <div className="font-display text-3xl font-black">92%</div>
          </motion.div>
          <div className="font-semibold">Match score</div>
          <div className="text-sm text-muted-foreground">2.3 km away</div>
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="flex gap-4">
          <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.1 }} className="rounded-full bg-success px-8 py-4 text-lg font-bold text-success-foreground shadow-xl">✓ Accept</motion.button>
          <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }} className="rounded-full border-2 bg-card px-8 py-4 text-lg font-bold shadow-xl">✕ Reject</motion.button>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full bg-muted px-4 py-2 text-xs">🔒 Contact hidden until both accept</motion.div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage gradient="from-success/30 via-background to-accent/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-full bg-success text-success-foreground shadow-2xl">
            <CheckCircle2 className="h-12 w-12" />
          </motion.div>
          <div className="font-display text-2xl font-bold">Mutual match!</div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-4 rounded-xl border bg-card p-4 text-sm shadow">
            <div>📞 +91 98765 43210</div>
            <div className="text-muted-foreground">📍 Banjara Hills, Hyderabad</div>
          </motion.div>
        </div>
      </motion.div>
    </Stage>
  ),
];

// ---------- Tutorial 4: Trust ----------
const trust = [
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div key={i} initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: i * 0.2, type: 'spring' }}>
              <Star className="h-12 w-12 fill-accent text-accent" />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-sm text-muted-foreground">Trust score</div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="font-display text-7xl font-black text-primary">
            4.8
          </motion.div>
          <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 1.5, delay: 0.5 }} className="mx-auto mt-3 h-3 rounded-full bg-primary" />
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage gradient="from-accent/20 via-background to-primary/20">
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="grid grid-cols-5 gap-3">
          {['Newcomer', 'Helper', 'Champion', 'Hero', 'Legend'].map((b, i) => (
            <motion.div key={b} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.2 }} className="flex flex-col items-center">
              <div className={`grid h-14 w-14 place-items-center rounded-full shadow ${i === 4 ? 'bg-accent text-accent-foreground' : 'bg-card'}`}>
                <Award className={`h-7 w-7 ${i === 4 ? '' : 'text-primary'}`} />
              </div>
              <div className="mt-1 text-[10px] font-semibold">{b}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Stage>
  ),
  () => (
    <Stage>
      <motion.div {...fade} className="absolute inset-0 grid place-items-center">
        <div className="space-y-2">
          {[92, 85, 78].map((score, i) => (
            <motion.div key={i} initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.3 }} className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-sm">
              <div className={`grid h-10 w-10 place-items-center rounded-full font-bold text-white ${i === 0 ? 'bg-success' : 'bg-primary'}`}>{score}%</div>
              <div className="text-sm">
                <div className="font-semibold">Match #{i + 1}</div>
                <div className="text-xs text-muted-foreground">{2 + i}.{i}km · 4.{8 - i} ★</div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Stage>
  ),
];

export const tutorialScenes: Array<Array<() => JSX.Element>> = [reg, donate, request, matching, trust];

export function SceneRenderer({ tutorialIdx, stepIdx }: { tutorialIdx: number; stepIdx: number }) {
  const Scene = tutorialScenes[tutorialIdx]?.[stepIdx];
  if (!Scene) return null;
  return (
    <AnimatePresence mode="wait">
      <motion.div key={`${tutorialIdx}-${stepIdx}`} {...fade} transition={{ duration: 0.4 }} className="absolute inset-0">
        <Scene />
      </motion.div>
    </AnimatePresence>
  );
}
