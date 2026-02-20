import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'ANYWHERE – Live & Work Remotely',
    template: '%s | ANYWHERE',
  },
  description:
    'Discover where you can live and work remotely for 30, 60, or 90 days with minimal legal risk. Compare destinations, estimate costs, and get your action checklist.',
  keywords: ['digital nomad', 'remote work', 'visa', 'cost of living', 'travel'],
  openGraph: {
    title: 'ANYWHERE – Live & Work Remotely',
    description: 'Find your next remote work destination with confidence.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen flex flex-col bg-background">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t py-6 text-center text-sm text-muted-foreground">
              <p>
                © {new Date().getFullYear()} ANYWHERE. All information is for
                guidance only.{' '}
                <span className="text-amber-600 font-medium">
                  Always verify with official sources.
                </span>
              </p>
            </footer>
          </div>
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
