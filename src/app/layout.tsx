import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { ThemeProvider } from './_components/theme-provider';
import { Inter, Space_Grotesk } from 'next/font/google';

const space_grotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '700'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '700']
});

export const metadata: Metadata = {
  title: 'NutriFlow Clinical Guide',
  description: 'An indispensable mobile tool for clinical dietitians, focused on searching, consulting, and comparing enteral nutritional formulas.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
      </head>
      <body className={cn("font-body antialiased", "min-h-screen bg-background font-sans", space_grotesk.variable, inter.variable)}>
        <ThemeProvider>
          <div className="relative w-full mx-auto max-w-[460px] shadow-2xl">
            {children}
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
