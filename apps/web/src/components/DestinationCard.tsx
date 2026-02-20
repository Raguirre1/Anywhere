'use client';
import Link from 'next/link';
import { MapPin, DollarSign, CheckCircle2, XCircle, AlertCircle, GitCompare } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ScoredDestination } from '@/types';

const statusConfig = {
  GREEN: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', badge: 'green' as const },
  AMBER: { icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', badge: 'amber' as const },
  RED: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', badge: 'destructive' as const },
};
interface Props { scored: ScoredDestination; profileId?: string; isSelected?: boolean; onSelect?: (code: string) => void; showSelectButton?: boolean; }

export function DestinationCard({ scored, profileId, isSelected, onSelect, showSelectButton }: Props) {
  const { destination, status, shortReason, monthlyCost, affordability } = scored;
  const config = statusConfig[status];
  const StatusIcon = config.icon;
  const { t } = useLanguage();
  const detailUrl = profileId ? `/destinations/${destination.countryCode}?profileId=${profileId}` : `/destinations/${destination.countryCode}`;
  return (
    <Card className={cn('relative overflow-hidden transition-all hover:shadow-md', isSelected && 'ring-2 ring-primary')}>
      <div className={cn('absolute top-0 left-0 right-0 h-1', status === 'GREEN' ? 'bg-green-500' : status === 'AMBER' ? 'bg-amber-500' : 'bg-red-500')} />
      <CardContent className="pt-5 pb-3">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{destination.emoji ?? '🌍'}</span>
            <div>
              <h3 className="font-semibold text-base">{destination.countryName}</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{destination.region}</div>
            </div>
          </div>
          <div className={cn('flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium', config.bg, config.color)}>
            <StatusIcon className="h-3.5 w-3.5" />{status}
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{shortReason}</p>
        <div className={cn('rounded-lg p-3 mb-3', config.bg, config.border, 'border')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm font-semibold">
              <DollarSign className="h-4 w-4" />€{monthlyCost.toLocaleString()}{t.card.perMonth}
            </div>
            <Badge variant={affordability === 'GREEN' ? 'green' : affordability === 'AMBER' ? 'amber' : 'destructive'} className="text-xs">
              {affordability === 'GREEN' ? '✓' : affordability === 'AMBER' ? '~' : '✗'}
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
          <div className="flex justify-between"><span>{t.card.housing}</span><span className="font-medium">€{destination.costModel?.housingMedian ?? '—'}</span></div>
          <div className="flex justify-between"><span>{t.card.coworking}</span><span className="font-medium">€{destination.costModel?.coworkingInternet ?? '—'}</span></div>
          <div className="flex justify-between"><span>{t.card.insurance}</span><span className="font-medium">€{destination.costModel?.insurance ?? '—'}</span></div>
          <div className="flex justify-between"><span>{t.card.dailyLife}</span><span className="font-medium">€{destination.costModel?.dailyLife ?? '—'}</span></div>
        </div>
      </CardContent>
      <CardFooter className="pt-0 pb-4 gap-2">
        {showSelectButton && onSelect && (
          <Button variant={isSelected ? 'default' : 'outline'} size="sm" className="gap-1.5" onClick={() => onSelect(destination.countryCode)}>
            <GitCompare className="h-3.5 w-3.5" />{isSelected ? t.card.selected : t.card.compare}
          </Button>
        )}
        <Link href={detailUrl} className="flex-1">
          <Button variant="ghost" size="sm" className="w-full">{t.card.viewDetails}</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

export function DestinationCardSkeleton() {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2"><Skeleton className="h-8 w-8 rounded" /><div><Skeleton className="h-4 w-24 mb-1" /><Skeleton className="h-3 w-16" /></div></div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full mb-1" /><Skeleton className="h-4 w-3/4 mb-3" />
        <Skeleton className="h-12 w-full rounded-lg mb-3" />
        <div className="grid grid-cols-2 gap-1.5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}</div>
      </CardContent>
      <CardFooter className="pt-0 pb-4 gap-2"><Skeleton className="h-8 w-24" /><Skeleton className="h-8 flex-1" /></CardFooter>
    </Card>
  );
}