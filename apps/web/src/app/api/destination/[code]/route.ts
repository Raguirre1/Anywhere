import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { scoreDestination } from '@/lib/scoring';
import type { ProfileInput } from '@/types';

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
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

    // Check if user is Pro
    const session = await getServerSession(authOptions);
    const isPro = session?.user?.isPro ?? false;

    // Default profile if no profileId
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
    const allItems = destination.checklistItems;
    const GUEST_LIMIT = 3;

    const checklist = {
      BEFORE: isPro
        ? allItems.filter((i) => i.phase === 'BEFORE')
        : allItems.filter((i) => i.phase === 'BEFORE').slice(0, GUEST_LIMIT),
      ARRIVAL: isPro
        ? allItems.filter((i) => i.phase === 'ARRIVAL')
        : allItems.filter((i) => i.phase === 'ARRIVAL').slice(0, GUEST_LIMIT),
      AVOID: isPro
        ? allItems.filter((i) => i.phase === 'AVOID')
        : allItems.filter((i) => i.phase === 'AVOID').slice(0, GUEST_LIMIT),
    };

    const totalItems = allItems.length;
    const shownItems = isPro
      ? totalItems
      : Math.min(GUEST_LIMIT * 3, totalItems);

    return NextResponse.json({
      scored,
      checklist,
      isMasked: !isPro,
      totalItems,
      shownItems,
    });
  } catch (error) {
    console.error('[GET /api/destination/[code]]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
