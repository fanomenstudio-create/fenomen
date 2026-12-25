'use client' // Забери цей рядок, якщо не використовуєш Next.js App Router

import { useEffect, useState } from 'react'

const assetPathPrefix = '/assets'

const navigation = [
  { key: 'home', label: 'Головна' },
  { key: 'services', label: 'Послуги' },
  { key: 'certificate', label: 'Сертифікат' },
  { key: 'gallery', label: 'Галерея' },
  { key: 'about', label: 'Про студію' },
  { key: 'contacts', label: 'Контакти' },
] as const

type NavigationKey = (typeof navigation)[number]['key']

export type FenomenHeaderProps = {
  sectionIds?: Partial<Record<NavigationKey, string>>
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

export default function Header({ sectionIds }: FenomenHeaderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const href = (key: NavigationKey) => `#${sectionIds?.[key] ?? key}`

  const closeMenu = () => setIsOpen(false)

  // Закриття по клавіші Escape
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FBFAF7]" lang="uk">
      <nav
        aria-label="Основна навігація"
        className="mx-auto flex min-h-16 w-full items-center justify-between gap-x-4 px-4 md:px-6 lg:px-10"
      >
        {/* Логотип */}
        <a
          href={href('home')}
          onClick={closeMenu}
          className={`flex min-h-16 shrink-0 flex-col items-start justify-center rounded-sm font-normal ${focus}`}
        >
          <span className="font-['Cormorant_Garamond:Regular',Georgia,serif] text-[24px] leading-[32px] tracking-[0.6px] text-[#0e0d0d]">
            FENOMEN
          </span>
          <span className="font-['Manrope:Regular',sans-serif] text-[9px] leading-none tracking-[2.7px] text-[#555152] uppercase">
            beauty studio
          </span>
        </a>

        {/* Десктопна навігація */}
        <ul className="hidden items-center gap-x-4 font-['Manrope:Regular',sans-serif] text-[14px] leading-[20px] font-normal text-[#2d2a2b] md:flex lg:gap-x-8">
          {navigation.map(({ key, label }) => (
            <li key={key}>
              <a
                href={href(key)}
                className={`flex min-h-11 items-center rounded-sm whitespace-nowrap transition-colors hover:text-[#784784] ${focus}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Кнопка "Записатися" (десктоп) */}
        <a
          href={href('contacts')}
          className={`group hidden min-h-11 shrink-0 items-center rounded-md font-['Manrope:Regular',sans-serif] text-[14px] leading-[20px] font-normal text-[#fbfaf7] md:flex ${focus}`}
        >
          <span className="flex items-center gap-2 rounded-[6px] bg-[#3a3838] px-5 py-2.5 transition-colors group-hover:bg-[#141111]">
            Записатися
            <object
              aria-hidden="true"
              className="pointer-events-none block h-[14px] w-[14.59px] shrink-0"
              data={`${assetPathPrefix}/d144f62700412d0e.svg`}
              type="image/svg+xml"
              tabIndex={-1}
            >
              <span className="block text-center leading-[14px]">↗</span>
            </object>
          </span>
        </a>

        {/* Мобільна кнопка-бургер (2 смужки) */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? 'Закрити меню' : 'Відкрити меню'}
          className={`relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm md:hidden ${focus}`}
        >
          <span className="sr-only">{isOpen ? 'Закрити меню' : 'Відкрити меню'}</span>
          <span className="relative h-3 w-6" aria-hidden="true">
            <span
              className={`absolute left-0 block h-[1.5px] w-full bg-[#0e0d0d] transition-all duration-300 ease-in-out ${
                isOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0'
              }`}
            />
            <span
              className={`absolute left-0 block h-[1.5px] w-full bg-[#0e0d0d] transition-all duration-300 ease-in-out ${
                isOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0'
              }`}
            />
          </span>
        </button>
      </nav>

      {/* Затемнення фону (backdrop) */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={`fixed inset-x-0 top-16 bottom-0 z-40 bg-black/20 backdrop-blur-[2px] transition-opacity duration-300 ease-in-out md:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Випадаюче мобільне меню */}
      <div
        id="mobile-navigation"
        className={`relative z-50 grid bg-[#FBFAF7] transition-[grid-template-rows,opacity] duration-300 ease-in-out md:hidden ${
          isOpen ? 'grid-rows-[1fr] border-b border-[#e8e5e6] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-6 px-4 pt-2 pb-6">
            <ul className="flex flex-col font-['Manrope:Regular',sans-serif] text-[16px] leading-[24px] font-normal text-[#2d2a2b]">
              {navigation.map(({ key, label }) => (
                <li key={key} className="border-b border-[#f0edee] last:border-b-0">
                  <a
                    href={href(key)}
                    onClick={closeMenu}
                    className={`flex min-h-12 items-center rounded-sm transition-colors hover:text-[#784784] ${focus}`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <a
              href={href('contacts')}
              onClick={closeMenu}
              className={`group flex min-h-11 w-full items-center justify-center rounded-md font-['Manrope:Regular',sans-serif] text-[14px] leading-[20px] font-normal text-[#fbfaf7] ${focus}`}
            >
              <span className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#3a3838] px-5 py-3 transition-colors group-hover:bg-[#141111]">
                Записатися
                <object
                  aria-hidden="true"
                  className="pointer-events-none block h-[14px] w-[14.59px] shrink-0"
                  data={`${assetPathPrefix}/d144f62700412d0e.svg`}
                  type="image/svg+xml"
                  tabIndex={-1}
                >
                  <span className="block text-center leading-[14px]">↗</span>
                </object>
              </span>
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
