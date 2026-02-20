'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { BookMarked, ExternalLink, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/LanguageContext';

interface Plan { id: string; createdAt: string; destination: { countryCode: string; countryName: string; emoji?: string }; profileSnapshot: Record<string, unknown>; }

export default function PlansPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useLanguage();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const isPro = session?.user?.isPro ?? false;

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/'); return; }
    if (status !== 'authenticated') return;
    (async () => {
      try {
        const res = await fetch('/api/plans');
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        setPlans(data.plans ?? []);
      } catch { toast.error(t.plans.failedLoad); }
      finally { setLoading(false); }
    })();
  }, [status, router, t.plans.failedLoad]);

  if (status === 'loading' || loading) return (
    <div className="container mx-auto px-4 py-8"><Skeleton className="h-8 w-48 mb-6" /><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3].map((i) => <Skeleton key={i} className="h-40" />)}</div></div>
  );

  if (!isPro) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <Zap className="h-12 w-12 text-amber-500 mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-2">{t.plans.proRequired}</h1>
      <p className="text-muted-foreground mb-6">{t.plans.proDesc}</p>
      <Button variant="pro" onClick={() => router.push('/account')}>{t.plans.upgradePro}</Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <BookMarked className="h-6 w-6 text-primary" />
        <div><h1 className="text-2xl font-bold">{t.plans.title}</h1><p className="text-muted-foreground text-sm">{t.plans.subtitle}</p></div>
      </div>
      {plans.length === 0 ? (
        <div className="text-center py-16">
          <BookMarked className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">{t.plans.noPlans}</p>
          <Button onClick={() => router.push('/start')}>{t.plans.startExploring}</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><span className="text-2xl">{plan.destination.emoji ?? '🌍'}</span>{plan.destination.countryName}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">{t.plans.savedOn} {new Date(plan.createdAt).toLocaleDateString()}</p>
                <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => router.push(`/destinations/${plan.destination.countryCode}`)}>
                  <ExternalLink className="h-3.5 w-3.5" />{t.plans.viewDestination}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}