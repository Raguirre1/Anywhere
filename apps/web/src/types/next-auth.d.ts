import type { DefaultSession, DefaultUser } from 'next-auth';
import type { DefaultJWT } from 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      isPro: boolean;
      proExpiresAt?: string | null;
    } & DefaultSession['user'];
  }

  interface User extends DefaultUser {
    isPro?: boolean;
    proExpiresAt?: Date | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id?: string;
    isPro?: boolean;
    proExpiresAt?: string | null;
  }
}
