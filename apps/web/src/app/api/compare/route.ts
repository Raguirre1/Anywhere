import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { scoreDestination } from '@/lib/scoring';
import type { ProfileInput } from '@/types';

const compareSchema = z.object({
  codes: z.array(z.string().length(2)).min(2).max(3),
  profileId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = compareSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const isPro = session?.user?.isPro ?? false;

    // Guests can only compare 2 destinations
    if (!isPro && parsed.data.codes.length > 2) {
      return NextResponse.json(
        { error: 'Upgrade to Pro to compare up to 3 destinations' },
        { status: 403 }
      );
    }

    // Load profile
    let profileInput: ProfileInput = {
      residenceCountry: 'GB',
      workType: 'EMPLOYED',
      incomeBand: 'FROM_2000',
      durationDays: 30,
    };

    if (parsed.data.profileId) {
      const profile = await prisma.profile.findUnique({
        where: { id: parsed.data.profileId },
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

    // Load destinations
    const destinations = await prisma.destination.findMany({
      where: {
        countryCode: { in: parsed.data.codes.map((c) => c.toUpperCase()) },
      },
      include: {
        costModel: true,
        legalRules: true,
      },
    });

    const scored = destinations.map((dest) => scoreDestination(dest, profileInput));

    // Sort by requested order
    const orderedScored = parsed.data.codes.map((code) =>
      scored.find((s) => s.destination.countryCode === code.toUpperCase())
    ).filter(Boolean);

    return NextResponse.json({
      destinations: orderedScored,
      profile: profileInput,
      isPro,
    });
  } catch (error) {
    console.error('[POST /api/compare]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
