import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Ammar's Verse — Your AI Universe",
  description: "Next-generation AI assistant with voice, memory, and document intelligence",
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="scanlines bg-void text-text-primary">
        {children}
      </body>
    </html>
  );
}
