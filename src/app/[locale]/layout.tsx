import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import Script from 'next/script';
import '../globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ScrollWidgets from '@/components/layout/ScrollWidgets';
import FloatingSocialRail from '@/components/layout/FloatingSocialRail';
import Toast from '@/components/shared/Toast';
import PageViewTracker from '@/components/shared/PageViewTracker';
import { AuthProvider } from '@/lib/auth';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const titles: Record<string, string> = {
    uz: "Jamshid Murodboev — Xorijda ta'lim maslahatchisi",
    ru: "Jamshid Murodboev — Консультант по образованию за рубежом",
    en: "Jamshid Murodboev — Study Abroad Consultant",
  };
  const descriptions: Record<string, string> = {
    uz: "To'liq grant va xorijiy universitetlarga qabul bo'lishda professional ko'mak.",
    ru: "Профессиональная помощь в получении грантов и поступлении в зарубежные университеты.",
    en: "Professional help with full scholarships and admission to universities abroad.",
  };
  return {
    metadataBase: new URL('https://jamshidbilan.uz'),
    title: titles[locale] ?? titles.uz,
    description: descriptions[locale] ?? descriptions.uz,
    alternates: {
      canonical: locale === 'uz' ? 'https://jamshidbilan.uz' : `https://jamshidbilan.uz/${locale}`,
      languages: {
        'uz': 'https://jamshidbilan.uz/uz',
        'ru': 'https://jamshidbilan.uz/ru',
        'en': 'https://jamshidbilan.uz/en',
        'x-default': 'https://jamshidbilan.uz',
      },
    },
    openGraph: {
      type: 'website',
      url: `https://jamshidbilan.uz/${locale}`,
      locale: locale === 'ru' ? 'ru_RU' : locale === 'en' ? 'en_US' : 'uz_UZ',
      siteName: 'Jamshid Murodboev',
      images: [{ url: 'https://jamshidbilan.uz/og-image.jpg', width: 1200, height: 630, alt: 'Jamshid Murodboev' }],
    },
    twitter: {
      card: 'summary_large_image',
      images: ['https://jamshidbilan.uz/og-image.jpg'],
    },
  };
}

export function generateStaticParams() {
  return [{ locale: 'uz' }, { locale: 'ru' }, { locale: 'en' }];
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Dark mode init — hardcoded only, never put user input here */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('theme');
                if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch {}
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-[#f0f9f8] dark:bg-[#0d1117] text-[#0f172a] dark:text-[#e6edf3] transition-colors duration-200`}>
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <Header />
            <FloatingSocialRail />
            <main>{children}</main>
            <Footer />
            <Script src="https://www.googletagmanager.com/gtag/js?id=G-TPFHNX4SWG" strategy="afterInteractive" />
            <Script id="gtag-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-TPFHNX4SWG');`}</Script>
            <ScrollWidgets />
            <Toast />
          </AuthProvider>
        </NextIntlClientProvider>
        <PageViewTracker />
      </body>
    </html>
  );
}
