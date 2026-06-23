// Browser SpeechSynthesis helper — picks a female voice for the given language.
// No backend / API key required. Falls back gracefully when a voice is missing.

const FEMALE_HINTS = [
  'female', 'woman', 'samantha', 'victoria', 'karen', 'tessa', 'serena',
  'zira', 'susan', 'allison', 'ava', 'kathy', 'fiona', 'moira', 'veena',
  'raveena', 'heera', 'priya', 'shreya', 'kalpana', 'google हिन्दी',
  'google english', 'google us english', 'google uk english female',
];

let cachedVoices: SpeechSynthesisVoice[] = [];

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }
    const handler = () => {
      cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener('voiceschanged', handler);
      resolve(cachedVoices);
    };
    window.speechSynthesis.addEventListener('voiceschanged', handler);
    // Safety timeout
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1500);
  });
}

export function pickVoice(lang: 'en' | 'te'): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis?.getVoices() ?? []);
  if (!voices.length) return null;
  const target = lang === 'te' ? ['te-in', 'te'] : ['en-us', 'en-gb', 'en-in', 'en'];
  const matchesLang = (v: SpeechSynthesisVoice) =>
    target.some((t) => v.lang?.toLowerCase().startsWith(t));
  const langVoices = voices.filter(matchesLang);
  const pool = langVoices.length ? langVoices : voices;
  const female = pool.find((v) =>
    FEMALE_HINTS.some((h) => v.name.toLowerCase().includes(h)),
  );
  return female ?? pool[0] ?? null;
}

export function speak(
  text: string,
  lang: 'en' | 'te',
  opts: { onEnd?: () => void; onBoundary?: () => void; rate?: number } = {},
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(lang);
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || (lang === 'te' ? 'te-IN' : 'en-US');
  utter.rate = opts.rate ?? 0.95;
  utter.pitch = 1.05; // slightly higher for warmer female tone
  utter.onend = () => opts.onEnd?.();
  utter.onerror = () => opts.onEnd?.();
  window.speechSynthesis.speak(utter);
  return utter;
}

export function cancelSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function hasVoiceForLang(lang: 'en' | 'te'): boolean {
  const v = pickVoice(lang);
  if (!v) return false;
  const target = lang === 'te' ? 'te' : 'en';
  return v.lang.toLowerCase().startsWith(target);
}
