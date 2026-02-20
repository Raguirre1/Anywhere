'use client';
import { useState } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { Zap, CheckCircle, User, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AccountPage() {
  const { data: session, status } = useSession();
  const { t } = useLanguage();
  const [upgrading, setUpgrading] = useState(false);
  const isPro = session?.user?.isPro ?? false;
  const proExpiresAt = session?.user?.proExpiresAt;

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch { toast.error(t.account.errorCheckout); }
    finally { setUpgrading(false); }
  };

  if (status === 'loading') return (
    <div className="container mx-auto px-4 py-8 max-w-2xl"><Skeleton className="h-8 w-48 mb-6" /><Skeleton className="h-40 w-full mb-4" /><Skeleton className="h-40 w-full" /></div>
  );

  if (!session) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-2">{t.account.title}</h1>
      <p className="text-muted-foreground mb-6">{t.account.signInRequired}</p>
      <Button onClick={() => signIn()}>{t.account.signIn}</Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">{t.account.title}</h1>
      <div className="space-y-4">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />{t.account.yourAccount}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t.account.email}</span><span className="font-medium">{session.user?.email}</span></div>
            {session.user?.name && <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t.account.name}</span><span className="font-medium">{session.user.name}</span></div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" />{t.account.billingStatus}</CardTitle></CardHeader>
          <CardContent>
            {isPro ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="pro" className="gap-1"><Zap className="h-3 w-3" />{t.account.proActive}</Badge>
                </div>
                {proExpiresAt && <p className="text-sm text-muted-foreground">{t.account.proExpires} {new Date(proExpiresAt).toLocaleDateString()}</p>}
                <p className="text-sm text-muted-foreground">{t.account.proDesc}</p>
                <div className="flex items-center gap-2 text-sm text-green-600">
                  {['proFeature1','proFeature2','proFeature3','proFeature4','proFeature5','proFeature6'].map((k) => (
                    <div key={k} className="flex items-center gap-1"><CheckCircle className="h-3.5 w-3.5" /></div>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={handleUpgrade} disabled={upgrading}>{t.account.manageSubscription}</Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-medium">{t.account.freeAccount}</p>
                <p className="text-sm text-muted-foreground">{t.account.freeDesc}</p>
                <Button variant="pro" className="gap-2" onClick={handleUpgrade} disabled={upgrading}>
                  <Zap className="h-4 w-4" />
                  {upgrading ? t.account.upgrading : t.account.upgradePro}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}