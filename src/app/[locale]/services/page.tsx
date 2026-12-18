'use client';
import { useState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import Image from 'next/image';
import AuthGuard from '@/components/auth/AuthGuard';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth';
import FavouriteButton from '@/components/shared/FavouriteButton';
import PageNav from '@/components/shared/PageNav';
import type { Service } from '@/lib/supabase/types';
import TelegramSection from '@/components/telegram/TelegramSection';

function priceDisplay(s: Service, t: (k: string) => string) {
  if (s.currency === 'FREE') return t('free');
  if (!s.price) return '';
  const cur = s.currency === 'OTHER' ? (s.currency_custom || '') : (s.currency || '');
  return `${s.price.toLocaleString()} ${cur}`;
}

export default function ServicesPage() {
  const locale = useLocale();
  const t = useTranslations('services');
  const tAuth = useTranslations('auth');
  const tc = useTranslations('common');
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    Promise.resolve(
      createClient().from('services').select('*').eq('status', 'active').order('home_order', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false })
    )
      .then(({ data, error }) => {
        if (!error && data) setServices(data as Service[]);
        else setFetchError(true);
        setLoading(false);
      })
      .catch(() => {
        setFetchError(true);
        setLoading(false);
      });
  }, [mounted]);

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f0f9f8] dark:bg-[#0d1117] flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-300 mb-4">{t('loginRequired')}</p>
          <Link href={`/${locale}?auth=signin`} className="bg-teal-700 hover:bg-teal-800 text-white px-6 py-3 rounded-xl font-semibold transition">
            {tAuth('signIn')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
    <div className="min-h-screen bg-[#f0f9f8] dark:bg-[#0d1117] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageNav backHref={`/${locale}#services`} />
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('pageTitle')}</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">{t('pageSubtitle')}</p>
        {loading ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
                <div className="skeleton w-full aspect-[4/3]" />
                <div className="p-5 space-y-3">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/3" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : fetchError ? (
          <p className="text-red-500 dark:text-red-400">{tc('error')}</p>
        ) : services.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">{tc('noResults')}</p>
        ) : (
          <>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(s => {
              const name = (s as any)[`name_${locale}`] || s.name_uz;
              const description = (s as any)[`description_${locale}`] || s.description_uz || '';
              const price = priceDisplay(s, t);
              return (
                <Link key={s.id} href={`/${locale}/services/${s.slug ?? s.id}`} className="relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition border border-gray-100 dark:border-gray-700 flex flex-col">
                  <FavouriteButton entityType="service" entityId={s.id} className="absolute top-2 right-2 z-10" />
                  {s.photo_url ? (
                    <div className="relative w-full aspect-[4/3]">
                      <Image src={s.photo_url} alt={name} fill className="object-cover" />
                    </div>
                  ) : (
                    <div className="w-full aspect-[4/3] bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center text-5xl">🎯</div>
                  )}
                  <div className="p-5 flex flex-col gap-2 flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white leading-snug">{name}</h3>
                    {price && (
                      <span className="text-sm font-medium text-teal-700 dark:text-teal-400">{price}</span>
                    )}
                    {description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{description}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
          {/* Coming soon teaser */}
          <div className="mt-12 rounded-2xl border-2 border-dashed border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-900/10 p-8 text-center">
            <div className="text-3xl mb-3">🚀</div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t('comingSoonTitle')}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">{t('comingSoonSubtitle')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {(t.raw('comingSoonItems') as string[]).map((item: string, i: number) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-gray-800 border border-teal-200 dark:border-teal-700 text-sm text-gray-700 dark:text-gray-300 font-medium shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-teal-400 dark:bg-teal-500 inline-block" />
                  {item}
                </span>
              ))}
            </div>
          </div>
          </>
        )}
        <TelegramSection category="services" locale={locale} />
      </div>
    </div>
    </AuthGuard>
  );
}
