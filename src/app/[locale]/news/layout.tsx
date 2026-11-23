import type { Metadata } from 'next';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const titles: Record<string, string> = {
    uz: "Yangiliklar — Jamshid Murodboev",
    ru: "Новости — Jamshid Murodboev",
    en: "News — Jamshid Murodboev",
  };
  const descriptions: Record<string, string> = {
    uz: "Grant va ta'lim sohasidagi so'nggi yangiliklar va maqolalar.",
    ru: "Последние новости и статьи в сфере грантов и образования.",
    en: "Latest news and articles about scholarships and education abroad.",
  };
  return {
    title: titles[locale] ?? titles.uz,
    description: descriptions[locale] ?? descriptions.uz,
    alternates: { canonical: `https://jamshidbilan.uz/${locale}/news` },
    openGraph: {
      title: titles[locale] ?? titles.uz,
      description: descriptions[locale] ?? descriptions.uz,
      url: `https://jamshidbilan.uz/${locale}/news`,
      images: [{ url: 'https://jamshidbilan.uz/og-image.jpg', width: 1200, height: 630 }],
    },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
