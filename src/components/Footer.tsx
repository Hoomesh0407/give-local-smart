import { useTranslation } from 'react-i18next';
import { Heart } from 'lucide-react';
export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-16 border-t bg-muted/30">
      <div className="container grid gap-8 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2"><div className="grid h-8 w-8 place-items-center rounded-lg gradient-hero"><Heart className="h-4 w-4 text-primary-foreground" fill="currentColor" /></div><span className="font-bold">{t('app.name')}</span></div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{t('footer.tagline')}</p>
        </div>
        <div className="text-sm">
          <div className="mb-2 font-semibold">{t('nav.home')}</div>
          <ul className="space-y-1 text-muted-foreground">
            <li><a href="/feed" className="hover:text-foreground">{t('nav.feed')}</a></li>
            <li><a href="/tutorials" className="hover:text-foreground">{t('nav.tutorials')}</a></li>
            <li><a href="#contact" className="hover:text-foreground">{t('home.contactTitle')}</a></li>
          </ul>
        </div>
        <div className="text-sm text-muted-foreground">© {new Date().getFullYear()} {t('app.name')}. {t('footer.rights')}</div>
      </div>
    </footer>
  );
}
