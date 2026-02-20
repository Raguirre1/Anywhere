import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        isPro: true,
        proExpiresAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      isPro: user.isPro,
      proExpiresAt: user.proExpiresAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('[GET /api/me]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
