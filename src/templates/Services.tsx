export type ServiceItem = {
  number: string
  title: string
  description: string
  href?: string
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

const defaultServices: ServiceItem[] = [
  {
    number: '01',
    title: 'Фарбування волосся',
    description: 'Вихід з чорного кольору, блонд, тонування',
  },
  {
    number: '02',
    title: 'Складні техніки',
    description: 'Багатовимірні переходи та градієнти',
  },
  {
    number: '03',
    title: 'Лікування волосся',
    description: 'Відновлення структури та блиску',
  },
  {
    number: '04',
    title: 'Жіночі стрижки',
    description: 'Форма, що тримається щодня',
  },
  {
    number: '05',
    title: 'Чоловічі та дитячі стрижки',
    description: 'Акуратність для всієї родини',
  },
  {
    number: '06',
    title: 'Зачіски',
    description: 'Вечірні та святкові образи',
  },
  {
    number: '07',
    title: 'Стрижка бороди',
    description: 'Контури та доглянутість',
  },
  {
    number: '08',
    title: 'Брови',
    description: 'Корекція та фарбування',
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
  return (
    <section
      id={id}
      aria-labelledby="fenomen-services-heading"
      className="w-full bg-[#F5F1EE] py-16 md:py-20 lg:py-24"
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

        {/* Сітка карток послуг */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {services.map((service) => {
            const href = service.href ?? bookingHref

            return (
              <li key={service.number} className="h-full">
                <a
                  href={href}
                  onClick={() => onSelectService?.(service)}
                  className={`group flex h-full min-h-[248px] flex-col justify-between rounded-[14px] bg-[#fbf9f8] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ffffff] hover:shadow-[0_10px_28px_rgba(33,30,31,0.05)] ${focus}`}
                >
                  <div>
                    <span className="block font-['Manrope:Regular',sans-serif] text-[12px] leading-[16px] text-[#9a9497]">
                      {service.number}
                    </span>

                    <h3 className="mt-6 font-['Cormorant_Garamond:Regular',Georgia,serif] text-[26px] leading-[1.18] font-normal text-[#211e1f] transition-colors group-hover:text-[#784784]">
                      {service.title}
                    </h3>

                    <p className="mt-2.5 font-['Manrope:Regular',sans-serif] text-[13px] leading-[20px] text-[#757072]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between pt-2">
                    <span className="font-['Manrope:Medium',sans-serif] text-[11px] leading-none tracking-[1.8px] text-[#784784] uppercase">
                      {ctaLabel}
                    </span>

                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4edf6] text-[#784784] transition-colors duration-200 group-hover:bg-[#784784] group-hover:text-[#fbfaf7]"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <path d="M4.5 11.5L11.5 4.5" strokeLinecap="round" />
                        <path
                          d="M6 4.5H11.5V10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}