const assetPathPrefix = '/assets'

export type FenomenFooterProps = {
  homeHref?: string
  instagramUrl?: string
  brandName?: string
  year?: number
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

export default function FenomenFooter({
  homeHref = '#home',
  instagramUrl = 'https://www.instagram.com/kasianova1470/',
  brandName = 'FENOMEN',
  year = 2026,
}: FenomenFooterProps) {
  return (
    <footer className="w-full bg-[#f4edf6]" lang="uk">
      <div className="mx-auto flex min-h-24 w-full flex-col items-center justify-between gap-4 px-4 py-5 md:flex-row md:px-6 lg:px-10">
        {/* Логотип */}
        <a
          href={homeHref}
          className={`flex shrink-0 flex-col items-center justify-center rounded-sm font-normal md:items-start ${focus}`}
        >
          <span className="font-['Cormorant_Garamond:Regular',Georgia,serif] text-[24px] leading-[30px] tracking-[0.6px] text-[#211e1f]">
            {brandName}
          </span>
          <span className="font-['Manrope:Regular',sans-serif] text-[9px] leading-none tracking-[2.7px] text-[#6d666a] uppercase">
            beauty studio
          </span>
        </a>

        {/* Копірайт */}
        <p className="text-center font-['Manrope:Regular',sans-serif] text-[13px] leading-[20px] text-[#555152]">
          © {year} {brandName}. Усі права захищено.
        </p>

        {/* Instagram */}
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className={`group flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d6cfd8] text-[#3a3538] transition-colors hover:border-[#784784] hover:text-[#784784] ${focus}`}
        >
          <object
            aria-hidden="true"
            className="pointer-events-none block h-[18px] w-[18px]"
            data={`${assetPathPrefix}/instagram.svg`}
            type="image/svg+xml"
            tabIndex={-1}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-[18px] w-[18px]"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </object>
        </a>
      </div>
    </footer>
  )
}