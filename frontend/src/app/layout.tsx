import type { Metadata } from 'next';
import './globals.css';
import ClientLayout from '@/components/ClientLayout';


export const metadata: Metadata = {
  title: 'Pramaan (प्रमाण) – AI-Powered Evidence-Based Professional Reputation',
  description: 'Don\'t claim your skills. Prove them. Trusted digital identity for engineers, researchers, and creators.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-darkBg text-gray-100 min-h-screen flex flex-col selection:bg-brand-500 selection:text-white">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
