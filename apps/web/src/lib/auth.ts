import { NextAuthOptions } from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import EmailProvider from 'next-auth/providers/email';
import GitHubProvider from 'next-auth/providers/github';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions['adapter'],
  providers: [
    // Email magic link
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST ?? 'smtp.example.com',
        port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
        auth: {
          user: process.env.EMAIL_SERVER_USER ?? '',
          pass: process.env.EMAIL_SERVER_PASSWORD ?? '',
        },
      },
      from: process.env.EMAIL_FROM ?? 'noreply@anywhere.app',
    }),
    // GitHub OAuth (optional alternative)
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  session: {
    strategy: 'database',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/signin',
    verifyRequest: '/auth/verify',
    error: '/auth/error',
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        // Fetch pro status from DB
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { isPro: true, proExpiresAt: true },
        });
        session.user.isPro = dbUser?.isPro ?? false;
        session.user.proExpiresAt = dbUser?.proExpiresAt?.toISOString() ?? null;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // Initialize user with default values
      if (user.id) {
        await prisma.user.update({
          where: { id: user.id },
          data: { isPro: false },
        });
      }
    },
  },
};

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      isPro: boolean;
      proExpiresAt: string | null;
    };
  }
}
