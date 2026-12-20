'use client'

import { useState } from 'react'

const assetPathPrefix = '/assets'
const filters = ['Всі', 'Фарбування', 'Блонд', 'Стрижки', 'Зачіски', 'Брови', 'До і після'] as const
type Filter = (typeof filters)[number]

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
  { id: 'p-5', image: 'img_1.webp', title: 'Корекція та фарбування брів FENOMEN', category: 'Брови' },
  { id: 'p-6', image: 'img_2.webp', title: 'Карамельне фарбування з блиском FENOMEN', category: 'Фарбування', span: 'wide' },
  { id: 'p-7', image: 'img_1.webp', title: 'Медовий блонд хвилі FENOMEN', category: 'Блонд' },
  { id: 'p-8', image: 'img_1.webp', title: 'Вечірня зачіска FENOMEN', category: 'Зачіски' },
  { id: 'p-9', image: 'img_1.webp', title: 'Чоловіча стрижка та борода FENOMEN', category: 'Стрижки' },
  { id: 'p-10', image: 'img_1.webp', title: 'Ламінування брів FENOMEN', category: 'Брови' },
]

const defaultComparisons: GalleryComparison[] = [
  { id: 'c-1', title: 'Вихід з чорного кольору в блонд FENOMEN', before: 'img_1.webp', after: 'img_2.webp' },
  { id: 'c-2', title: 'Лікування волосся FENOMEN', before: 'img_2.webp', after: 'img_1.webp' },
]

function resolveImageSrc(src: string) {
  if (/^https?:\/\//i.test(src) || src.startsWith('/')) return src
  return `${assetPathPrefix}/${src}`
}

const card = 'relative isolate overflow-hidden rounded-lg bg-gallery-surface'
const badge = 'absolute rounded-md px-2 py-1 text-[10px] leading-[1.5] tracking-[1.8px] uppercase'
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
      ? 'aspect-[4/5] lg:row-span-2 lg:aspect-auto lg:min-h-[420px]'
      : photo.span === 'wide'
        ? 'col-span-2 aspect-[16/10] lg:aspect-auto lg:min-h-[320px]'
        : 'aspect-[4/3]'

  return (
    <figure className={`${card} group ${spanClass}`}>
      <GalleryImage image={photo.image} title={photo.title} zoom />
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/80 via-black/40 to-transparent p-3 pt-8 text-sm leading-5 text-gallery-paper opacity-0 transition-opacity group-hover:opacity-100">
        <span className="truncate">{photo.title}</span>
        <span className="shrink-0 text-xs text-gallery-paper/80">{photo.category}</span>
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
      className={`${card} group col-span-2 aspect-[16/10] focus-within:ring-2 focus-within:ring-gallery-accent focus-within:ring-offset-2 focus-within:ring-offset-gallery-paper`}
    >
      <GalleryImage image={item.after} title={`${item.title} — після`} />
      <div
        className="absolute inset-0"
        style={
          position === 50
            ? {
                WebkitMaskImage: `url("${assetPathPrefix}/a21b2bb3fcc89b8f.svg")`,
                maskImage: `url("${assetPathPrefix}/a21b2bb3fcc89b8f.svg")`,
                WebkitMaskSize: '100% 100%',
                maskSize: '100% 100%',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
              }
            : { clipPath: `inset(0 ${100 - position}% 0 0)` }
        }
      >
        <GalleryImage image={item.before} title={`${item.title} — до`} />
      </div>

      <span className={`${badge} pointer-events-none top-3 left-3 bg-gallery-ink/70 text-gallery-paper`}>
        До
      </span>
      <span className={`${badge} pointer-events-none top-3 right-3 bg-gallery-paper/90 text-gallery-ink`}>
        Після
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 grid w-0 place-items-center"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 left-0 w-0.5 bg-gallery-paper/90" />
        <div className="absolute grid size-9 place-items-center rounded-full bg-gallery-paper">
          <img alt="" src={`${assetPathPrefix}/513349b0d319236d.svg`} />
        </div>
      </div>

      <figcaption
        className={`${badge} pointer-events-none bottom-3 left-3 max-w-[calc(100%-24px)] truncate bg-[#f1e8f0]/90 text-[#30242f]`}
      >
        {item.title}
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
  const [positions, setPositions] = useState<Record<string, number>>({})

  const showPhotos = filter !== 'До і після'
  const showComparisons = filter === 'Всі' || filter === 'До і після'

  const shownPhotos =
    filter === 'Всі' ? photos : showPhotos ? photos.filter((photo) => photo.category === filter) : []
  const shownComparisons = showComparisons ? comparisons : []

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
            <h2 id="portfolio-title" className="font-gallery-heading text-[48px] leading-none font-normal">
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
                  onClick={() => setFilter(label)}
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

        <p role="status" className="text-xs leading-4 text-[#555152]">
          Показано {shownPhotos.length + shownComparisons.length} з {photos.length + comparisons.length} робіт
          {shownComparisons.length > 0 && ' · у картках «До / Після» можна потягнути повзунок'}
        </p>
      </div>
    </section>
  )
}