'use client';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle2, AlertCircle, XCircle, ArrowLeft, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ScoredDestination } from '@/types';

const statusIcon = { GREEN: CheckCircle2, AMBER: AlertCircle, RED: XCircle };
const statusColor = { GREEN: 'text-green-600', AMBER: 'text-amber-600', RED: 'text-red-600' };
const statusBg = { GREEN: 'bg-green-50', AMBER: 'bg-amber-50', RED: 'bg-red-50' };

export default function ComparePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useLanguage();
  const codes = searchParams.get('codes')?.split(',').filter(Boolean) ?? [];
  const profileId = searchParams.get('profileId');
  const [data, setData] = useState<ScoredDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    if (codes.length < 2) { setLoading(false); return; }
    (async () => {
      try {
        const res = await fetch('/api/compare', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codes, profileId }) });
        if (!res.ok) throw new Error('Failed');
        const json = await res.json();
        setData(json.results ?? []); setIsPro(json.isPro ?? false);
      } catch { toast.error(t.compare.failedLoad); }
      finally { setLoading(false); }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!loading && codes.length < 2) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <p className="text-muted-foreground mb-4">{t.compare.noDestinations}</p>
      <Button onClick={() => router.push('/results')}>{t.compare.goToResults}</Button>
    </div>
  );

  const rows = [
    { label: t.compare.legalStatus, render: (d: ScoredDestination) => { const Icon = statusIcon[d.status]; return <div className={cn('flex items-center gap-1.5 font-medium', statusColor[d.status])}><Icon className="h-4 w-4" />{d.status}</div>; } },
    { label: t.compare.workAllowed, render: (d: ScoredDestination) => <span className="text-sm">{d.legalSummary?.workAllowed ?? '—'}</span> },
    { label: t.compare.visaType, render: (d: ScoredDestination) => <Badge variant="secondary" className="text-xs">{d.legalSummary?.visaType ?? '—'}</Badge> },
    { label: t.compare.maxStay, render: (d: ScoredDestination) => <span className="text-sm">{d.legalSummary?.durationMaxDays ?? '—'} {t.compare.days}</span> },
    { label: t.compare.monthlyCost, render: (d: ScoredDestination) => <span className="font-semibold">€{d.monthlyCost.toLocaleString()}</span> },
    { label: t.compare.housing, render: (d: ScoredDestination) => <span className="text-sm">€{d.destination.costModel?.housingMedian ?? '—'}</span> },
    { label: t.compare.coworking, render: (d: ScoredDestination) => <span className="text-sm">€{d.destination.costModel?.coworkingInternet ?? '—'}</span> },
    { label: t.compare.insurance, render: (d: ScoredDestination) => <span className="text-sm">€{d.destination.costModel?.insurance ?? '—'}</span> },
    { label: t.compare.dailyLife, render: (d: ScoredDestination) => <span className="text-sm">€{d.destination.costModel?.dailyLife ?? '—'}</span> },
    { label: t.compare.affordability, render: (d: ScoredDestination) => <Badge variant={d.affordability === 'GREEN' ? 'green' : d.affordability === 'AMBER' ? 'amber' : 'destructive'}>{d.affordability}</Badge> },
    { label: t.compare.region, render: (d: ScoredDestination) => <span className="text-sm">{d.destination.region}</span> },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-1"><ArrowLeft className="h-4 w-4" />{t.compare.goToResults}</Button>
        <div><h1 className="text-2xl font-bold">{t.compare.title}</h1><p className="text-muted-foreground text-sm">{t.compare.subtitle}</p></div>
      </div>
      {loading ? (
        <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="w-40" />{[1,2,3].map((i) => <th key={i} className="p-3"><Skeleton className="h-16 w-full" /></th>)}</tr></thead></table></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="w-40 p-3 text-left text-sm font-medium text-muted-foreground" />
                {data.map((d) => (
                  <th key={d.destination.countryCode} className={cn('p-4 text-center rounded-t-lg', statusBg[d.status])}>
                    <div className="text-3xl mb-1">{d.destination.emoji ?? '🌍'}</div>
                    <div className="font-bold">{d.destination.countryName}</div>
                    <div className={cn('text-xs font-medium mt-1', statusColor[d.status])}>{d.status}</div>
                  </th>
                ))}
                {!isPro && data.length < 3 && (
                  <th className="p-4 text-center">
                    <div className="border-2 border-dashed border-muted rounded-lg p-4">
                      <Zap className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                      <div className="text-xs text-muted-foreground mb-2">{t.compare.addThird}</div>
                      <Button size="sm" variant="pro" onClick={() => router.push('/account')}>{t.compare.upgradePro}</Button>
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-muted/20' : ''}>
                  <td className="p-3 text-sm font-medium text-muted-foreground">{row.label}</td>
                  {data.map((d) => <td key={d.destination.countryCode} className="p-3 text-center">{row.render(d)}</td>)}
                  {!isPro && data.length < 3 && <td />}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}