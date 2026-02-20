import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const savePlanSchema = z.object({
  profileId: z.string(),
  destinationId: z.string(),
  profileSnapshot: z.record(z.unknown()),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (!session.user.isPro) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    const plans = await prisma.plan.findMany({
      where: { userId: session.user.id },
      include: {
        destination: {
          include: { costModel: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('[GET /api/plans]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (!session.user.isPro) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = savePlanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const plan = await prisma.plan.create({
      data: {
        userId: session.user.id,
        profileId: parsed.data.profileId,
        destinationId: parsed.data.destinationId,
        profileSnapshot: parsed.data.profileSnapshot,
      },
      include: {
        destination: {
          include: { costModel: true },
        },
      },
    });

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/plans]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const planId = searchParams.get('id');

    if (!planId) {
      return NextResponse.json({ error: 'Plan ID required' }, { status: 400 });
    }

    // Verify ownership
    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });

    if (!plan || plan.userId !== session.user.id) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }

    await prisma.plan.delete({ where: { id: planId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/plans]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
