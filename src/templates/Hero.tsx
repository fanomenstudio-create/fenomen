'use client' // Заберіть, якщо не використовуєте Next.js App Router

import { useState } from 'react'

const assetPathPrefix = '/assets'
const rating = { score: '5,0', count: 6 }

function HeroPortrait({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative aspect-[4/4.5] max-h-[560px] overflow-hidden rounded-lg bg-[#f5f1ee] sm:aspect-[1.1] md:max-h-none">
      {failed ? (
        <p role="status" className="grid size-full place-items-center p-6 text-center text-sm leading-5 text-[#423f40]">
          Фото майстра студії краси FENOMEN недоступне.
        </p>
      ) : (
        <img
          src={src}
          alt="Майстер студії краси FENOMEN"
          width={900}
          height={1100}
          fetchPriority="high"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover object-top"
        />
      )}
    </div>
  )
}

const cta = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[6px] px-6 py-3 text-center text-sm leading-5 transition-colors'

function HeroSection() {
  return (
    <section id="home" aria-labelledby="hero-title" className="px-5 pt-14 pb-16 sm:px-8 sm:pt-20 md:pb-24 lg:pt-12 bg-[#FBFAF7]">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 md:grid-cols-2">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <p className="text-xs leading-4 tracking-[3.6px] text-muted uppercase">Салон краси · Володимир</p>
          <h1 id="hero-title" className="font-heading text-[clamp(3.25rem,6vw,4.5rem)] leading-none font-normal">
            Краса має
            <em className="block font-heading-italic text-accent italic">
              свій
              <br />
              феномен.
            </em>
          </h1>
          <p className="max-w-[448px] text-base leading-6 text-copy">
            FENOMEN — салон краси у Володимирі. Фарбування, блонд і вихід з чорного, лікування волосся, стрижки, зачіски, борода та брови.
          </p>
         <div className="flex w-full flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-stretch">
  <a
  className={`${cta} w-full bg-[#3a3838] text-[#FBFAF7] hover:bg-[#141111] sm:w-auto`}
  href="#contacts"
>
  Записатися
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className="h-3.5 w-3.5 shrink-0"
    aria-hidden="true"
  >
    <path d="M4.5 11.5L11.5 4.5" strokeLinecap="round" />
    <path d="M6 4.5H11.5V10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
</a>
  <a
  className={`${cta} w-full border border-[#ddd6d1] py-[11px] text-[#1c1a1a] hover:bg-[#f5f1ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784] sm:w-auto`}
  href="#services"
>
  Переглянути послуги
</a>
</div>
          <p className="pt-4 text-xs leading-4 tracking-[0.3px] text-muted">
            <span aria-hidden="true" className="font-rating-symbol text-accent">
              ★★★★★
            </span>
            {` ${rating.score} · ${rating.count} відгуків у Google`}
          </p>
        </div>

        <figure className="relative isolate min-w-0">
          <div
            aria-hidden="true"
            className="absolute -top-4 -right-3 -z-10 size-[min(60%,288px)] rounded-full bg-[#f0e3f3] sm:-top-6 sm:-right-6"
          />
          <HeroPortrait src={`/hero.webp`} />
          <figcaption className="absolute right-4 -bottom-5 rounded-lg border bg-[#FBFAF7] border-[#ECE7E3] bg-paper px-5 py-3 sm:right-[31.48px]">
            <p className="text-[10px] leading-[1.5] tracking-[1px] text-muted uppercase">Рейтинг Google</p>
            <p className="font-heading text-lg leading-7 text-[#0E0D0D]">
              {rating.score} · {rating.count} відгуків
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

export default function Hero() {
  return (
    <main className=" bg-paper font-label text-ink">
      <HeroSection />
    
    </main>
  )
}