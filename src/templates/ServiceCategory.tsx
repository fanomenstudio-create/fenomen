'use client' // Забери, якщо не використовуєш Next.js App Router

import { useState } from 'react'

export type ServiceSubItem = {
  name: string
  price?: string
}

export type ServiceItem = {
  number: string
  title: string
  description: string
  href?: string
  details?: ServiceSubItem[]
}

export type FenomenServicesProps = {
  id?: string
  eyebrow?: string
  heading?: string
  note?: string
  ctaLabel?: string
  bookingHref?: string
  services?: ServiceItem[]
  onSelectService?: (service: ServiceItem) => void
}

export const defaultServices: ServiceItem[] = [
  {
    number: '01',
    title: 'Фарбування волосся',
    description: 'Вихід з чорного кольору, блонд, тонування',
    details: [
      { name: 'Фарбування коренів', price: 'від 800 ₴' },
      { name: 'Тонування по довжині', price: 'від 1 000 ₴' },
      { name: 'Однотонне фарбування', price: 'від 1 200 ₴' },
      { name: 'Вихід з чорного кольору', price: 'від 3 000 ₴' },
    ],
  },
  {
    number: '02',
    title: 'Складні техніки',
    description: 'Багатовимірні переходи та градієнти',
    details: [
      { name: 'AirTouch', price: 'від 2 800 ₴' },
      { name: 'Балаяж / Шатуш', price: 'від 2 400 ₴' },
      { name: 'Мелірування', price: 'від 1 800 ₴' },
      { name: 'Тотал блонд', price: 'від 2 200 ₴' },
    ],
  },
  {
    number: '03',
    title: 'Лікування волосся',
    description: 'Відновлення структури та блиску',
    details: [
      { name: 'Холодне відновлення', price: 'від 900 ₴' },
      { name: 'Реконструкція довжини', price: 'від 1 200 ₴' },
      { name: 'Спа-догляд шкіри голови', price: 'від 600 ₴' },
    ],
  },
  {
    number: '04',
    title: 'Жіночі стрижки',
    description: 'Форма, що тримається щодня',
    details: [
      { name: 'Стрижка + укладка', price: 'від 500 ₴' },
      { name: 'Рівняння кінчиків', price: 'від 350 ₴' },
      { name: 'Стрижка чубчика', price: '150 ₴' },
    ],
  },
  {
    number: '05',
    title: 'Чоловічі та дитячі стрижки',
    description: 'Акуратність для всієї родини',
    details: [
      { name: 'Чоловіча стрижка', price: 'від 350 ₴' },
      { name: 'Стрижка машинкою', price: '250 ₴' },
      { name: 'Дитяча стрижка', price: 'від 250 ₴' },
    ],
  },
  {
    number: '06',
    title: 'Зачіски',
    description: 'Вечірні та святкові образи',
    details: [
      { name: 'Локони / Укладка', price: 'від 600 ₴' },
      { name: 'Вечірня зачіска', price: 'від 900 ₴' },
      { name: 'Весільний образ', price: 'від 1 500 ₴' },
    ],
  },
  {
    number: '07',
    title: 'Стрижка бороди',
    description: 'Контури та доглянутість',
    details: [
      { name: 'Моделювання бороди', price: '250 ₴' },
      { name: 'Комплекс: стрижка + борода', price: '550 ₴' },
    ],
  },
  {
    number: '08',
    title: 'Брови',
    description: 'Корекція та фарбування',
    details: [
      { name: 'Корекція (віск / пінцет)', price: '250 ₴' },
      { name: 'Фарбування (фарба / хна)', price: '300 ₴' },
      { name: 'Ламінування + корекція', price: '550 ₴' },
    ],
  },
]

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

export default function FenomenServices({
  id = 'services',
  eyebrow = '— ЩО МИ ПРОПОНУЄМО',
  heading = 'Послуги',
  note = 'Точну вартість майстер називає після консультації — залежить від довжини та стану волосся.',
  ctaLabel = 'ЗАПИСАТИСЯ',
  bookingHref = '#contacts',
  services = defaultServices,
  onSelectService,
}: FenomenServicesProps) {
  const [openNumber, setOpenNumber] = useState<string | null>(null)

  const toggle = (service: ServiceItem) => {
    setOpenNumber((prev) => (prev === service.number ? null : service.number))
    onSelectService?.(service)
  }

  return (
    <section
      id={id}
      aria-labelledby="fenomen-services-heading"
      className="w-full scroll-mt-20 bg-[#F5F1EE] py-16 md:py-20 lg:py-24"
      lang="uk"
    >
      <div className="mx-auto w-full max-w-[1380px] px-4 md:px-6 lg:px-10">
        {/* Верхній блок: заголовок + примітка */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
          <div>
            <p className="font-['Manrope:Regular',sans-serif] text-[11px] leading-[16px] tracking-[2.4px] text-[#784784] uppercase">
              {eyebrow}
            </p>
            <h2
              id="fenomen-services-heading"
              className="mt-3 font-['Cormorant_Garamond:Regular',Georgia,serif] text-[40px] leading-[1.05] font-normal text-[#181617] md:text-[52px]"
            >
              {heading}
            </h2>
          </div>

          <p className="max-w-[340px] font-['Manrope:Regular',sans-serif] text-[13px] leading-[20px] text-[#555152]">
            {note}
          </p>
        </div>

        {/* Сітка карток послуг: без items-start, щоб картки в одному рядку були однакової висоти */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {services.map((service) => {
            const href = service.href ?? bookingHref
            const isOpen = openNumber === service.number

            return (
              <li
                key={service.number}
                className="flex h-full flex-col rounded-[14px] bg-[#fbf9f8] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ffffff] hover:shadow-[0_10px_28px_rgba(33,30,31,0.05)]"
              >
                <button
                  type="button"
                  onClick={() => toggle(service)}
                  aria-expanded={isOpen}
                  aria-controls={`service-panel-${service.number}`}
                  className={`group flex w-full flex-1 cursor-pointer flex-col justify-between rounded-[8px] text-left ${focus}`}
                >
                  <div className="w-full">
                    

                    <h3 className="mt-6 font-['Cormorant_Garamond:Regular',Georgia,serif] text-[26px] leading-[1.18] font-normal text-[#211e1f] transition-colors group-hover:text-[#784784] lg:min-h-[62px]">
                      {service.title}
                    </h3>

                    <p className="mt-2.5 font-['Manrope:Regular',sans-serif] text-[13px] leading-[20px] text-[#757072]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-8 flex w-full items-center justify-between pt-2">
                    <span className="font-['Manrope:Medium',sans-serif] text-[11px] leading-none tracking-[1.8px] text-[#784784] uppercase">
                      {isOpen ? 'ЗГОРНУТИ' : 'ДЕТАЛЬНІШЕ'}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? 'rotate-180 bg-[#784784] text-[#fbfaf7]'
                          : 'bg-[#f4edf6] text-[#784784] group-hover:bg-[#784784] group-hover:text-[#fbfaf7]'
                      }`}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-3.5 w-3.5"
                      >
                        <path
                          d="M4 6l4 4 4-4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                </button>

                {/* Плавний виїзний список підпослуг */}
                {service.details && service.details.length > 0 && (
                  <div
                    id={`service-panel-${service.number}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <ul className="mt-5 flex flex-col gap-2.5 border-t border-[#ebe4ec] pt-4 font-['Manrope:Regular',sans-serif] text-[13px] leading-[18px]">
                        {service.details.map((item) => (
                          <li
                            key={item.name}
                            className="flex items-start justify-between gap-3 text-[#2d2a2b]"
                          >
                            <span>{item.name}</span>
                            {item.price && (
                              <span className="shrink-0 font-medium text-[#211e1f]">
                                {item.price}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>

                      <a
                        href={href}
                        className={`mt-5 flex min-h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-[#211e1f] px-4 py-2 font-['Manrope:Medium',sans-serif] text-[11px] leading-none tracking-[1.6px] text-[#fbfaf7] uppercase transition-colors hover:bg-[#141111] ${focus}`}
                      >
                        {ctaLabel}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}