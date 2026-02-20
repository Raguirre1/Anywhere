'use client';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, MapPin, Shield, DollarSign, AlertTriangle, CheckCircle, XCircle, Info, BookmarkPlus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChecklistView } from '@/components/ChecklistView';
import { cn, formatCurrency, getStatusColor, getWorkAllowedLabel, getVisaTypeLabel } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ScoredDestination, MaskedChecklistItem } from '@/types';

interface RawChecklist {
  BEFORE: Array<{ id: string; title: string; description?: string | null; order: number; masked?: boolean }>;
  ARRIVAL: Array<{ id: string; title: string; description?: string | null; order: number; masked?: boolean }>;
  AVOID: Array<{ id: string; title: string; description?: string | null; order: number; masked?: boolean }>;
}

interface DestinationDetailData extends ScoredDestination {
  checklist: RawChecklist;
  isMasked: boolean;
  totalChecklistItems: number;
  shownChecklistItems: number;
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'GREEN') return <CheckCircle className="h-6 w-6 text-green-600" />;
  if (status === 'AMBER') return <AlertTriangle className="h-6 w-6 text-amber-600" />;
  return <XCircle className="h-6 w-6 text-red-600" />;
}

function flattenChecklist(raw: RawChecklist): ChecklistItem[] {
  const result: ChecklistItem[] = [];
  (['BEFORE', 'ARRIVAL', 'AVOID'] as const).forEach((phase) => {
    (raw[phase] ?? []).forEach((item) => {
      result.push({ ...item, phase, masked: item.masked ?? false } as MaskedChecklistItem);
    });
  });
  return result;
}

export default function DestinationDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useLanguage();
  const code = (params.code as string).toUpperCase();
  const profileId = searchParams.get('profileId');
  const [data, setData] = useState<DestinationDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const url = `/api/destination/${code}${profileId ? `?profileId=${profileId}` : ''}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Not found');
        const json = await res.json();
        setData(json.destination); setIsPro(json.isPro ?? false);
      } catch { toast.error(t.detail.failedLoad); router.push('/results'); }
      finally { setLoading(false); }
    })();
  }, [code, profileId, router, t.detail.failedLoad]);

  const handleSavePlan = async () => {
    if (!isPro) { toast.error('Pro required'); return; }
    if (!profileId) { toast.error(t.detail.noProfile); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/plans', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ destinationCode: code, profileId }) });
      if (!res.ok) throw new Error('Failed');
      toast.success('Plan saved!');
    } catch { toast.error('Failed to save plan.'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="container mx-auto px-4 py-8">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-48 bg-muted rounded" />
        <div className="h-32 bg-muted rounded-xl" />
        <div className="grid md:grid-cols-2 gap-6"><div className="h-48 bg-muted rounded-xl" /><div className="h-48 bg-muted rounded-xl" /></div>
        <div className="h-96 bg-muted rounded-xl" />
      </div>
    </div>
  );

  if (!data) return null;
  const { destination, status, shortReason, legalSummary, monthlyCost, costBreakdown, affordability } = data;
  const checklistItems = flattenChecklist(data.checklist);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button variant="ghost" size="sm" className="mb-6 gap-2" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" />{t.detail.backToResults}
      </Button>

      <div className="rounded-xl border bg-gradient-to-br from-blue-50 to-indigo-50 p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{destination.emoji ?? '🌍'}</span>
            <div>
              <h1 className="text-3xl font-bold">{destination.countryName}</h1>
              <div className="flex items-center gap-2 text-muted-foreground mt-1">
                <MapPin className="h-4 w-4" /><span>{destination.region}</span><span>·</span>
                <div className="flex gap-1">{destination.tags.map((tag) => <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>)}</div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className={cn('flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold', getStatusColor(status))}>
              <StatusIcon status={status} />
              {status === 'GREEN' ? t.detail.green : status === 'AMBER' ? t.detail.amber : t.detail.red}
            </div>
            <p className="text-sm text-muted-foreground text-right max-w-xs">{shortReason}</p>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          {isPro && (
            <Button variant="outline" size="sm" onClick={handleSavePlan} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookmarkPlus className="h-4 w-4" />}
              Save Plan
            </Button>
          )}
          {!isPro && <Button variant="pro" size="sm" onClick={() => router.push('/account')}>{t.nav?.upgradePro ?? 'Upgrade to Pro'}</Button>}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-blue-600" />{t.detail.legalSummary}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {legalSummary ? (
              <>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">{t.detail.workStatus}</span>
                  <span className={cn('text-sm font-semibold', legalSummary.workAllowed === 'YES' ? 'text-green-600' : legalSummary.workAllowed === 'CONDITIONAL' ? 'text-amber-600' : 'text-red-600')}>
                    {getWorkAllowedLabel(legalSummary.workAllowed)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">{t.detail.visaRequired}</span>
                  <span className="text-sm font-medium">{getVisaTypeLabel(legalSummary.visaType)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">{t.detail.maxStay}</span>
                  <span className="text-sm font-medium">{legalSummary.durationMaxDays} {t.detail.days}</span>
                </div>
                {legalSummary.notes && (
                  <div className="flex gap-2 pt-1"><Info className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" /><p className="text-xs text-muted-foreground leading-relaxed">{legalSummary.notes}</p></div>
                )}
              </>
            ) : (
              <div className="flex gap-2 text-amber-700 bg-amber-50 rounded-lg p-3">
                <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <p className="text-sm">No legal rule data for your nationality. Verify with official sources.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-green-600" />{t.detail.monthlyCost}</CardTitle></CardHeader>
          <CardContent>
            {costBreakdown ? (
              <div className="space-y-2">
                {[
                  { label: `🏠 ${t.card.housing}`, value: costBreakdown.housing },
                  { label: `💻 ${t.card.coworking}`, value: costBreakdown.coworking },
                  { label: `🏥 ${t.card.insurance}`, value: costBreakdown.insurance },
                  { label: `🍽️ ${t.card.dailyLife}`, value: costBreakdown.dailyLife },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-1.5 border-b last:border-0">
                    <span className="text-sm text-muted-foreground">{label}</span>
                    <span className="text-sm font-medium">{formatCurrency(value)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2 font-bold">
                  <span>{t.card.total}</span><span className="text-lg">{formatCurrency(monthlyCost)}</span>
                </div>
                {affordability && (
                  <div className={cn('text-center text-xs font-medium py-1.5 rounded-md',
                    affordability === 'GREEN' ? 'bg-green-50 text-green-700' : affordability === 'AMBER' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700')}>
                    {affordability === 'GREEN' ? '✅' : affordability === 'AMBER' ? '⚠️' : '❌'} {affordability}
                  </div>
                )}
              </div>
            ) : <p className="text-sm text-muted-foreground">Cost data not available.</p>}
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 flex gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
        <Info className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800"><strong>Placeholder data:</strong> All legal and cost information is for illustrative purposes only. Always verify with official government sources and qualified professionals.</p>
      </div>

      <ChecklistView items={checklistItems} isMasked={data.isMasked} isPro={isPro} destinationCode={code} profileId={profileId ?? undefined} />
    </div>
  );
}