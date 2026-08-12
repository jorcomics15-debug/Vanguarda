import type {Metadata} from 'next';
import { Plus_Jakarta_Sans, Outfit } from 'next/font/google';
import './globals.css'; // Global styles

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'Vanguarda Cast',
  description: 'A maior plataforma de talentos e casting da indústria criativa.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt" className={`${sans.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased text-stone-900 bg-stone-50" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
