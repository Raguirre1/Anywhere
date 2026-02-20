import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const profileSchema = z.object({
  residenceCountry: z.string().length(2, 'Must be a 2-letter country code').toUpperCase(),
  workType: z.enum(['EMPLOYED', 'FREELANCE']),
  incomeBand: z.enum(['UNDER_2000', 'FROM_2000', 'FROM_3500', 'ABOVE_6000']),
  durationDays: z.union([z.literal(30), z.literal(60), z.literal(90)]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid profile data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);

    // If user is authenticated, save to DB
    if (session?.user?.id) {
      const profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          residenceCountry: parsed.data.residenceCountry,
          workType: parsed.data.workType,
          incomeBand: parsed.data.incomeBand,
          durationDays: parsed.data.durationDays,
        },
      });

      return NextResponse.json({ profileId: profile.id, saved: true });
    }

    // Guest: create profile without userId (still persisted for session reference)
    const profile = await prisma.profile.create({
      data: {
        userId: null,
        residenceCountry: parsed.data.residenceCountry,
        workType: parsed.data.workType,
        incomeBand: parsed.data.incomeBand,
        durationDays: parsed.data.durationDays,
      },
    });

    return NextResponse.json({ profileId: profile.id, saved: false });
  } catch (error) {
    console.error('[POST /api/profile]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const profileId = searchParams.get('profileId');

    if (!profileId) {
      return NextResponse.json({ error: 'profileId is required' }, { status: 400 });
    }

    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('[GET /api/profile]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
