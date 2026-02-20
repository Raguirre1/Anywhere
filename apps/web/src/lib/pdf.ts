import PDFDocument from 'pdfkit';
import type { ProfileInput } from '@/types';
import type { Destination, CostModel, ChecklistItem, LegalRule } from '@prisma/client';

export interface PdfData {
  profile: ProfileInput;
  destination: Destination & { costModel: CostModel | null };
  legalSummary: {
    workAllowed: string;
    visaType: string;
    durationMaxDays: number;
    notes: string;
  } | null;
  monthlyCost: number;
  costBreakdown: {
    housing: number;
    coworking: number;
    insurance: number;
    dailyLife: number;
    total: number;
    currency: string;
  } | null;
  checklist: {
    BEFORE: ChecklistItem[];
    ARRIVAL: ChecklistItem[];
    AVOID: ChecklistItem[];
  };
  status: string;
  shortReason: string;
}

const COLORS = {
  primary: '#1e40af',
  green: '#16a34a',
  amber: '#d97706',
  red: '#dc2626',
  gray: '#6b7280',
  lightGray: '#f3f4f6',
  dark: '#111827',
};

function getStatusColor(status: string): string {
  switch (status) {
    case 'GREEN': return COLORS.green;
    case 'AMBER': return COLORS.amber;
    case 'RED': return COLORS.red;
    default: return COLORS.gray;
  }
}

function formatIncomeBand(band: string): string {
  switch (band) {
    case 'UNDER_2000': return 'Under €2,000/mo';
    case 'FROM_2000': return '€2,000 – €3,500/mo';
    case 'FROM_3500': return '€3,500 – €6,000/mo';
    case 'ABOVE_6000': return 'Over €6,000/mo';
    default: return band;
  }
}

export function generateChecklistPdf(data: PdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 60, right: 60 },
      info: {
        Title: `ANYWHERE – ${data.destination.countryName} Checklist`,
        Author: 'ANYWHERE App',
        Subject: 'Remote Work Destination Checklist',
      },
    });

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width - 120; // margins

    // ── Header ──────────────────────────────────────────────────────────────
    doc
      .fillColor(COLORS.primary)
      .fontSize(28)
      .font('Helvetica-Bold')
      .text('ANYWHERE', 60, 50);

    doc
      .fillColor(COLORS.gray)
      .fontSize(11)
      .font('Helvetica')
      .text('Remote Work Destination Report', 60, 85);

    doc
      .moveTo(60, 105)
      .lineTo(doc.page.width - 60, 105)
      .strokeColor(COLORS.primary)
      .lineWidth(2)
      .stroke();

    // ── Destination Title ────────────────────────────────────────────────────
    doc.moveDown(1.5);
    const statusColor = getStatusColor(data.status);

    doc
      .fillColor(COLORS.dark)
      .fontSize(22)
      .font('Helvetica-Bold')
      .text(`${data.destination.emoji ?? ''} ${data.destination.countryName}`, 60);

    doc
      .fillColor(statusColor)
      .fontSize(13)
      .font('Helvetica-Bold')
      .text(`Status: ${data.status}`, 60);

    doc
      .fillColor(COLORS.gray)
      .fontSize(10)
      .font('Helvetica')
      .text(data.shortReason, 60);

    doc.moveDown(0.5);

    // ── Profile Summary ──────────────────────────────────────────────────────
    doc
      .fillColor(COLORS.primary)
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Your Profile', 60);

    doc.moveDown(0.3);

    const profileRows = [
      ['Residence Country', data.profile.residenceCountry],
      ['Work Type', data.profile.workType === 'EMPLOYED' ? 'Employed (Remote)' : 'Freelancer / Self-employed'],
      ['Income Band', formatIncomeBand(data.profile.incomeBand)],
      ['Duration', `${data.profile.durationDays} days`],
    ];

    profileRows.forEach(([label, value]) => {
      doc
        .fillColor(COLORS.gray)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text(`${label}: `, 60, doc.y, { continued: true })
        .fillColor(COLORS.dark)
        .font('Helvetica')
        .text(value);
    });

    doc.moveDown(0.8);

    // ── Legal Summary ────────────────────────────────────────────────────────
    doc
      .fillColor(COLORS.primary)
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Legal Summary', 60);

    doc.moveDown(0.3);

    if (data.legalSummary) {
      const legalRows = [
        ['Work Allowed', data.legalSummary.workAllowed],
        ['Visa Type', data.legalSummary.visaType],
        ['Max Stay', `${data.legalSummary.durationMaxDays} days`],
      ];

      legalRows.forEach(([label, value]) => {
        doc
          .fillColor(COLORS.gray)
          .fontSize(10)
          .font('Helvetica-Bold')
          .text(`${label}: `, 60, doc.y, { continued: true })
          .fillColor(COLORS.dark)
          .font('Helvetica')
          .text(value);
      });

      doc.moveDown(0.3);
      doc
        .fillColor(COLORS.gray)
        .fontSize(9)
        .font('Helvetica-Oblique')
        .text(data.legalSummary.notes, 60, doc.y, { width: pageWidth });
    } else {
      doc
        .fillColor(COLORS.amber)
        .fontSize(10)
        .text('No legal rule data available. Verify with official sources.', 60);
    }

    doc.moveDown(0.8);

    // ── Cost Breakdown ───────────────────────────────────────────────────────
    doc
      .fillColor(COLORS.primary)
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Monthly Cost Breakdown', 60);

    doc.moveDown(0.3);

    if (data.costBreakdown) {
      const costRows = [
        ['Housing', data.costBreakdown.housing],
        ['Coworking & Internet', data.costBreakdown.coworking],
        ['Health Insurance', data.costBreakdown.insurance],
        ['Daily Life (food, transport, misc)', data.costBreakdown.dailyLife],
      ];

      costRows.forEach(([label, amount]) => {
        doc
          .fillColor(COLORS.gray)
          .fontSize(10)
          .font('Helvetica')
          .text(`${label}`, 60, doc.y, { continued: true, width: pageWidth - 100 })
          .fillColor(COLORS.dark)
          .font('Helvetica-Bold')
          .text(`€${(amount as number).toLocaleString()}`, { align: 'right' });
      });

      doc
        .moveTo(60, doc.y + 3)
        .lineTo(doc.page.width - 60, doc.y + 3)
        .strokeColor(COLORS.gray)
        .lineWidth(0.5)
        .stroke();

      doc.moveDown(0.5);

      doc
        .fillColor(COLORS.dark)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('Total Monthly Estimate', 60, doc.y, { continued: true, width: pageWidth - 100 })
        .fillColor(COLORS.primary)
        .text(`€${data.costBreakdown.total.toLocaleString()}`, { align: 'right' });
    }

    doc.moveDown(1);

    // ── Checklist ────────────────────────────────────────────────────────────
    const phases: Array<{ key: 'BEFORE' | 'ARRIVAL' | 'AVOID'; label: string; color: string }> = [
      { key: 'BEFORE', label: 'Before You Go', color: COLORS.primary },
      { key: 'ARRIVAL', label: 'On Arrival', color: COLORS.green },
      { key: 'AVOID', label: 'Things to Avoid', color: COLORS.red },
    ];

    phases.forEach(({ key, label, color }) => {
      const items = data.checklist[key];
      if (!items || items.length === 0) return;

      // Check if we need a new page
      if (doc.y > doc.page.height - 150) {
        doc.addPage();
      }

      doc
        .fillColor(color)
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(label, 60);

      doc.moveDown(0.3);

      items.forEach((item, index) => {
        if (doc.y > doc.page.height - 100) {
          doc.addPage();
        }

        doc
          .fillColor(COLORS.dark)
          .fontSize(10)
          .font('Helvetica-Bold')
          .text(`${index + 1}. ${item.title}`, 60, doc.y, { width: pageWidth });

        if (item.description) {
          doc
            .fillColor(COLORS.gray)
            .fontSize(9)
            .font('Helvetica')
            .text(item.description, 75, doc.y, { width: pageWidth - 15 });
        }

        doc.moveDown(0.4);
      });

      doc.moveDown(0.5);
    });

    // ── Footer ───────────────────────────────────────────────────────────────
    const footerY = doc.page.height - 50;
    doc
      .moveTo(60, footerY - 10)
      .lineTo(doc.page.width - 60, footerY - 10)
      .strokeColor(COLORS.lightGray)
      .lineWidth(1)
      .stroke();

    doc
      .fillColor(COLORS.gray)
      .fontSize(8)
      .font('Helvetica')
      .text(
        'Generated by ANYWHERE App. All information is for guidance only. Verify with official sources before making decisions.',
        60,
        footerY,
        { width: pageWidth, align: 'center' }
      );

    doc.end();
  });
}
