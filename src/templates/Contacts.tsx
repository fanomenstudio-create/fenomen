'use client'

import { useEffect, useState } from 'react'

export type FenomenContactsProps = {
  id?: string
  eyebrow?: string
  heading?: string
  address?: string
  phone?: string
  phoneHref?: string
  schedule?: string
  instagramHandle?: string
  instagramHref?: string
  ratingText?: string
  ctaLabel?: string
  mapEmbedUrl?: string
  mapTitle?: string
}

type StudioStatus = {
  label: string
  tone: 'open' | 'closing' | 'closed'
}

const KYIV_TIME_ZONE = 'Europe/Kyiv'
const CLOSING_SOON_MINUTES = 45

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

function getKyivStatus(now: Date = new Date()): StudioStatus {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: KYIV_TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const parts = formatter.formatToParts(now)
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? ''
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  const minutesNow = hour * 60 + minute

  let openMinutes: number | null = null
  let closeMinutes: number | null = null

  if (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(weekday)) {
    openMinutes = 9 * 60
    closeMinutes = 19 * 60
  } else if (weekday === 'Sat') {
    openMinutes = 9 * 60
    closeMinutes = 17 * 60
  }

  if (openMinutes === null || closeMinutes === null) {
    return { label: 'Зачинено', tone: 'closed' }
  }

  if (minutesNow >= openMinutes && minutesNow < closeMinutes) {
    if (closeMinutes - minutesNow <= CLOSING_SOON_MINUTES) {
      return { label: 'Скоро зачиняється', tone: 'closing' }
    }
    return { label: 'Відчинено', tone: 'open' }
  }

  return { label: 'Зачинено', tone: 'closed' }
}

function statusStyles(tone: StudioStatus['tone']) {
  switch (tone) {
    case 'open':
      return {
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        dot: 'bg-emerald-500',
        ping: 'bg-emerald-400',
      }
    case 'closing':
      return {
        badge: 'border-orange-200 bg-orange-50 text-orange-800',
        dot: 'bg-orange-500',
        ping: 'bg-orange-400',
      }
    case 'closed':
    default:
      return {
        badge: 'border-rose-200 bg-rose-50 text-rose-800',
        dot: 'bg-rose-500',
        ping: 'bg-rose-400',
      }
  }
}

export default function Contacts({
  id = 'contacts',

  heading = 'Контакти',
  address = 'вулиця Луцька, 105, Володимир, Волинська область',
  phone = '050 135 4404',
  phoneHref = 'tel:+380501354404',
  schedule = 'За попереднім записом — телефонуйте',
  instagramHandle = '@kasianova1470',
  instagramHref = 'https://www.instagram.com/kasianova1470/',
  ratingText = '5.0 ★ · 6 відгуків у Google',
  ctaLabel = 'Зателефонувати',
  mapEmbedUrl = 'https://www.google.com/maps?q=%D0%B2%D1%83%D0%BB%D0%B8%D1%86%D1%8F+%D0%9B%D1%83%D1%86%D1%8C%D0%BA%D0%B0,+105,+%D0%92%D0%BE%D0%BB%D0%BE%D0%B4%D0%B8%D0%BC%D0%B8%D1%80&output=embed',
  mapTitle = 'Карта розташування студії FENOMEN',
}: FenomenContactsProps) {
  const [status, setStatus] = useState<StudioStatus>(() => getKyivStatus())

  useEffect(() => {
    setStatus(getKyivStatus())
    const interval = window.setInterval(() => {
      setStatus(getKyivStatus())
    }, 60_000)

    return () => window.clearInterval(interval)
  }, [])

  const badgeStyle = statusStyles(status.tone)

  return (
    <section
      id={id}
      aria-labelledby="fenomen-contacts-heading"
      className="w-full bg-[#FBFAF7] py-16 md:py-20 lg:py-24"
      lang="uk"
    >
      <div className="mx-auto grid w-full max-w-[1380px] items-stretch gap-10 px-4 md:grid-cols-12 md:gap-8 md:px-6 lg:gap-12 lg:px-10">
        {/* Ліва колонка: контактні дані */}
        <div className="flex flex-col justify-between md:col-span-5 lg:col-span-4">
          <div>
          

            <h2
              id="fenomen-contacts-heading"
              className="mt-3 font-['Cormorant_Garamond:Regular',Georgia,serif] text-[40px] leading-[1.08] font-normal text-[#181617] md:text-[48px]"
            >
              {heading}
            </h2>

            <dl className="mt-8 divide-y divide-[#ece7e3]">
              {/* Адреса */}
              <div className="flex items-start gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4edf6] text-[#784784]"
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                    <path
                      d="M10 17.25C10 17.25 15.25 12.6 15.25 8.5A5.25 5.25 0 0 0 4.75 8.5c0 4.1 5.25 8.75 5.25 8.75Z"
                      strokeLinejoin="round"
                    />
                    <circle cx="10" cy="8.5" r="1.75" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <dt className="font-['Manrope:Regular',sans-serif] text-[10px] leading-[14px] tracking-[1.6px] text-[#9a9497] uppercase">
                    АДРЕСА
                  </dt>
                  <dd className="mt-1 font-['Manrope:Regular',sans-serif] text-[14px] leading-[21px] text-[#2d2a2b]">
                    {address}
                  </dd>
                </div>
              </div>

              {/* Телефон */}
              <div className="flex items-start gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4edf6] text-[#784784]"
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                    <path
                      d="M6.3 3.75h1.8l1.1 3.1-1.3 1.3a9.2 9.2 0 0 0 3.95 3.95l1.3-1.3 3.1 1.1v1.8a1.5 1.5 0 0 1-1.5 1.5A12.75 12.75 0 0 1 4.8 5.25a1.5 1.5 0 0 1 1.5-1.5Z"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <dt className="font-['Manrope:Regular',sans-serif] text-[10px] leading-[14px] tracking-[1.6px] text-[#9a9497] uppercase">
                    ТЕЛЕФОН
                  </dt>
                  <dd className="mt-1 font-['Manrope:Regular',sans-serif] text-[14px] leading-[21px] text-[#2d2a2b]">
                    <a
                      href={phoneHref}
                      className={`rounded-sm transition-colors hover:text-[#784784] ${focus}`}
                    >
                      {phone}
                    </a>
                  </dd>
                </div>
              </div>

              {/* Графік роботи + індикатор збоку */}
              <div className="flex items-start gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4edf6] text-[#784784]"
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                    <circle cx="10" cy="10" r="6.75" />
                    <path d="M10 6.5V10l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="font-['Manrope:Regular',sans-serif] text-[10px] leading-[14px] tracking-[1.6px] text-[#9a9497] uppercase">
                      ГРАФІК РОБОТИ
                    </dt>
                    <span
  role="status"
  aria-live="polite"
  title="Статус розраховано за київським часом"
  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-0.5 font-['Manrope:Medium',sans-serif] text-[11px] leading-[16px] font-medium ${badgeStyle.badge}`}
>
  <span aria-hidden="true" className="relative flex h-2 w-2">
    <span
      className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${badgeStyle.ping}`}
    />
    <span
      className={`relative inline-flex h-2 w-2 rounded-full ${badgeStyle.dot}`}
    />
  </span>
  {status.label}
</span>
                  </div>
                  <dd className="mt-1.5 space-y-0.5 font-['Manrope:Regular',sans-serif] text-[14px] leading-[21px] text-[#2d2a2b]">
                    <p>Пн–Пт: 09:00–19:00</p>
                    <p>Сб: 09:00–17:00</p>
                    <p className="text-[#6d666a]">Нд: вихідний</p>
                    {schedule ? (
                      <p className="pt-1 text-[12.5px] text-[#6d666a]">{schedule}</p>
                    ) : null}
                  </dd>
                </div>
              </div>

              {/* Instagram */}
              <div className="flex items-start gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4edf6] text-[#784784]"
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                    <rect x="3.5" y="3.5" width="13" height="13" rx="3.75" />
                    <circle cx="10" cy="10" r="3" />
                    <circle cx="14.1" cy="5.9" r="0.8" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <dt className="font-['Manrope:Regular',sans-serif] text-[10px] leading-[14px] tracking-[1.6px] text-[#9a9497] uppercase">
                    INSTAGRAM
                  </dt>
                  <dd className="mt-1 font-['Manrope:Regular',sans-serif] text-[14px] leading-[21px] text-[#2d2a2b]">
                    <a
                      href={instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`rounded-sm transition-colors hover:text-[#784784] ${focus}`}
                    >
                      {instagramHandle}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-col items-start gap-4">
            <p className="font-['Manrope:Regular',sans-serif] text-[12px] leading-[18px] text-[#6d666a]">
              {ratingText}
            </p>

            <a
              href={phoneHref}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[6px] bg-[#3a3838] px-6 py-3 font-['Manrope:Regular',sans-serif] text-[14px] leading-[20px] text-[#fbfaf7] transition-colors hover:bg-[#141111] ${focus}`}
            >
              <span>{ctaLabel}</span>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4" aria-hidden="true">
                <path
                  d="M6.3 3.75h1.8l1.1 3.1-1.3 1.3a9.2 9.2 0 0 0 3.95 3.95l1.3-1.3 3.1 1.1v1.8a1.5 1.5 0 0 1-1.5 1.5A12.75 12.75 0 0 1 4.8 5.25a1.5 1.5 0 0 1 1.5-1.5Z"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Права колонка: інтерактивна карта */}
        <div className="md:col-span-7 lg:col-span-8">
          <div className="h-full min-h-[340px] overflow-hidden rounded-[14px] border border-[#ece7e3] bg-[#f4f1ee] md:min-h-[460px]">
            <iframe
              title={mapTitle}
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[340px] w-full border-0 md:min-h-[460px]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}