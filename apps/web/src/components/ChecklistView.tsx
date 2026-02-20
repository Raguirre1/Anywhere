'use client';
import { useState } from 'react';
import { CheckCircle2, XCircle, Lock, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { MaskedChecklistItem } from '@/types';

interface Props { items: MaskedChecklistItem[]; isMasked: boolean; isPro: boolean; destinationCode: string; profileId?: string; }

const phaseConfig = {
  BEFORE: { icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  ARRIVAL: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  AVOID: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
};

export function ChecklistView({ items, isMasked, isPro, destinationCode, profileId }: Props) {
  const [downloading, setDownloading] = useState(false);
  const { t } = useLanguage();
  const phaseLabels: Record<string, string> = { BEFORE: t.checklist.before, ARRIVAL: t.checklist.arrival, AVOID: t.checklist.avoid };
  const phases = ['BEFORE', 'ARRIVAL', 'AVOID'] as const;
  const byPhase = (phase: string) => items.filter((i) => i.phase === phase);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const url = profileId ? `/api/pdf/${destinationCode}?profileId=${profileId}` : `/api/pdf/${destinationCode}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `anywhere-checklist-${destinationCode}.pdf`;
      a.click();
    } catch { alert('PDF generation failed.'); }
    finally { setDownloading(false); }
  };

  return (
    <div className="space-y-6">
      {isPro && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" className="gap-2" onClick={handleDownload} disabled={downloading}>
            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {downloading ? t.checklist.downloading : t.checklist.downloadPdf}
          </Button>
        </div>
      )}
      {phases.map((phase) => {
        const phaseItems = byPhase(phase);
        if (phaseItems.length === 0) return null;
        const config = phaseConfig[phase];
        const PhaseIcon = config.icon;
        const visibleItems = phaseItems.filter((i) => !i.masked);
        const hiddenCount = phaseItems.filter((i) => i.masked).length;
        return (
          <div key={phase} className={cn('rounded-xl border p-4', config.bg, config.border)}>
            <div className="flex items-center gap-2 mb-3">
              <PhaseIcon className={cn('h-5 w-5', config.color)} />
              <h3 className={cn('font-semibold', config.color)}>{phaseLabels[phase]}</h3>
              <Badge variant="secondary" className="ml-auto text-xs">{phaseItems.length} items</Badge>
            </div>
            <ul className="space-y-2">
              {visibleItems.map((item) => (
                <li key={item.id} className="flex items-start gap-2 text-sm">
                  <PhaseIcon className={cn('h-4 w-4 mt-0.5 flex-shrink-0', config.color)} />
                  <div><span className="font-medium">{item.title}</span>{item.description && <p className="text-muted-foreground text-xs mt-0.5">{item.description}</p>}</div>
                </li>
              ))}
              {hiddenCount > 0 && (
                <li className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Lock className="h-4 w-4" /><span className="italic">{t.checklist.moreItems(hiddenCount)}</span>
                </li>
              )}
            </ul>
          </div>
        );
      })}
      {isMasked && !isPro && (
        <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 p-6 text-center">
          <Lock className="h-8 w-8 text-amber-500 mx-auto mb-2" />
          <h3 className="font-semibold text-amber-900 mb-1">{t.checklist.unlockFull}</h3>
          <p className="text-sm text-amber-700 mb-3">{t.checklist.unlockDesc}</p>
          <Button variant="pro" size="sm" onClick={() => { window.location.href = '/account'; }}>{t.checklist.upgradePro}</Button>
        </div>
      )}
    </div>
  );
}