'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Filter, SlidersHorizontal, ArrowUpDown, GitCompare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DestinationCard, DestinationCardSkeleton } from '@/components/DestinationCard';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ScoredDestination, ViabilityStatus } from '@/types';

const REGIONS = ['All', 'Europe', 'Southeast Asia', 'Latin America'];
const STATUSES: ViabilityStatus[] = ['GREEN', 'AMBER', 'RED'];

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useLanguage();
  const profileId = searchParams.get('profileId');
  const [results, setResults] = useState<ScoredDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [total, setTotal] = useState(0);
  const [regionFilter, setRegionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<ViabilityStatus[]>([]);
  const [sortBy, setSortBy] = useState<'status' | 'cost'>('status');
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const statusLabels: Record<ViabilityStatus, string> = { GREEN: t.results.lowRisk, AMBER: t.results.moderate, RED: t.results.highRisk };

  const fetchResults = useCallback(async () => {
    if (!profileId) { router.push('/start'); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/results?profileId=${profileId}`);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setResults(data.results ?? []); setIsPro(data.isPro ?? false); setTotal(data.total ?? 0);
    } catch { toast.error(t.results.failedLoad); }
    finally { setLoading(false); }
  }, [profileId, router, t.results.failedLoad]);

  useEffect(() => { fetchResults(); }, [fetchResults]);

  const filteredResults = results
    .filter((r) => regionFilter === 'All' || r.destination.region === regionFilter)
    .filter((r) => statusFilter.length === 0 || statusFilter.includes(r.status))
    .sort((a, b) => {
      if (sortBy === 'cost') return a.monthlyCost - b.monthlyCost;
      const order = { GREEN: 0, AMBER: 1, RED: 2 };
      return order[a.status] - order[b.status];
    });

  const toggleStatusFilter = (status: ViabilityStatus) => {
    setStatusFilter((prev) => prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]);
  };

  const toggleCompare = (code: string) => {
    const maxCompare = isPro ? 3 : 2;
    setSelectedForCompare((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      if (prev.length >= maxCompare) { toast.error(t.results.maxCompare(maxCompare, isPro)); return prev; }
      return [...prev, code];
    });
  };

  const handleCompare = () => {
    if (selectedForCompare.length < 2) { toast.error(t.results.selectAtLeast2); return; }
    router.push(`/compare?codes=${selectedForCompare.join(',')}&profileId=${profileId ?? ''}`);
  };

  const regionLabel = (r: string) => r === 'All' ? t.results.all : r;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t.results.title}</h1>
          <p className="text-muted-foreground text-sm">
            {loading ? t.results.loading : t.results.shown(filteredResults.length, total)}
            {!isPro && !loading && (
              <span className="ml-2 text-amber-600 font-medium">
                · <a href="/account" className="underline">{t.results.upgradeAll(total)}</a>
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedForCompare.length > 0 && (
            <Button variant="default" size="sm" onClick={handleCompare} className="gap-2">
              <GitCompare className="h-4 w-4" />
              {t.results.compareBtn(selectedForCompare.length)}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => router.push('/start')}>{t.results.editProfile}</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-6 p-4 bg-muted/30 rounded-lg">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{t.results.region}</span>
          <div className="flex gap-1">
            {REGIONS.map((region) => (
              <button key={region} onClick={() => setRegionFilter(region)}
                className={cn('px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
                  regionFilter === region ? 'bg-primary text-primary-foreground' : 'bg-background border hover:bg-muted')}>
                {regionLabel(region)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{t.results.risk}</span>
          <div className="flex gap-1">
            {STATUSES.map((status) => (
              <button key={status} onClick={() => toggleStatusFilter(status)}
                className={cn('px-2.5 py-1 rounded-full text-xs font-medium transition-colors border',
                  statusFilter.includes(status)
                    ? status === 'GREEN' ? 'bg-green-100 text-green-700 border-green-300'
                      : status === 'AMBER' ? 'bg-amber-100 text-amber-700 border-amber-300'
                      : 'bg-red-100 text-red-700 border-red-300'
                    : 'bg-background hover:bg-muted')}>
                {statusLabels[status]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{t.results.sort}</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'status' | 'cost')} className="text-xs border rounded px-2 py-1 bg-background">
            <option value="status">{t.results.byRisk}</option>
            <option value="cost">{t.results.byCost}</option>
          </select>
        </div>
      </div>

      {!loading && results.length > 0 && (
        <div className="mb-4 text-sm text-muted-foreground flex items-center gap-2">
          <GitCompare className="h-4 w-4" />
          {t.results.compareHint(isPro ? 3 : 2)}
          {!isPro && <Badge variant="amber" className="text-xs">{t.results.proUpTo3}</Badge>}
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <DestinationCardSkeleton key={i} />)}
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">{t.results.noMatch}</p>
          <Button variant="outline" onClick={() => { setRegionFilter('All'); setStatusFilter([]); }}>{t.results.clearFilters}</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResults.map((scored) => (
            <DestinationCard key={scored.destination.id} scored={scored} profileId={profileId ?? undefined}
              isSelected={selectedForCompare.includes(scored.destination.countryCode)}
              onSelect={toggleCompare} showSelectButton />
          ))}
        </div>
      )}

      {!isPro && !loading && (
        <div className="mt-8 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 p-8 text-center">
          <h3 className="text-lg font-bold text-amber-900 mb-2">{t.results.upgradeTitle(total)}</h3>
          <p className="text-amber-700 mb-4 text-sm">{t.results.upgradeDesc}</p>
          <Button variant="pro" onClick={() => router.push('/account')}>{t.results.upgradeCta}</Button>
        </div>
      )}
    </div>
  );
}