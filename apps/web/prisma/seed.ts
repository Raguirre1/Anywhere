import {
  PrismaClient,
  WorkAllowed,
  VisaType,
  RiskLevel,
  ChecklistPhase,
} from '@prisma/client';

const prisma = new PrismaClient();
const D = 'Placeholder – verify with official sources.';

type LegalRuleInput = {
  residenceCountryCode: string;
  durationMaxDays: number;
  workAllowed: WorkAllowed;
  visaType: VisaType;
  notes: string;
  riskOverride?: RiskLevel;
};

type ChecklistInput = {
  phase: ChecklistPhase;
  title: string;
  description: string;
  order: number;
};

async function upsertLegalRules(destinationId: string, rules: LegalRuleInput[]) {
  for (const rule of rules) {
    await prisma.legalRule.upsert({
      where: { destinationId_residenceCountryCode: { destinationId, residenceCountryCode: rule.residenceCountryCode } },
      update: {},
      create: { destinationId, ...rule },
    });
  }
}

async function upsertChecklist(destinationId: string, items: ChecklistInput[]) {
  for (const item of items) {
    const existing = await prisma.checklistItem.findFirst({
      where: { destinationId, phase: item.phase, order: item.order },
    });
    if (!existing) {
      await prisma.checklistItem.create({ data: { destinationId, ...item } });
    }
  }
}

async function main() {
  console.log('Seeding database...');

  // ── Portugal ──────────────────────────────────────────────────────────────
  const pt = await prisma.destination.upsert({
    where: { countryCode: 'PT' },
    update: {},
    create: {
      countryCode: 'PT', countryName: 'Portugal', region: 'Europe',
      tags: ['digital-nomad-visa', 'eu', 'beach', 'affordable', 'english-friendly'],
      baseRisk: RiskLevel.LOW, emoji: '🇵🇹',
      description: 'One of the most popular destinations for remote workers, offering a Digital Nomad Visa, affordable cost of living, and a vibrant expat community.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: pt.id }, update: {},
    create: { destinationId: pt.id, housingMedian: 900, coworkingInternet: 150, insurance: 80, dailyLife: 600, currency: 'EUR' },
  });
  await upsertLegalRules(pt.id, [
    { residenceCountryCode: 'ES', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required for stays up to 90 days. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'FR', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required for stays up to 90 days. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'DE', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required for stays up to 90 days. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'GB', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.DNV, notes: `Post-Brexit, UK citizens need a visa for stays over 90 days. Portugal D8 Digital Nomad Visa allows remote work. Min income ~3,040 EUR/month. ${D}`, riskOverride: RiskLevel.LOW },
  ]);
  await upsertChecklist(pt.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Check visa requirements for your nationality', description: 'Verify if you need a Digital Nomad Visa (D8) or can enter visa-free. EU citizens have freedom of movement.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get a NIF (Portuguese tax number)', description: 'Required for renting, banking, and many services. Obtain at a local tax office (Financas) or via a fiscal representative.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Get international health insurance', description: 'Required for visa applications. Ensure coverage includes Portugal and meets minimum requirements.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Research NHR tax regime', description: 'NHR offers 20% flat tax on Portuguese-source income for 10 years. Consult a tax advisor.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Book accommodation in advance', description: 'Lisbon and Porto are popular — book at least 2-3 months ahead. Consider Airbnb for first month then find long-term rental.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register at the local Junta de Freguesia', description: 'Required for residency registration. Bring passport, proof of address, and NIF.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card', description: 'NOS, MEO, and Vodafone offer good coverage. Prepaid SIMs available at airports and convenience stores.', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Set up coworking space membership', description: 'Lisbon: Second Home, Heden, Cowork Lisboa. Porto: Porto i/o, Cowork Porto.', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register with local health center (Centro de Saude)', description: 'Register for access to public healthcare. Bring NIF and proof of address.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Open a local bank account or activate Wise', description: 'Millennium BCP, Caixa Geral, or digital options. NIF required for most accounts.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Do not work on a tourist visa for extended periods', description: 'Working remotely on a tourist visa for more than 90 days is technically illegal. Apply for D8 visa if staying longer.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid peak summer rental prices', description: 'July-August prices spike significantly. Consider arriving in spring or autumn for better rates.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Do not ignore tax obligations in home country', description: 'Remote work abroad may trigger tax obligations in both countries. Consult a cross-border tax specialist.', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid signing long leases without visiting first', description: 'Rental market is competitive. Visit before committing to a 12-month lease.', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Do not underestimate cost of living in Lisbon', description: 'Lisbon is now one of the more expensive EU capitals. Porto and smaller cities are significantly cheaper.', order: 5 },
  ]);

  // ── Spain ─────────────────────────────────────────────────────────────────
  const es = await prisma.destination.upsert({
    where: { countryCode: 'ES' },
    update: {},
    create: {
      countryCode: 'ES', countryName: 'Spain', region: 'Europe',
      tags: ['digital-nomad-visa', 'eu', 'beach', 'culture', 'food'],
      baseRisk: RiskLevel.LOW, emoji: '🇪🇸',
      description: 'Spain launched its Digital Nomad Visa in 2023. Excellent climate, food, and lifestyle with a growing remote work community.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: es.id }, update: {},
    create: { destinationId: es.id, housingMedian: 1000, coworkingInternet: 160, insurance: 85, dailyLife: 700, currency: 'EUR' },
  });
  await upsertLegalRules(es.id, [
    { residenceCountryCode: 'PT', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required for stays up to 90 days. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'FR', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required for stays up to 90 days. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'DE', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required for stays up to 90 days. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'GB', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.DNV, notes: `Spain Digital Nomad Visa requires remote work proof, income >= 2,160 EUR/month, and health insurance. Valid 1 year, renewable. ${D}`, riskOverride: RiskLevel.LOW },
  ]);
  await upsertChecklist(es.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Apply for Digital Nomad Visa if non-EU', description: 'Spain DNV requires: remote work proof, income >= 2,160 EUR/month, health insurance, clean criminal record.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get a NIE (Numero de Identificacion de Extranjero)', description: 'Required for renting, banking, and tax purposes. Apply at Spanish consulate or upon arrival.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Research Beckham Law tax regime', description: 'New residents may qualify for flat 24% tax rate on Spanish income for 6 years. Consult a gestor.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Arrange international health insurance', description: 'Required for visa. Ensure it covers Spain with minimum 30,000 EUR coverage.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Book accommodation in target city', description: 'Barcelona, Madrid, Valencia, Malaga are popular. Book 2-3 months ahead in peak season.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register at local Ayuntamiento (Padron Municipal)', description: 'Required for residency. Bring proof of address and passport.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Open a Spanish bank account', description: 'BBVA, Santander, or digital banks like N26/Revolut. Some require NIE.', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card', description: 'Movistar, Orange, Vodafone, or budget options like Lowi and Digi.', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Find a coworking space', description: 'Barcelona: Betahaus, Aticco. Madrid: WeWork, Utopicus. Malaga: Malaga TechPark area.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register with local health center', description: 'If eligible for public healthcare, register at your local Centro de Salud.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Do not work on tourist visa beyond 90 days', description: 'Schengen rules apply. Working remotely on tourist visa for extended periods carries legal risk.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid Barcelona in August', description: 'Extremely crowded and expensive. Many locals leave. September-October is ideal.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Do not ignore autonomous community differences', description: 'Tax rules and costs vary significantly between regions (Catalonia vs Andalusia vs Madrid).', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid signing rental contracts without understanding terms', description: 'Spanish rental law is complex. Have a lawyer or gestor review contracts.', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Do not underestimate siesta culture impact on business hours', description: 'Many businesses close 2-5pm. Plan errands and appointments accordingly.', order: 5 },
  ]);

  // ── Italy ─────────────────────────────────────────────────────────────────
  const it = await prisma.destination.upsert({
    where: { countryCode: 'IT' },
    update: {},
    create: {
      countryCode: 'IT', countryName: 'Italy', region: 'Europe',
      tags: ['eu', 'culture', 'food', 'art', 'history'],
      baseRisk: RiskLevel.MEDIUM, emoji: '🇮🇹',
      description: 'Italy offers incredible culture, food, and lifestyle. Bureaucracy can be challenging but the country is working on digital nomad-friendly policies.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: it.id }, update: {},
    create: { destinationId: it.id, housingMedian: 950, coworkingInternet: 170, insurance: 90, dailyLife: 750, currency: 'EUR' },
  });
  await upsertLegalRules(it.id, [
    { residenceCountryCode: 'ES', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required. For stays over 90 days, register at local Comune. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'FR', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required. For stays over 90 days, register at local Comune. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'DE', durationMaxDays: 90, workAllowed: WorkAllowed.YES, visaType: VisaType.NONE, notes: `EU freedom of movement applies. No visa required. For stays over 90 days, register at local Comune. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'GB', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.OTHER, notes: `Italy launched a Digital Nomad Visa in 2024. Requirements: remote work proof, income >= 28,000 EUR/year, health insurance. Bureaucracy can be slow. ${D}`, riskOverride: RiskLevel.MEDIUM },
  ]);
  await upsertChecklist(it.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Research Italian Digital Nomad Visa requirements', description: 'Italy DNV (launched 2024) requires income proof, health insurance, and accommodation proof.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get a Codice Fiscale (Italian tax code)', description: 'Required for almost everything in Italy. Get it at Italian consulate before arrival or at Agenzia delle Entrate.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Arrange comprehensive health insurance', description: 'Italy has excellent public healthcare but access for non-residents is limited. Get private insurance.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Research flat tax regime for new residents', description: 'Italy offers a 100,000 EUR flat tax on foreign income for new residents. Consult a commercialista.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Book accommodation well in advance', description: 'Rome, Milan, Florence are expensive. Consider Bologna, Turin, or southern cities for better value.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register at local Comune (Anagrafe)', description: 'Required for residency. Bring passport, Codice Fiscale, and proof of address.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Open an Italian bank account', description: 'Intesa Sanpaolo, UniCredit, or digital options like Hype or N26. Codice Fiscale required.', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card', description: 'TIM, Vodafone, WindTre, or budget options like Iliad (excellent value).', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Find coworking spaces', description: 'Milan: Talent Garden, Copernico. Rome: Regus, Spaces. Florence: Impact Hub.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Learn basic Italian', description: 'English proficiency is lower than northern Europe. Basic Italian is very helpful for daily life.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Do not underestimate Italian bureaucracy', description: 'Administrative processes are notoriously slow. Start paperwork early and be patient.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid peak tourist season in major cities', description: 'July-August in Rome and Florence is extremely hot and crowded. Spring and autumn are ideal.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Do not rely solely on credit cards', description: 'Many small businesses, especially in southern Italy, are cash-only.', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid working on tourist visa for extended periods', description: 'Schengen rules apply. Apply for proper visa for stays over 90 days.', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Do not ignore regional cost differences', description: 'Milan is one of Europe most expensive cities. Southern Italy (Sicily, Calabria) is significantly cheaper.', order: 5 },
  ]);

  // ── Mexico ────────────────────────────────────────────────────────────────
  const mx = await prisma.destination.upsert({
    where: { countryCode: 'MX' },
    update: {},
    create: {
      countryCode: 'MX', countryName: 'Mexico', region: 'Latin America',
      tags: ['affordable', 'culture', 'food', 'beach', 'time-zone-friendly'],
      baseRisk: RiskLevel.MEDIUM, emoji: '🇲🇽',
      description: 'Mexico is a top choice for remote workers. Excellent food, culture, affordable living, and US-friendly time zones. Some safety considerations apply.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: mx.id }, update: {},
    create: { destinationId: mx.id, housingMedian: 700, coworkingInternet: 100, insurance: 70, dailyLife: 500, currency: 'EUR' },
  });
  await upsertLegalRules(mx.id, [
    { residenceCountryCode: 'ES', durationMaxDays: 180, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `Spanish citizens can stay up to 180 days as tourists. Remote work in a legal grey area. Enforcement is minimal but risk exists. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'FR', durationMaxDays: 180, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `French citizens can stay up to 180 days as tourists. Remote work for foreign employers is in a legal grey area. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'DE', durationMaxDays: 180, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `German citizens can stay up to 180 days as tourists. Remote work for foreign employers is in a legal grey area. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'GB', durationMaxDays: 180, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `UK citizens can stay up to 180 days as tourists. Remote work for foreign employers is in a legal grey area. ${D}`, riskOverride: RiskLevel.MEDIUM },
  ]);
  await upsertChecklist(mx.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Research entry requirements and tourist card (FMM)', description: 'Most nationalities get 180-day tourist permit on arrival. Keep your FMM card safe — you need it to exit.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get comprehensive travel/health insurance', description: 'Mexican public healthcare is limited for foreigners. Get insurance with medical evacuation coverage.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Research safe neighborhoods in target city', description: 'Mexico City: Roma, Condesa, Polanco. Oaxaca: Centro. Merida: Centro. Research current safety situation.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Set up international banking', description: 'Wise or Revolut work well. ATM fees can be high — plan cash withdrawals strategically.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Learn basic Spanish', description: 'English is limited outside tourist areas. Basic Spanish is essential for daily life.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Keep your FMM tourist card safe', description: 'This small paper card is required when leaving Mexico. Losing it results in fines and delays at the border.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card', description: 'Telcel has best coverage nationwide. AT&T and Movistar also available. Buy at airport or OXXO stores.', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Set up local payment methods', description: 'Many places prefer cash (pesos). Get a local debit card or use OXXO for cash payments.', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Find coworking spaces', description: 'CDMX: WeWork, Selina, Homework. Oaxaca: Selina, various indie spaces. Merida: growing coworking scene.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register with your country embassy', description: 'Register for emergency notifications and consular services.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid certain neighborhoods and travel at night', description: 'Research current safety situation for your specific city. Stick to recommended areas, especially at night.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Do not drink tap water', description: 'Tap water is not safe to drink in most of Mexico. Use purified water (garrafones) or bottled water.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid overstaying your tourist permit', description: 'Overstaying the FMM can result in fines and future entry issues. Track your 180-day limit carefully.', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Do not carry large amounts of cash', description: 'Use ATMs in secure locations (banks, malls). Avoid street ATMs, especially at night.', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid flashing expensive equipment in public', description: 'Keep laptops and expensive gear discreet in public spaces. Use a non-obvious bag.', order: 5 },
  ]);

  // ── Thailand ──────────────────────────────────────────────────────────────
  const th = await prisma.destination.upsert({
    where: { countryCode: 'TH' },
    update: {},
    create: {
      countryCode: 'TH', countryName: 'Thailand', region: 'Southeast Asia',
      tags: ['affordable', 'beach', 'food', 'digital-nomad-visa', 'tropical'],
      baseRisk: RiskLevel.LOW, emoji: '🇹🇭',
      description: 'Thailand is a classic digital nomad destination with excellent infrastructure, low costs, beautiful beaches, and a welcoming culture.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: th.id }, update: {},
    create: { destinationId: th.id, housingMedian: 600, coworkingInternet: 80, insurance: 60, dailyLife: 400, currency: 'EUR' },
  });
  await upsertLegalRules(th.id, [
    { residenceCountryCode: 'ES', durationMaxDays: 30, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `Spanish citizens get 30-day visa exemption on arrival. For longer stays, consider Thailand LTR Visa or METV. Remote work for foreign employers is in a grey area. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'FR', durationMaxDays: 30, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `French citizens get 30-day visa exemption on arrival. For longer stays, consider Thailand LTR Visa. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'DE', durationMaxDays: 30, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `German citizens get 30-day visa exemption on arrival. For longer stays, consider Thailand LTR Visa. ${D}`, riskOverride: RiskLevel.LOW },
    { residenceCountryCode: 'GB', durationMaxDays: 30, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `UK citizens get 30-day visa exemption on arrival. For longer stays, consider Thailand LTR Visa (requires income >= 80,000 USD/year). ${D}`, riskOverride: RiskLevel.LOW },
  ]);
  await upsertChecklist(th.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Research Thailand LTR Visa for long-term stays', description: 'LTR Visa offers 10-year stay for remote workers with income >= 80,000 USD/year. Includes work permit.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get comprehensive health insurance', description: 'Required for LTR visa. Thailand has excellent private hospitals but costs can be high without insurance.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Research best cities for your lifestyle', description: 'Chiang Mai: cooler, cheaper, great nomad community. Bangkok: urban, excellent infrastructure. Koh Lanta: beach lifestyle.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Set up international banking', description: 'Wise works well. Bangkok Bank allows foreigners to open accounts with tourist visa. ATMs widely available.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Get vaccinations', description: 'Hepatitis A/B, Typhoid recommended. Check current requirements with your doctor.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card at the airport', description: 'AIS, DTAC, or True Move H. Tourist SIMs available at Suvarnabhumi/Don Mueang airports. Excellent 4G/5G coverage.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Download essential apps', description: 'Grab (transport/food), LINE (messaging), PromptPay (payments), Google Maps with offline maps.', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Find coworking spaces', description: 'Chiang Mai: CAMP, Yellow, Punspace. Bangkok: The Hive, Hubba, WeWork. Koh Lanta: Mango House.', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register with your embassy', description: 'Register for emergency notifications. Keep embassy contact details handy.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a Thai bank account if staying long-term', description: 'Bangkok Bank or Kasikorn Bank. Useful for local payments and reducing ATM fees.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Do not disrespect the monarchy', description: 'Lese-majeste laws are strictly enforced. Avoid any negative comments about the royal family.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid overstaying your visa', description: 'Overstaying results in fines (500 THB/day), detention, and potential ban from Thailand. Track dates carefully.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Do not work for Thai companies without a work permit', description: 'Working for Thai employers without a work permit is illegal. Remote work for foreign employers is a grey area.', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid tap water', description: 'Tap water is not safe to drink. Use bottled water or filtered water dispensers (widely available and cheap).', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid rainy season in certain regions', description: 'Gulf coast (Koh Samui) rainy season: Oct-Dec. Andaman coast (Phuket): May-Oct. Plan accordingly.', order: 5 },
  ]);

  // ── Vietnam ───────────────────────────────────────────────────────────────
  const vn = await prisma.destination.upsert({
    where: { countryCode: 'VN' },
    update: {},
    create: {
      countryCode: 'VN', countryName: 'Vietnam', region: 'Southeast Asia',
      tags: ['affordable', 'food', 'culture', 'fast-internet', 'low-cost'],
      baseRisk: RiskLevel.MEDIUM, emoji: '🇻🇳',
      description: 'Vietnam offers incredibly low costs, amazing food, and fast internet. No official digital nomad visa yet, but popular with remote workers on tourist visas.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: vn.id }, update: {},
    create: { destinationId: vn.id, housingMedian: 450, coworkingInternet: 60, insurance: 50, dailyLife: 350, currency: 'EUR' },
  });
  await upsertLegalRules(vn.id, [
    { residenceCountryCode: 'ES', durationMaxDays: 45, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `Spanish citizens get 45-day e-visa. Remote work for foreign employers is in a legal grey area. No official digital nomad visa exists. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'FR', durationMaxDays: 45, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `French citizens get 45-day e-visa. Remote work for foreign employers is in a legal grey area. No official digital nomad visa exists. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'DE', durationMaxDays: 45, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `German citizens get 45-day e-visa. Remote work for foreign employers is in a legal grey area. No official digital nomad visa exists. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'GB', durationMaxDays: 45, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `UK citizens get 45-day e-visa. Remote work for foreign employers is in a legal grey area. No official digital nomad visa exists. ${D}`, riskOverride: RiskLevel.MEDIUM },
  ]);
  await upsertChecklist(vn.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Apply for Vietnam e-visa before arrival', description: 'Apply at evisa.xuatnhapcanh.gov.vn. 45-day single entry. Multiple entry visas available. Process takes 3 business days.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get comprehensive health insurance', description: 'Vietnam has good private hospitals in major cities but costs can be high. Ensure medical evacuation coverage.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Research best cities for remote work', description: 'Ho Chi Minh City: urban, fast-paced. Hanoi: cultural, cooler. Da Nang: beach + city balance. Hoi An: charming, slower pace.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Set up international banking', description: 'Wise works well for transfers. Vietcombank or Techcombank for local account. ATMs widely available.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Get vaccinations', description: 'Hepatitis A/B, Typhoid, Japanese Encephalitis recommended. Check current requirements with your doctor.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card at the airport', description: 'Viettel, Mobifone, or Vietnamobile. Tourist SIMs available at airports. Excellent 4G coverage and very cheap data.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Download essential apps', description: 'Grab (transport/food), Zalo (messaging), Google Maps, Agoda (accommodation).', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Find coworking spaces', description: 'HCMC: Toong, Dreamplex, Circo. Hanoi: Toong, Cogo. Da Nang: Toong, Enouvo Space.', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Exchange currency or use ATMs', description: 'Vietnamese Dong (VND). ATMs widely available. Avoid airport exchange rates. Vietcombank ATMs have good rates.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register with your embassy', description: 'Register for emergency notifications. Keep embassy contact details handy.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid overstaying your visa', description: 'Overstaying results in fines and potential ban from Vietnam. Track your 45-day limit carefully.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Do not drink tap water', description: 'Tap water is not safe to drink. Use bottled water or filtered water. Ice in reputable restaurants is generally safe.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid motorbike taxis without helmets', description: 'Always wear a helmet on motorbikes. Traffic in HCMC and Hanoi is intense. Consider Grab for safer rides.', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Do not photograph military installations', description: 'Photographing military sites, government buildings, or border areas is prohibited and can result in detention.', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid street food from unhygienic stalls', description: 'Street food is generally excellent but choose busy stalls with high turnover. Avoid raw vegetables washed in tap water.', order: 5 },
  ]);

  // ── Colombia ──────────────────────────────────────────────────────────────
  const co = await prisma.destination.upsert({
    where: { countryCode: 'CO' },
    update: {},
    create: {
      countryCode: 'CO', countryName: 'Colombia', region: 'Latin America',
      tags: ['affordable', 'culture', 'coffee', 'spring-weather', 'growing-nomad-scene'],
      baseRisk: RiskLevel.MEDIUM, emoji: '🇨🇴',
      description: 'Colombia has transformed into a top digital nomad destination. Medellin offers eternal spring weather, affordable living, and a thriving tech scene.',
    },
  });
  await prisma.costModel.upsert({
    where: { destinationId: co.id }, update: {},
    create: { destinationId: co.id, housingMedian: 550, coworkingInternet: 80, insurance: 60, dailyLife: 400, currency: 'EUR' },
  });
  await upsertLegalRules(co.id, [
    { residenceCountryCode: 'ES', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `Spanish citizens can stay up to 90 days as tourists (extendable to 180 days). Remote work for foreign employers is in a legal grey area. Colombia does not have an official digital nomad visa. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'FR', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `French citizens can stay up to 90 days as tourists (extendable to 180 days). Remote work for foreign employers is in a legal grey area. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'DE', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `German citizens can stay up to 90 days as tourists (extendable to 180 days). Remote work for foreign employers is in a legal grey area. ${D}`, riskOverride: RiskLevel.MEDIUM },
    { residenceCountryCode: 'GB', durationMaxDays: 90, workAllowed: WorkAllowed.CONDITIONAL, visaType: VisaType.TOURIST, notes: `UK citizens can stay up to 90 days as tourists (extendable to 180 days). Remote work for foreign employers is in a legal grey area. ${D}`, riskOverride: RiskLevel.MEDIUM },
  ]);
  await upsertChecklist(co.id, [
    { phase: ChecklistPhase.BEFORE, title: 'Research entry requirements', description: 'Most Western nationalities get 90-day tourist visa on arrival, extendable to 180 days. No advance visa required.', order: 1 },
    { phase: ChecklistPhase.BEFORE, title: 'Get comprehensive health insurance', description: 'Colombian public healthcare is limited for foreigners. Get private insurance with medical evacuation coverage.', order: 2 },
    { phase: ChecklistPhase.BEFORE, title: 'Research best cities for remote work', description: 'Medellin: eternal spring, tech hub, great infrastructure. Bogota: capital, altitude (2,600m). Cartagena: beach, hot. Cali: salsa, warm.', order: 3 },
    { phase: ChecklistPhase.BEFORE, title: 'Set up international banking', description: 'Wise works well. Nequi or Bancolombia for local account. ATMs widely available but fees apply.', order: 4 },
    { phase: ChecklistPhase.BEFORE, title: 'Learn basic Spanish', description: 'English is limited outside tourist areas and expat neighborhoods. Basic Spanish is essential for daily life.', order: 5 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a local SIM card', description: 'Claro, Movistar, or Tigo. SIMs available at airports and convenience stores. Good 4G coverage in major cities.', order: 1 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Download essential apps', description: 'InDriver or Cabify (safer than street taxis), Rappi (food delivery), Google Maps, WhatsApp (universal in Colombia).', order: 2 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Find coworking spaces', description: 'Medellin: Selina, Atomhouse, Espacio Coworking. Bogota: WeWork, Selina, La Maquinista.', order: 3 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Register with your embassy', description: 'Register for emergency notifications. Keep embassy contact details handy.', order: 4 },
    { phase: ChecklistPhase.ARRIVAL, title: 'Get a cedula de extranjeria if staying long-term', description: 'Required for opening bank accounts and signing leases for stays over 90 days.', order: 5 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid street taxis — use apps only', description: 'Always use InDriver, Cabify, or Uber. Never hail street taxis due to express kidnapping risk.', order: 1 },
    { phase: ChecklistPhase.AVOID, title: 'Do not display expensive items in public', description: 'Keep phones, laptops, and jewelry discreet. Use a non-obvious bag. Be aware of surroundings.', order: 2 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid certain neighborhoods', description: 'Research safe vs unsafe areas in your city. Medellin: avoid Moravia, parts of Bello at night. Ask locals for current advice.', order: 3 },
    { phase: ChecklistPhase.AVOID, title: 'Do not accept drinks from strangers', description: 'Scopolamine (burundanga) drug-facilitated crime exists. Be cautious with drinks from strangers in bars/clubs.', order: 4 },
    { phase: ChecklistPhase.AVOID, title: 'Avoid altitude sickness in Bogota', description: 'Bogota sits at 2,600m. Take it easy for first 2-3 days. Stay hydrated. Avoid alcohol initially.', order: 5 },
  ]);

  console.log('Seeding complete!');
  console.log('Destinations seeded: PT, ES, IT, MX, TH, VN, CO');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
