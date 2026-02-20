'use client';

import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Globe, Menu, X, Zap } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Locale } from '@/lib/i18n';

function LangToggle({ locale, setLocale }: { locale: Locale; setLocale: (l: Locale) => void }) {
  return (
    <div className="flex items-center rounded-full border bg-muted/50 p-0.5 text-xs font-medium">
      {(['en', 'es'] as Locale[]).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={cn(
            'px-2.5 py-1 rounded-full transition-all',
            locale === l ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'
          )}
          aria-label={l === 'en' ? 'Switch to English' : 'Cambiar a Español'}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isPro = session?.user?.isPro ?? false;
  const { locale, setLocale, t } = useLanguage();

  const navLinks = [
    { href: '/results', label: t.nav.explore },
    { href: '/compare', label: t.nav.compare },
    { href: '/plans', label: t.nav.myPlans, proOnly: true },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Globe className="h-6 w-6 text-primary" />
          <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            ANYWHERE
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) =>
            link.proOnly && !session ? null : (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary',
                  pathname === link.href ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LangToggle locale={locale} setLocale={setLocale} />
          {status === 'loading' ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
          ) : session ? (
            <>
              {isPro ? (
                <Badge variant="pro" className="gap-1">
                  <Zap className="h-3 w-3" />
                  Pro
                </Badge>
              ) : (
                <Button size="sm" variant="pro" onClick={() => router.push('/account')}>
                  {t.nav.upgradePro}
                </Button>
              )}
              <Link href="/account">
                <Button variant="ghost" size="sm">
                  {session.user?.name ?? session.user?.email?.split('@')[0] ?? t.nav.account}
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: '/' })}>
                {t.nav.signOut}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => signIn()}>
                {t.nav.signIn}
              </Button>
              <Button size="sm" onClick={() => signIn()}>
                {t.nav.getStarted}
              </Button>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-background px-4 py-4 space-y-3">
          {navLinks.map((link) =>
            link.proOnly && !session ? null : (
              <Link
                key={link.href}
                href={link.href}
                className="block text-sm font-medium py-2 text-muted-foreground hover:text-primary"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            )
          )}
          <div className="flex items-center gap-2 py-2">
            <span className="text-xs text-muted-foreground">Language / Idioma:</span>
            <LangToggle locale={locale} setLocale={setLocale} />
          </div>
          <div className="pt-2 border-t space-y-2">
            {session ? (
              <>
                <Link href="/account" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    {t.nav.account}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => { signOut({ callbackUrl: '/' }); setMobileOpen(false); }}
                >
                  {t.nav.signOut}
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                className="w-full"
                onClick={() => { signIn(); setMobileOpen(false); }}
              >
                {t.nav.signInGetStarted}
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
