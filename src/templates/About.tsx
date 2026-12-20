export type FenomenAboutProps = {
  id?: string
  eyebrow?: string
  heading?: string
  imageSrc?: string
  imageAlt?: string
  paragraphs?: string[]
  quote?: string
  ctaLabel?: string
  ctaHref?: string
}

const defaultParagraphs = [
  'FENOMEN — салон краси у Володимирі, де кожна гостя отримує індивідуальний підхід. Ми працюємо лише з професійною косметикою та стежимо за світовими трендами.',
  'Фарбування та вихід з чорного кольору, блонд і складні техніки, лікування волосся, жіночі, чоловічі й дитячі стрижки, зачіски, стрижка бороди та доглянуті брови — усе в одному місці.',
]

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

export default function About({
  id = 'about',
  eyebrow = '— ПРО НАС',
  heading = 'Про студію FENOMEN',
  imageSrc = '/about.webp',
  imageAlt = 'Майстер студії краси FENOMEN у світлому салоні',
  paragraphs = defaultParagraphs,
  quote = 'Краса починається з вас',
  ctaLabel = 'Завітати до нас',
  ctaHref = '#contacts',
}: FenomenAboutProps) {
  return (
    <section
      id={id}
      aria-labelledby="fenomen-about-heading"
      className="w-full bg-[#efe8f1] py-16 md:py-24"
      lang="uk"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 md:grid-cols-12 md:gap-12 md:px-6 lg:px-10">
        {/* Фото студії / майстра */}
        <div className="md:col-span-6 lg:col-span-5">
          <div className="overflow-hidden rounded-[12px] bg-[#F1E8F0]">
            <img
              src={imageSrc}
              alt={imageAlt}
              width={720}
              height={820}
              className="aspect-[4/4.4] w-full object-cover object-top"
            />
          </div>
        </div>

        {/* Текстовий блок */}
        <div className="flex flex-col items-start md:col-span-6 lg:col-span-7 lg:pl-4">
          <p className="font-['Manrope:Regular',sans-serif] text-[11px] leading-[16px] tracking-[2.6px] text-[#784784] uppercase">
            {eyebrow}
          </p>

          <h2
            id="fenomen-about-heading"
            className="mt-3 font-['Cormorant_Garamond:Regular',Georgia,serif] text-[40px] leading-[1.08] font-normal text-[#181617] md:text-[48px]"
          >
            {heading}
          </h2>

          <div className="mt-6 flex max-w-[540px] flex-col gap-4 font-['Manrope:Regular',sans-serif] text-[14px] leading-[22px] text-[#5c585a]">
            {paragraphs.map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>

          {quote ? (
            <p className="mt-7 font-['Cormorant_Garamond:Italic',Georgia,serif] text-[20px] leading-[28px] italic text-[#90589D]">
              {quote}
            </p>
          ) : null}

          <a
            href={ctaHref}
            className={`group mt-6 inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[#DDD6D1] bg-[#FBFAF7] px-5 py-2.5 font-['Manrope:Regular',sans-serif] text-[13px] leading-[20px] text-[#211e1f] transition-colors hover:border-[#784784] hover:text-[#784784] ${focus}`}
          >
            <span>{ctaLabel}</span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              <path d="M3.5 8H12.5" strokeLinecap="round" />
              <path d="M9 4.5L12.5 8L9 11.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}