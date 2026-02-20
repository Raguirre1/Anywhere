'use client';

import Link from 'next/link';
import { Globe, MapPin, Shield, DollarSign, FileText, ArrowRight, CheckCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';

const destinations = [
  { emoji: '🇵🇹', name: 'Portugal', status: 'GREEN', cost: '€1,730' },
  { emoji: '🇹🇭', name: 'Thailand', status: 'GREEN', cost: '€1,140' },
  { emoji: '🇲🇽', name: 'Mexico', status: 'AMBER', cost: '€1,370' },
  { emoji: '🇻🇳', name: 'Vietnam', status: 'AMBER', cost: '€910' },
  { emoji: '🇪🇸', name: 'Spain', status: 'GREEN', cost: '€1,945' },
  { emoji: '🇨🇴', name: 'Colombia', status: 'AMBER', cost: '€1,090' },
];

const statusColors: Record<string, string> = {
  GREEN: 'bg-green-100 text-green-700 border-green-200',
  AMBER: 'bg-amber-100 text-amber-700 border-amber-200',
  RED: 'bg-red-100 text-red-700 border-red-200',
};

export default function LandingPage() {
  const { t } = useLanguage();
  const features = [
    { icon: Shield, title: t.landing.legalRisk, description: t.landing.legalRiskDesc, color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: DollarSign, title: t.landing.costEstimates, description: t.landing.costEstimatesDesc, color: 'text-green-600', bg: 'bg-green-50' },
    { icon: MapPin, title: t.landing.smartMatching, description: t.landing.smartMatchingDesc, color: 'text-purple-600', bg: 'bg-purple-50' },
    { icon: FileText, title: t.landing.actionChecklists, description: t.landing.actionChecklistsDesc, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];
  const steps = [
    { step: '1', title: t.landing.step1Title, desc: t.landing.step1Desc },
    { step: '2', title: t.landing.step2Title, desc: t.landing.step2Desc },
    { step: '3', title: t.landing.step3Title, desc: t.landing.step3Desc },
  ];
  const freeFeatures = [t.landing.freeFeature1, t.landing.freeFeature2, t.landing.freeFeature3, t.landing.freeFeature4];
  const proFeatures = [t.landing.proFeature1, t.landing.proFeature2, t.landing.proFeature3, t.landing.proFeature4, t.landing.proFeature5, t.landing.proFeature6];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-20 md:py-32">
        <div className="container mx-auto px-4 text-center relative">
          <Badge variant="secondary" className="mb-4 gap-1.5 px-3 py-1">
            <Globe className="h-3.5 w-3.5" />
            {t.landing.badge}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 bg-clip-text text-transparent">
            {t.landing.heroTitle1}<br />
            <span className="text-gray-900">{t.landing.heroTitle2}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">{t.landing.heroSubtitle}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/start"><Button size="xl" className="gap-2 shadow-lg">{t.landing.ctaFind}<ArrowRight className="h-5 w-5" /></Button></Link>
            <Link href="/results"><Button size="xl" variant="outline" className="gap-2">{t.landing.ctaBrowse}</Button></Link>
          </div>
          <p className="text-sm text-muted-foreground mt-4">{t.landing.freeToStart}</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">{t.landing.popularTitle}</h2>
            <p className="text-muted-foreground">{t.landing.popularSubtitle}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            {destinations.map((dest) => (
              <Card key={dest.name} className="text-center hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-4 pb-3 px-3">
                  <div className="text-3xl mb-2">{dest.emoji}</div>
                  <div className="font-semibold text-sm mb-1">{dest.name}</div>
                  <div className={`text-xs px-2 py-0.5 rounded-full border inline-block mb-1 ${statusColors[dest.status]}`}>{dest.status}</div>
                  <div className="text-xs text-muted-foreground">{dest.cost}{t.landing.perMonth}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center">
            <Link href="/start"><Button variant="outline" className="gap-2">{t.landing.getPersonalized}<ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">{t.landing.featuresTitle}</h2>
            <p className="text-muted-foreground">{t.landing.featuresSubtitle}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="border-0 shadow-sm">
                <CardContent className="pt-6">
                  <div className={`inline-flex p-3 rounded-lg ${feature.bg} mb-4`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10"><h2 className="text-3xl font-bold mb-3">{t.landing.howTitle}</h2></div>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {steps.map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-xl flex items-center justify-center mx-auto mb-4">{item.step}</div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            <Card className="bg-white/10 border-white/20 text-white">
              <CardContent className="pt-6">
                <h3 className="text-xl font-bold mb-1">{t.landing.freePlan}</h3>
                <div className="text-3xl font-bold mb-4">€0</div>
                <ul className="space-y-2 mb-6">
                  {freeFeatures.map((item) => (<li key={item} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 text-green-300 flex-shrink-0" />{item}</li>))}
                </ul>
                <Link href="/start"><Button variant="outline" className="w-full border-white text-white hover:bg-white hover:text-blue-700">{t.landing.getStartedFree}</Button></Link>
              </CardContent>
            </Card>
            <Card className="bg-white text-gray-900 shadow-xl">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold">{t.landing.proPlan}</h3>
                  <Badge variant="pro" className="gap-1"><Zap className="h-3 w-3" />{t.landing.popular}</Badge>
                </div>
                <div className="text-3xl font-bold mb-4">€9<span className="text-lg font-normal text-muted-foreground">{t.landing.perMonth}</span></div>
                <ul className="space-y-2 mb-6">
                  {proFeatures.map((item) => (<li key={item} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />{item}</li>))}
                </ul>
                <Link href="/account"><Button variant="pro" className="w-full gap-2"><Zap className="h-4 w-4" />{t.landing.upgradePro}</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-8 bg-amber-50 border-t border-amber-200">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-amber-800">{t.landing.disclaimer}</p>
        </div>
      </section>
    </div>
  );
}