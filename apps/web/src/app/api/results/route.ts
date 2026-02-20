import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { scoreDestination, sortScoredDestinations } from '@/lib/scoring';
import type { ProfileInput } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const profileId = searchParams.get('profileId');

    if (!profileId) {
      return NextResponse.json({ error: 'profileId is required' }, { status: 400 });
    }

    // Load profile
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Check if user is Pro
    const session = await getServerSession(authOptions);
    const isPro = session?.user?.isPro ?? false;

    // Load all destinations with relations
    const destinations = await prisma.destination.findMany({
      include: {
        costModel: true,
        legalRules: true,
      },
    });

    // Score all destinations
    const profileInput: ProfileInput = {
      residenceCountry: profile.residenceCountry,
      workType: profile.workType as ProfileInput['workType'],
      incomeBand: profile.incomeBand as ProfileInput['incomeBand'],
      durationDays: profile.durationDays as ProfileInput['durationDays'],
    };

    const scored = destinations.map((dest) => scoreDestination(dest, profileInput));
    const sorted = sortScoredDestinations(scored);

    // Limit results for guests
    const results = isPro ? sorted : sorted.slice(0, 3);

    return NextResponse.json({
      results,
      profileId,
      isPro,
      total: sorted.length,
    });
  } catch (error) {
    console.error('[GET /api/results]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
