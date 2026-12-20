'use client'

import { useState } from 'react'

const assetPathPrefix = '/assets'
const filters = ['Всі', 'Фарбування', 'Блонд', 'Стрижки', 'Зачіски', 'Брови', 'До і після'] as const
type Filter = (typeof filters)[number]

const MAX_PHOTOS_IN_ALL = 4
const MAX_COMPARISONS_IN_ALL = 1

export type GalleryPhoto = {
  id: string
  image: string
  title: string
  category: Exclude<Filter, 'Всі' | 'До і після'>
  span?: 'normal' | 'tall' | 'wide'
}

export type GalleryComparison = {
  id: string
  title: string
  before: string
  after: string
}

export type GalaryProps = {
  photos?: GalleryPhoto[]
  comparisons?: GalleryComparison[]
}

const defaultPhotos: GalleryPhoto[] = [
  { id: 'p-1', image: 'img_1.webp', title: 'Балаяж на довге волосся FENOMEN', category: 'Фарбування', span: 'tall' },
  { id: 'p-2', image: 'img_1.webp', title: 'Платиновий блонд каре FENOMEN', category: 'Блонд' },
  { id: 'p-3', image: 'img_1.webp', title: 'Текстурне каре FENOMEN', category: 'Стрижки' },
  { id: 'p-4', image: 'img_1.webp', title: 'Святкова зачіска FENOMEN', category: 'Зачіски', span: 'tall' },
]

const defaultComparisons: GalleryComparison[] = [
  { id: 'c-1', title: 'Вихід з чорного кольору в блонд FENOMEN', before: 'img_1.webp', after: 'img_2.webp' },
]

function resolveImageSrc(src: string) {
  if (/^https?:\/\//i.test(src) || src.startsWith('/')) return src
  return `${assetPathPrefix}/${src}`
}

const card = 'relative isolate overflow-hidden rounded-lg bg-gallery-surface'
const badge =
  'absolute rounded-md border border-[#FBFAF7] bg-[#FBFAF7]/90 px-2.5 py-1 text-[10px] leading-[1.5] tracking-[1.8px] uppercase text-[#211E1F] ring-1 ring-[#FBFAF7]'
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

function GalleryImage({ image, title, zoom }: { image: string; title: string; zoom?: boolean }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`${title}: фото недоступне`}
        className="absolute inset-0 grid place-items-center bg-gallery-surface p-3 text-center text-sm text-[#423f40]"
      >
        Фото недоступне
      </div>
    )
  }

  return (
    <img
      src={resolveImageSrc(image)}
      alt={title}
      onError={() => setFailed(true)}
      draggable={false}
      decoding="async"
      className={`absolute inset-0 block size-full select-none object-cover object-top ${
        zoom ? 'group-hover:scale-105 motion-safe:transition-transform' : ''
      }`}
    />
  )
}

function PhotoCard({ photo }: { photo: GalleryPhoto }) {
  const spanClass =
    photo.span === 'tall'
      ? 'aspect-[3/4] lg:row-span-2 lg:aspect-auto lg:min-h-[460px]'
      : photo.span === 'wide'
        ? 'col-span-2 aspect-[4/3] lg:aspect-auto lg:min-h-[320px]'
        : 'aspect-[3/4]'

  return (
    <figure className={`${card} group ${spanClass}`}>
      <GalleryImage image={photo.image} title={photo.title} zoom />
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3.5 pt-10 pb-3 text-sm leading-5 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <span className="block truncate">{photo.title}</span>
      </figcaption>
    </figure>
  )
}

function ComparisonCard({
  item,
  position,
  onChange,
}: {
  item: GalleryComparison
  position: number
  onChange: (position: number) => void
}) {
  return (
    <figure
      className={`${card} group aspect-[3/4] focus-within:ring-2 focus-within:ring-gallery-accent focus-within:ring-offset-2 focus-within:ring-offset-[#FBFAF7]`}
    >
      {/* Базовий шар: фото «Після» (правіше лінії) */}
      <GalleryImage image={item.after} title={`${item.title} — після`} />

      {/* Верхній шар: фото «До», чітко обрізаний вертикальною лінією на position% */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <GalleryImage image={item.before} title={`${item.title} — до`} />
      </div>

      {/* Маркування «До» та «Після» — чорний текст + обводка кольору фону секції */}
      <span className={`${badge} pointer-events-none top-3 left-3`}>
        До
      </span>
      <span className={`${badge} pointer-events-none top-3 right-3`}>
        Після
      </span>

      {/* Розділювальна лінія та ручка повзунка */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-[5] grid w-0 place-items-center"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 left-0 w-[2px] -translate-x-1/2 bg-[#FBFAF7] shadow-[0_0_0_1px_rgba(33,30,31,0.45)]" />
        <div className="relative grid size-9 place-items-center rounded-full border-2 border-[#FBFAF7] bg-[#211E1F] text-[#FBFAF7] shadow-md">
          <span className="text-[11px] leading-none tracking-tighter">↔</span>
        </div>
      </div>

      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3.5 pt-10 pb-3 text-sm leading-5 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <span className="block truncate">{item.title}</span>
      </figcaption>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label={`Порівняння до і після: ${item.title}`}
        aria-valuetext={`${position}% фото «до», ${100 - position}% фото «після»`}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-px [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
      />
    </figure>
  )
}

export default function Galary({
  photos = defaultPhotos,
  comparisons = defaultComparisons,
}: GalaryProps) {
  const [filter, setFilter] = useState<Filter>('Всі')
  const [showAll, setShowAll] = useState(false)
  const [positions, setPositions] = useState<Record<string, number>>({})

  const showPhotos = filter !== 'До і після'
  const showComparisons = filter === 'Всі' || filter === 'До і після'

  const filteredPhotos =
    filter === 'Всі' ? photos : showPhotos ? photos.filter((photo) => photo.category === filter) : []
  const filteredComparisons = showComparisons ? comparisons : []

  const isLimitedAll = filter === 'Всі' && !showAll
  const shownPhotos = isLimitedAll ? filteredPhotos.slice(0, MAX_PHOTOS_IN_ALL) : filteredPhotos
  const shownComparisons = isLimitedAll
    ? filteredComparisons.slice(0, MAX_COMPARISONS_IN_ALL)
    : filteredComparisons

  const totalItems = filteredPhotos.length + filteredComparisons.length
  const hasMoreInAll =
    filter === 'Всі' &&
    (filteredPhotos.length > MAX_PHOTOS_IN_ALL ||
      filteredComparisons.length > MAX_COMPARISONS_IN_ALL)

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="bg-[#FBFAF7] px-4 py-12 font-gallery font-normal text-gallery-ink sm:px-8 lg:py-24"
      lang="uk"
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex shrink-0 flex-col gap-3">
            <p className="text-xs leading-4 tracking-[3.6px] text-gallery-accent uppercase">— Наші роботи</p>
            <h2 id="portfolio-title" className="font-gallery-heading text-[48px] leading-none font-normal ">
              Галерея <em className="font-gallery-italic text-gallery-accent italic">робіт</em>
            </h2>
          </div>

          <div role="group" aria-label="Фільтр галереї" className="flex flex-wrap gap-2 lg:justify-end">
            {filters.map((label) => {
              const active = label === filter
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  aria-controls="portfolio-grid"
                  onClick={() => {
                    setFilter(label)
                    setShowAll(false)
                  }}
                  className={`min-h-11 cursor-pointer rounded-full px-4 py-2 text-sm leading-5 transition-colors ${focusRing} ${
                    active
                      ? 'bg-[#211E1F] text-[#FBFAF7]'
                      : 'bg-gallery-surface text-[#423f40] hover:bg-[#ece7e3]'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </header>

        <div
          id="portfolio-grid"
          className="grid grid-cols-2 gap-3 pt-4 sm:gap-4 lg:grid-cols-4 lg:grid-flow-dense"
        >
          {shownPhotos.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} />
          ))}
          {shownComparisons.map((item) => (
            <ComparisonCard
              key={item.id}
              item={item}
              position={positions[item.id] ?? 50}
              onChange={(value) => setPositions((previous) => ({ ...previous, [item.id]: value }))}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-xs leading-4 text-[#555152]">
           У картках «До / Після» можна потягнути повзунок
          </p>

          {hasMoreInAll && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className={`cursor-pointer rounded-full bg-gallery-surface px-4 py-2 text-xs font-medium text-[#211E1F] transition-colors hover:bg-[#ece7e3] ${focusRing}`}
            >
              {showAll ? 'Згорнути до превʼю' : 'Показати всі роботи'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}