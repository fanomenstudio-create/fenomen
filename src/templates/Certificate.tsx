export type FenomenGiftCertificateItem = {
  label: string
  value: string
}

export type FenomenGiftCertificateProps = {
  id?: string
  eyebrow?: string
  heading?: string
  description?: string
  details?: FenomenGiftCertificateItem[]
  note?: string
  primaryCtaLabel?: string
  primaryCtaHref?: string
  secondaryCtaLabel?: string
  secondaryCtaHref?: string
  imageSrc?: string
  imageAlt?: string
}

const defaultDetails: FenomenGiftCertificateItem[] = [
  { label: 'Вартість', value: 'Уточнюйте за телефоном' },

]

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

export default function Certificate({
  id = 'certificate',

  heading = 'Сертифікат, який не забудеться в шухляді',
  description = 'Подаруйте близьким можливість обрати перукарські послуги FENOMEN. Щоб замовити сертифікат, зв’яжіться з нами.',
  details = defaultDetails,
  primaryCtaLabel = 'Замовити сертифікат',
  primaryCtaHref = 'tel:+380501354404',
  secondaryCtaLabel = 'Контакти студії',
  secondaryCtaHref = '#contacts',
  imageSrc = '/Certificate.jpg',
  imageAlt = 'Подарунковий сертифікат на перукарські послуги FENOMEN',
}: FenomenGiftCertificateProps) {
  return (
    <section
      id={id}
      aria-labelledby="fenomen-certificate-heading"
      className="w-full bg-[#f5f3ef] py-16 md:py-24"
      lang="uk"
    >
      <div className="mx-auto grid w-full max-w-6xl items-stretch overflow-hidden px-4 md:grid-cols-12 md:px-6 lg:px-10">
        {/* Ліва колонка: текст, деталі та кнопки */}
        <div className="flex flex-col justify-center bg-[#fbfaf8] px-6 py-10 md:col-span-6 md:px-10 md:py-14 lg:px-12">
       

          <h2
            id="fenomen-certificate-heading"
            className="mt-4 font-['Cormorant_Garamond:Regular',Georgia,serif] text-[38px] leading-[1.08] font-normal text-[#181617] md:text-[46px]"
          >
            {heading}
          </h2>

          <p className="mt-5 max-w-[440px] font-['Manrope:Regular',sans-serif] text-[13px] leading-[21px] text-[#6d686a]">
            {description}
          </p>

          {/* Рядки з умовами */}
          <dl className="mt-7 border-t border-[#e7e2dc]">
            {details.map((item) => (
              <div
                key={item.label}
                className="flex items-baseline justify-between gap-4 border-b border-[#e7e2dc] py-3.5 text-[12px] leading-[18px]"
              >
                <dt className="font-['Manrope:Regular',sans-serif] text-[#7c7678]">
                  {item.label}
                </dt>
                <dd className="text-right font-['Manrope:Medium',sans-serif] font-medium text-[#211e1f]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

        
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={primaryCtaHref}
              className={`inline-flex min-h-11 items-center gap-2.5 rounded-[4px] bg-[#181617] px-5 py-2.5 font-['Manrope:Regular',sans-serif] text-[12.5px] text-[#fbfaf8] transition-colors hover:bg-[#322e30] ${focus}`}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M6.2 3.5h1.6l1 3.1-1.3 1.3a9.5 9.5 0 0 0 4.6 4.6l1.3-1.3 3.1 1v1.6a1.4 1.4 0 0 1-1.4 1.4A12.6 12.6 0 0 1 4.8 4.9 1.4 1.4 0 0 1 6.2 3.5Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{primaryCtaLabel}</span>
            </a>

            <a
              href={secondaryCtaHref}
              className={`inline-flex min-h-11 items-center justify-center rounded-[4px] border border-[#dfd9d2] bg-white px-5 py-2.5 font-['Manrope:Regular',sans-serif] text-[12.5px] text-[#211e1f] transition-colors hover:border-[#784784] hover:text-[#784784] ${focus}`}
            >
              {secondaryCtaLabel}
            </a>
          </div>
        </div>

        {/* Права колонка: картка сертифіката */}
        <div className="flex items-center justify-center bg-[#ece9e2] px-6 py-10 md:col-span-6 md:px-10 md:py-14">
          <div className="w-full max-w-[500px] overflow-hidden rounded-[12px] shadow-[0_14px_34px_rgba(24,22,23,0.12)]">
            <img
              src={imageSrc}
              alt={imageAlt}
              width={1000}
              height={640}
              className="aspect-[15/12] w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}