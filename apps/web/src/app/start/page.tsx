'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowRight, Loader2, Globe, Briefcase, DollarSign, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import type { WorkType, IncomeBand } from '@/types';

const COUNTRIES = [
  { code: 'GB', name: '🇬🇧 United Kingdom' }, { code: 'DE', name: '🇩🇪 Germany' },
  { code: 'FR', name: '🇫🇷 France' }, { code: 'ES', name: '🇪🇸 Spain' },
  { code: 'PT', name: '🇵🇹 Portugal' }, { code: 'IT', name: '🇮🇹 Italy' },
  { code: 'NL', name: '🇳🇱 Netherlands' }, { code: 'BE', name: '🇧🇪 Belgium' },
  { code: 'SE', name: '🇸🇪 Sweden' }, { code: 'NO', name: '🇳🇴 Norway' },
  { code: 'CH', name: '🇨🇭 Switzerland' }, { code: 'US', name: '🇺🇸 United States' },
  { code: 'CA', name: '🇨🇦 Canada' }, { code: 'AU', name: '🇦🇺 Australia' },
  { code: 'NZ', name: '🇳🇿 New Zealand' }, { code: 'BR', name: '🇧🇷 Brazil' },
  { code: 'MX', name: '🇲🇽 Mexico' }, { code: 'AR', name: '🇦🇷 Argentina' },
  { code: 'IN', name: '🇮🇳 India' }, { code: 'SG', name: '🇸🇬 Singapore' },
  { code: 'JP', name: '🇯🇵 Japan' }, { code: 'KR', name: '🇰🇷 South Korea' },
  { code: 'ZA', name: '🇿🇦 South Africa' }, { code: 'OTHER', name: '🌍 Other' },
];

interface FormState {
  residenceCountry: string;
  workType: WorkType | '';
  incomeBand: IncomeBand | '';
  durationDays: 30 | 60 | 90 | 0;
}

function OptionButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn(
      'w-full text-left px-4 py-3 rounded-lg border-2 transition-all duration-150 hover:border-primary/50',
      selected ? 'border-primary bg-primary/5 text-primary font-medium' : 'border-border bg-background hover:bg-muted/50'
    )}>
      {children}
    </button>
  );
}

export default function StartPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({ residenceCountry: '', workType: '', incomeBand: '', durationDays: 0 });
  const isValid = form.residenceCountry && form.workType && form.incomeBand && form.durationDays > 0;

  const incomeOptions: { value: IncomeBand; label: string }[] = [
    { value: 'UNDER_2000', label: t.start.under2000 },
    { value: 'FROM_2000', label: t.start.from2000 },
    { value: 'FROM_3500', label: t.start.from3500 },
    { value: 'ABOVE_6000', label: t.start.above6000 },
  ];
  const durationOptions = [
    { value: 30, label: t.start.days30, sublabel: t.start.month1 },
    { value: 60, label: t.start.days60, sublabel: t.start.month2 },
    { value: 90, label: t.start.days90, sublabel: t.start.month3 },
  ];

  const handleSubmit = async () => {
    if (!isValid) { toast.error(t.start.completeFields); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ residenceCountry: form.residenceCountry === 'OTHER' ? 'US' : form.residenceCountry, workType: form.workType, incomeBand: form.incomeBand, durationDays: form.durationDays }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      router.push(`/results?profileId=${data.profileId}`);
    } catch { toast.error(t.start.errorSaving); }
    finally { setLoading(false); }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
          <Globe className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t.start.title}</h1>
        <p className="text-muted-foreground">{t.start.subtitle}</p>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4 text-primary" />{t.start.whereDoYouLive}</CardTitle>
            <CardDescription>{t.start.whereDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <select value={form.residenceCountry} onChange={(e) => setForm({ ...form, residenceCountry: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">{t.start.selectCountry}</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" />{t.start.howDoYouWork}</CardTitle>
            <CardDescription>{t.start.howWorkDesc}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <OptionButton selected={form.workType === 'EMPLOYED'} onClick={() => setForm({ ...form, workType: 'EMPLOYED' })}>
              <div className="font-medium">💼 {t.start.employed}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t.start.employedSub}</div>
            </OptionButton>
            <OptionButton selected={form.workType === 'FREELANCE'} onClick={() => setForm({ ...form, workType: 'FREELANCE' })}>
              <div className="font-medium">🚀 {t.start.freelance}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t.start.freelanceSub}</div>
            </OptionButton>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary" />{t.start.monthlyIncome}</CardTitle>
            <CardDescription>{t.start.incomeDesc}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {incomeOptions.map((opt) => (
              <OptionButton key={opt.value} selected={form.incomeBand === opt.value} onClick={() => setForm({ ...form, incomeBand: opt.value })}>
                <div className="font-medium text-sm">{opt.label}</div>
                <div className="text-xs text-muted-foreground">{t.start.perMonth}</div>
              </OptionButton>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" />{t.start.howLong}</CardTitle>
            <CardDescription>{t.start.durationDesc}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3">
            {durationOptions.map((opt) => (
              <OptionButton key={opt.value} selected={form.durationDays === opt.value} onClick={() => setForm({ ...form, durationDays: opt.value as 30 | 60 | 90 })}>
                <div className="font-medium text-center">{opt.label}</div>
                <div className="text-xs text-muted-foreground text-center">{opt.sublabel}</div>
              </OptionButton>
            ))}
          </CardContent>
        </Card>
        <Button size="lg" className="w-full gap-2" onClick={handleSubmit} disabled={!isValid || loading}>
          {loading ? (<><Loader2 className="h-5 w-5 animate-spin" />{t.start.finding}</>) : (<>{t.start.findDestinations}<ArrowRight className="h-5 w-5" /></>)}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{t.start.noAccount}</p>
      </div>
    </div>
  );
}