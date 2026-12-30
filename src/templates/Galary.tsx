'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

const assetPathPrefix = '/assets'
const filters = ['Всі', 'Фарбування', 'Блонд', 'Стрижки', 'Зачіски', 'Брови', 'До і після'] as const
type Filter = (typeof filters)[number]
type PhotoCategory = Exclude<Filter, 'Всі' | 'До і після'>

const MAX_COMPARISONS_IN_ALL = 4

export type GalleryPhoto = {
  id: string
  image: string
  title: string
  category: PhotoCategory
  span?: 'normal' | 'tall' | 'wide'
}

export type GalleryComparison = {
  id: string
  title: string
  before: string | null
  after: string | null
  category?: string | null
  secondaryCategory?: string | null
  secondary_category?: string | null
  before_url?: string | null
  after_url?: string | null
}

export type GalaryProps = {
  photos?: GalleryPhoto[]
  comparisons?: GalleryComparison[]
}

const defaultPhotos: GalleryPhoto[] = [
  { id: 'p-1', image: 'img_1.webp', title: 'Балаяж на довге волосся FENOMEN', category: 'Фарбування' },
  { id: 'p-2', image: 'img_1.webp', title: 'Платиновий блонд каре FENOMEN', category: 'Блонд' },
  { id: 'p-3', image: 'img_1.webp', title: 'Текстурне каре FENOMEN', category: 'Стрижки' },
  { id: 'p-4', image: 'img_1.webp', title: 'Святкова зачіска FENOMEN', category: 'Зачіски' },
]

const defaultComparisons: GalleryComparison[] = [
  { id: 'c-1', title: 'Вихід з чорного кольору в блонд FENOMEN', before: 'img_1.webp', after: 'img_2.webp', secondaryCategory: 'Блонд' },
  { id: 'c-2', title: 'Оновлення тону та блиску FENOMEN', before: 'img_1.webp', after: 'img_2.webp', secondaryCategory: 'Фарбування' },
  { id: 'c-3', title: 'Корекція форми та фарбування FENOMEN', before: 'img_1.webp', after: 'img_2.webp' },
  { id: 'c-4', title: 'Реконструкція та блонд FENOMEN', before: 'img_1.webp', after: 'img_2.webp' },
]

function normalizeCategory(value?: string | null) {
  return (value ?? '').trim().toLowerCase()
}

function resolveImageSrc(src?: string | null) {
  if (!src) return ''
  if (/^https?:\/\//i.test(src) || src.startsWith('/')) return src
  return `${assetPathPrefix}/${src}`
}

const card = 'relative isolate overflow-hidden rounded-xl bg-[#F3EFEA] ring-1 ring-[#211E1F]/8'
const badge =
  'absolute rounded-md border border-[#FBFAF7] bg-[#FBFAF7]/90 px-2.5 py-1 text-[10px] leading-[1.5] tracking-[1.8px] uppercase text-[#211E1F] ring-1 ring-[#FBFAF7]'
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#784784]'

function GalleryImage({
  image,
  title,
  zoom,
  mode = 'natural',
  fit = 'contain',
  className = '',
}: {
  image?: string | null
  title: string
  zoom?: boolean
  mode?: 'natural' | 'fill'
  fit?: 'contain' | 'cover'
  className?: string
}) {
  const resolvedSrc = resolveImageSrc(image)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(!resolvedSrc)

  useEffect(() => {
    if (!resolvedSrc) {
      setFailed(true)
      setLoaded(true)
      return
    }

    setFailed(false)
    setLoaded(false)

    const el = imgRef.current
    if (!el) return

    const syncFromCache = () => {
      if (!el.complete) return
      if (el.naturalWidth > 0) {
        setFailed(false)
        setLoaded(true)
      } else {
        setFailed(true)
        setLoaded(true)
      }
    }

    syncFromCache()
    const raf = requestAnimationFrame(syncFromCache)
    return () => cancelAnimationFrame(raf)
  }, [resolvedSrc])

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={`${title}: фото недоступне`}
        className="grid h-full min-h-[220px] w-full place-items-center bg-[#F3EFEA] p-4 text-center text-sm text-[#423f40]"
      >
        Фото недоступне
      </div>
    )
  }

  return (
    <div className={`relative w-full overflow-hidden bg-[#F3EFEA] ${mode === 'fill' ? 'h-full' : ''}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className={`gallery-shimmer ${
            mode === 'fill' ? 'absolute inset-0 z-[2]' : 'h-[320px] w-full'
          }`}
        />
      )}

      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={title}
        onLoad={() => {
          setFailed(false)
          setLoaded(true)
        }}
        onError={() => {
          setFailed(true)
          setLoaded(true)
        }}
        draggable={false}
        decoding="async"
        className={`relative z-[1] select-none transition-[opacity,transform] duration-500 ease-out ${
          mode === 'fill'
            ? `h-full w-full ${fit === 'cover' ? 'object-cover object-top' : 'object-contain object-center'}`
            : 'mx-auto block h-auto w-full bg-[#F3EFEA] object-contain object-center'
        } ${loaded ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'} ${
          zoom ? 'group-hover:scale-[1.025]' : ''
        } ${className}`}
      />
    </div>
  )
}

function PhotoCard({
  photo,
  index,
  onOpen,
}: {
  photo: GalleryPhoto
  index: number
  onOpen: (photo: GalleryPhoto) => void
}) {
  return (
    <figure
      style={{ animationDelay: `${Math.min(index * 70, 350)}ms` }}
      className={`${card} gallery-card-enter group flex h-full w-full flex-col justify-center`}
    >
      <button
        type="button"
        onClick={() => onOpen(photo)}
        aria-label={`Відкрити фото: ${photo.title}`}
        className={`block h-full w-full cursor-zoom-in text-left ${focusRing}`}
      >
        <GalleryImage image={photo.image} title={photo.title} zoom mode="natural" />
      </button>

      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3.5 pt-10 pb-3 text-sm leading-5 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <span className="block truncate">{photo.title}</span>
      </figcaption>
    </figure>
  )
}

function ComparisonCard({
  item,
  index,
  position,
  onChange,
}: {
  item: GalleryComparison
  index: number
  position: number
  onChange: (position: number) => void
}) {
  const beforeSrc = item.before ?? item.before_url ?? null
  const afterSrc = item.after ?? item.after_url ?? null

  return (
    <figure
      style={{ animationDelay: `${Math.min(index * 70, 350)}ms` }}
      className={`${card} gallery-card-enter group aspect-[3/4] w-full sm:aspect-[4/5] focus-within:ring-2 focus-within:ring-gallery-accent focus-within:ring-offset-2 focus-within:ring-offset-[#FBFAF7]`}
    >
      <div className="absolute inset-0 z-[1]">
        <GalleryImage image={afterSrc} title={`${item.title} — після`} mode="fill" fit="contain" />
      </div>

      <div
        className="absolute inset-0 z-[2]"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <GalleryImage image={beforeSrc} title={`${item.title} — до`} mode="fill" fit="contain" />
      </div>

      <span className={`${badge} pointer-events-none top-3 left-3 z-[4]`}>До</span>
      <span className={`${badge} pointer-events-none top-3 right-3 z-[4]`}>Після</span>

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
        onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="pointer-events-auto absolute inset-0 z-20 m-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:size-px [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
      />
    </figure>
  )
}

function PhotoModal({
  photo,
  onClose,
}: {
  photo: GalleryPhoto | null
  onClose: () => void
}) {
  const modalImgRef = useRef<HTMLImageElement | null>(null)
  const [modalLoaded, setModalLoaded] = useState(false)
  const resolvedSrc = photo ? resolveImageSrc(photo.image) : ''

  useEffect(() => {
    if (!photo) return

    setModalLoaded(false)
    const el = modalImgRef.current
    const syncFromCache = () => {
      if (el?.complete && el.naturalWidth > 0) {
        setModalLoaded(true)
      }
    }

    syncFromCache()
    const raf = requestAnimationFrame(syncFromCache)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [photo, resolvedSrc, onClose])

  if (!photo) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
      className="gallery-modal-enter fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[90vh] max-w-[92vw] flex-col items-center gap-3"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити фото"
          className={`absolute -top-11 right-0 flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-xl leading-none text-white transition-colors hover:bg-white/25 ${focusRing}`}
        >
          ×
        </button>

        {!modalLoaded && (
          <div className="gallery-shimmer h-[60vh] w-[min(80vw,520px)] rounded-lg" />
        )}

        <img
          key={photo.id}
          ref={modalImgRef}
          src={resolvedSrc}
          alt={photo.title}
          onLoad={() => setModalLoaded(true)}
          className={`max-h-[82vh] w-auto max-w-full rounded-lg object-contain shadow-2xl transition-opacity duration-300 ${
            modalLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="text-center text-white">
          <p className="text-sm font-medium">{photo.title}</p>
          <p className="text-xs text-white/70">{photo.category}</p>
        </div>
      </div>
    </div>
  )
}

export default function Galary({
  photos = defaultPhotos,
  comparisons = defaultComparisons,
}: GalaryProps) {
  const [filter, setFilter] = useState<Filter>('Всі')
  const [showAll, setShowAll] = useState(false)
  const [positions, setPositions] = useState<Record<string, number>>({})
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null)

  const isAllTab = filter === 'Всі'
  const isComparisonTab = filter === 'До і після'
  const activeFilterKey = normalizeCategory(filter)

  const normalizedComparisons = useMemo(
    () =>
      comparisons.map((item) => {
        const rawSecondary = item.secondaryCategory ?? item.secondary_category ?? null
        const normalizedSecondary = normalizeCategory(rawSecondary)
        const normalizedPrimary = normalizeCategory(item.category)
        return {
          ...item,
          normalizedSecondary,
          normalizedPrimary,
        }
      }),
    [comparisons]
  )

  const filteredPhotos =
    isAllTab || isComparisonTab
      ? []
      : photos.filter((photo) => normalizeCategory(photo.category) === activeFilterKey)

  const filteredComparisons =
    isAllTab || isComparisonTab
      ? normalizedComparisons
      : normalizedComparisons.filter(
          (item) =>
            item.normalizedSecondary === activeFilterKey ||
            (item.normalizedPrimary !== 'до і після' && item.normalizedPrimary === activeFilterKey)
        )

  const shownPhotos = filteredPhotos
  const shownComparisons =
    isAllTab && !showAll
      ? filteredComparisons.slice(0, MAX_COMPARISONS_IN_ALL)
      : filteredComparisons

  const hasMoreInAll =
    isAllTab && filteredComparisons.length > MAX_COMPARISONS_IN_ALL

  const isEmpty = shownPhotos.length === 0 && shownComparisons.length === 0

  return (
    <section
      id="gallery"
      aria-labelledby="portfolio-title"
      className="bg-[#FBFAF7] px-4 py-12 font-gallery font-normal text-gallery-ink sm:px-8 lg:py-24"
      lang="uk"
    >
      <style jsx global>{`
        @keyframes galleryCardEnter {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes galleryShimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        @keyframes galleryModalEnter {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .gallery-card-enter {
          animation: galleryCardEnter 460ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .gallery-shimmer {
          background: linear-gradient(
            90deg,
            #ede8e2 25%,
            #f8f5f1 50%,
            #ede8e2 75%
          );
          background-size: 200% 100%;
          animation: galleryShimmer 1.35s ease-in-out infinite;
        }

        .gallery-modal-enter {
          animation: galleryModalEnter 220ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .gallery-card-enter,
          .gallery-shimmer,
          .gallery-modal-enter {
            animation: none;
          }
        }
      `}</style>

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

        {isEmpty ? (
          <div
            id="portfolio-grid"
            className="rounded-xl border border-dashed border-[#dcd4de] bg-[#F3EFEA] p-10 text-center text-sm text-[#555152]"
          >
            У цій категорії поки немає робіт.
          </div>
        ) : (
          <div
            key={`${filter}-${showAll}`}
            id="portfolio-grid"
            className="grid grid-cols-1 items-stretch gap-3 pt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
          >
            {shownPhotos.map((photo, index) => (
              <PhotoCard key={photo.id} photo={photo} index={index} onOpen={setSelectedPhoto} />
            ))}
            {shownComparisons.map((item, index) => (
              <ComparisonCard
                key={item.id}
                item={item}
                index={index}
                position={positions[item.id] ?? 50}
                onChange={(value) => setPositions((previous) => ({ ...previous, [item.id]: value }))}
              />
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-xs leading-4 text-[#555152]">
            {isAllTab || isComparisonTab
              ? 'У картках «До / Після» можна потягнути повзунок. Окремі фото доступні у вибраній категорії.'
              : 'Натисніть на фото, щоб відкрити його у повному розмірі.'}
          </p>

          {hasMoreInAll && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className={`cursor-pointer rounded-full bg-gallery-surface px-4 py-2 text-xs font-medium text-[#211E1F] transition-colors hover:bg-[#ece7e3] ${focusRing}`}
            >
              {showAll ? 'Згорнути до 4 робіт' : 'Показати всі «До / Після»'}
            </button>
          )}
        </div>
      </div>

      <PhotoModal photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
    </section>
  )
}