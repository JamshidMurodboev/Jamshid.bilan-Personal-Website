import type { Metadata } from 'next';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const titles: Record<string, string> = {
    uz: "Xizmatlar — Jamshid Murodboev",
    ru: "Услуги — Jamshid Murodboev",
    en: "Services — Jamshid Murodboev",
  };
  const descriptions: Record<string, string> = {
    uz: "Grant ariza yozish, motivatsion xat, CV tayyorlash va boshqa ta'lim xizmatlari.",
    ru: "Написание заявок на гранты, мотивационные письма, подготовка CV и другие образовательные услуги.",
    en: "Grant application writing, motivation letters, CV preparation and other educational services.",
  };
  return {
    title: titles[locale] ?? titles.uz,
    description: descriptions[locale] ?? descriptions.uz,
    alternates: { canonical: `https://jamshidbilan.uz/${locale}/services` },
    openGraph: {
      title: titles[locale] ?? titles.uz,
      description: descriptions[locale] ?? descriptions.uz,
      url: `https://jamshidbilan.uz/${locale}/services`,
      images: [{ url: 'https://jamshidbilan.uz/og-image.jpg', width: 1200, height: 630 }],
    },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
