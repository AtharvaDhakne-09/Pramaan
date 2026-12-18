import type { Metadata } from 'next';
import { Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import ClientLayout from '@/components/ClientLayout';

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Pramaan (प्रमाण) – AI-Powered Evidence-Based Professional Reputation',
  description: "Don't claim your skills. Prove them. Trusted digital identity for engineers, researchers, and creators.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${sans.variable} ${mono.variable}`}>
      <body className="bg-darkBg text-gray-100 min-h-screen flex flex-col font-sans selection:bg-acidLime selection:text-darkCarbon">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
