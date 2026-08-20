import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Blossom — AI-Powered Salon Management',
  description: 'The smart salon management platform that predicts customer churn and drafts personalized win-back messages automatically. Start your 7-day free trial.',
  keywords: 'salon management, appointment booking, customer retention, AI salon software',
  openGraph: {
    title: 'Blossom — AI-Powered Salon Management',
    description: 'Smart salon management with AI-driven customer retention. Book, manage, and grow your salon effortlessly.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
