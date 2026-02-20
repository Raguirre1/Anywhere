import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { scoreDestination } from '@/lib/scoring';
import { generateChecklistPdf } from '@/lib/pdf';
import type { ProfileInput } from '@/types';

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    // PDF export is Pro only
    if (!session?.user?.isPro) {
      return NextResponse.json(
        { error: 'PDF export requires a Pro subscription' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const profileId = searchParams.get('profileId');
    const code = params.code.toUpperCase();

    // Load destination
    const destination = await prisma.destination.findUnique({
      where: { countryCode: code },
      include: {
        costModel: true,
        legalRules: true,
        checklistItems: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!destination) {
      return NextResponse.json({ error: 'Destination not found' }, { status: 404 });
    }

    // Load profile
    let profileInput: ProfileInput = {
      residenceCountry: 'GB',
      workType: 'EMPLOYED',
      incomeBand: 'FROM_2000',
      durationDays: 30,
    };

    if (profileId) {
      const profile = await prisma.profile.findUnique({
        where: { id: profileId },
      });
      if (profile) {
        profileInput = {
          residenceCountry: profile.residenceCountry,
          workType: profile.workType as ProfileInput['workType'],
          incomeBand: profile.incomeBand as ProfileInput['incomeBand'],
          durationDays: profile.durationDays as ProfileInput['durationDays'],
        };
      }
    }

    const scored = scoreDestination(destination, profileInput);

    // Group checklist by phase
    const checklist = {
      BEFORE: destination.checklistItems.filter((i) => i.phase === 'BEFORE'),
      ARRIVAL: destination.checklistItems.filter((i) => i.phase === 'ARRIVAL'),
      AVOID: destination.checklistItems.filter((i) => i.phase === 'AVOID'),
    };

    // Generate PDF
    const pdfBuffer = await generateChecklistPdf({
      profile: profileInput,
      destination,
      legalSummary: scored.legalSummary,
      monthlyCost: scored.monthlyCost,
      costBreakdown: scored.costBreakdown,
      checklist,
      status: scored.status,
      shortReason: scored.shortReason,
    });

    // Return PDF as download
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="anywhere-${code.toLowerCase()}-checklist.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('[GET /api/pdf/[code]]', error);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
