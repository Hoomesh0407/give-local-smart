import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, LogOut, Menu, Bell, Globe } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { setLanguage } from '@/i18n';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, signOut } = useAuth();
  const nav = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    const load = () => supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false).then(({ count }) => setUnread(count ?? 0));
    load();
    const channel = supabase.channel('nav-notifs').on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, load).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/feed', label: t('nav.feed') },
    { to: '/tutorials', label: t('nav.tutorials') },
    ...(user ? [{ to: '/dashboard', label: t('nav.dashboard') }] : []),
    ...(isAdmin ? [{ to: '/admin', label: t('nav.admin') }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl gradient-hero shadow-warm">
            <Heart className="h-5 w-5 text-primary-foreground" fill="currentColor" />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-bold leading-tight">{t('app.name')}</div>
            <div className="text-xs text-muted-foreground leading-tight">{t('app.tagline')}</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => `px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'text-primary bg-primary/10' : 'text-foreground/70 hover:text-foreground hover:bg-muted'}`}>{l.label}</NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5"><Globe className="h-4 w-4" /><span className="hidden sm:inline">{i18n.language === 'te' ? 'తె' : 'EN'}</span></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLanguage('en')}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('te')}>తెలుగు</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {user ? (
            <>
              <Button variant="ghost" size="icon" className="relative" onClick={() => nav('/notifications')}>
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">{unread}</span>}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="gap-2"><div className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{user.email?.[0].toUpperCase()}</div></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => nav('/dashboard')}>{t('nav.dashboard')}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => nav('/profile')}>{t('nav.profile')}</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={async () => { await signOut(); nav('/'); }}><LogOut className="mr-2 h-4 w-4" />{t('nav.signout')}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden gap-2 sm:flex">
              <Button variant="ghost" size="sm" onClick={() => nav('/auth')}>{t('nav.signin')}</Button>
              <Button size="sm" onClick={() => nav('/auth?mode=signup')}>{t('nav.signup')}</Button>
            </div>
          )}

          <Sheet>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="md:hidden"><Menu className="h-5 w-5" /></Button></SheetTrigger>
            <SheetContent>
              <div className="mt-8 flex flex-col gap-1">
                {links.map((l) => <NavLink key={l.to} to={l.to} end className={({ isActive }) => `rounded-md px-3 py-2 text-base font-medium ${isActive ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}>{l.label}</NavLink>)}
                {!user && (
                  <>
                    <NavLink to="/auth" className="rounded-md px-3 py-2 hover:bg-muted">{t('nav.signin')}</NavLink>
                    <NavLink to="/auth?mode=signup" className="rounded-md px-3 py-2 hover:bg-muted">{t('nav.signup')}</NavLink>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
