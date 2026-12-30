'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = ['Фарбування', 'Блонд', 'Стрижки', 'Зачіски', 'Брови'] as const
type PhotoCategory = (typeof CATEGORIES)[number]
type SpanType = 'normal' | 'tall' | 'wide'
type KindType = 'photo' | 'comparison'

type GalleryRow = {
  id: string
  kind: KindType
  title: string
  category: string
  secondary_category?: string | null
  span: SpanType
  image_url: string | null
  storage_path?: string | null
  public_id: string | null
  before_url: string | null
  before_public_id: string | null
  after_url: string | null
  after_public_id: string | null
  sort_order: number
}

type CloudinaryUploadResponse = {
  secure_url?: string
  public_id?: string
  error?: { message?: string }
}

const MAX_FILE_SIZE_MB = 10

function validateImageFile(file: File) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Оберіть файл зображення (JPG, PNG, WEBP)')
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`Файл завеликий (максимум ${MAX_FILE_SIZE_MB} МБ)`)
  }
}

async function uploadToCloudinary(file: File) {
  validateImageFile(file)

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

  if (!cloudName || !preset) {
    throw new Error('Не задано NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME або UPLOAD_PRESET')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', preset)

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body: formData }
  )

  const data = (await res.json()) as CloudinaryUploadResponse
  if (!res.ok || !data.secure_url || !data.public_id) {
    throw new Error(data.error?.message || 'Помилка завантаження в Cloudinary')
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
  }
}

export default function AdminGalleryPage() {
  const supabase = useMemo(() => createClient(), [])

  const [items, setItems] = useState<GalleryRow[]>([])
  const [savedTitles, setSavedTitles] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  const [kind, setKind] = useState<KindType>('photo')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<PhotoCategory>('Фарбування')
  const [secondaryCategory, setSecondaryCategory] = useState<string>('')
  const [span, setSpan] = useState<SpanType>('normal')

  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [beforeFile, setBeforeFile] = useState<File | null>(null)
  const [afterFile, setAfterFile] = useState<File | null>(null)
  const [formKey, setFormKey] = useState(0)

  const [filterCategory, setFilterCategory] = useState<string>('Всі')
  const [searchQuery, setSearchQuery] = useState('')

  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const notify = useCallback((text: string) => {
    setMessage(text)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setMessage(null), 3000)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const loadItems = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) {
      notify(`Помилка завантаження списку: ${error.message}`)
    } else if (data) {
      const rows = data as GalleryRow[]
      setItems(rows)
      setSavedTitles(Object.fromEntries(rows.map((r) => [r.id, r.title ?? ''])))
    }
    setLoading(false)
  }, [supabase, notify])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  const stats = useMemo(() => {
    const photos = items.filter((i) => i.kind === 'photo').length
    const comparisons = items.filter((i) => i.kind === 'comparison').length
    const byCategory = CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
      acc[cat] = items.filter(
        (i) => i.category === cat || (i.kind === 'comparison' && i.secondary_category === cat)
      ).length
      return acc
    }, {})
    return { total: items.length, photos, comparisons, byCategory }
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const matchesCat =
        filterCategory === 'Всі'
          ? true
          : filterCategory === 'До і після'
            ? item.kind === 'comparison' || item.category === 'До і після'
            : item.category === filterCategory ||
              (item.kind === 'comparison' && item.secondary_category === filterCategory)

      const matchesSearch =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.secondary_category || '').toLowerCase().includes(q)

      return matchesCat && matchesSearch
    })
  }, [items, filterCategory, searchQuery])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (uploading) return
    setUploading(true)

    try {
      const nextSortOrder =
        items.reduce((max, item) => Math.max(max, Number(item.sort_order) || 0), 0) + 1

      const basePayload = {
        kind,
        title: title.trim() || 'Робота салону FENOMEN',
        category: kind === 'comparison' ? 'До і після' : category,
        secondary_category: kind === 'comparison' ? secondaryCategory || null : null,
        span: kind === 'comparison' ? ('normal' as SpanType) : span,
        sort_order: nextSortOrder,
        storage_path: '',
      }

      let insertPayload: Omit<GalleryRow, 'id'>

      if (kind === 'photo') {
        if (!photoFile) throw new Error('Обери фото')
        const uploaded = await uploadToCloudinary(photoFile)
        insertPayload = {
          ...basePayload,
          image_url: uploaded.url,
          public_id: uploaded.publicId,
          before_url: null,
          before_public_id: null,
          after_url: null,
          after_public_id: null,
        }
      } else {
        if (!beforeFile || !afterFile) {
          throw new Error('Обери обидва фото: «До» і «Після»')
        }
        const [beforeUp, afterUp] = await Promise.all([
          uploadToCloudinary(beforeFile),
          uploadToCloudinary(afterFile),
        ])
        insertPayload = {
          ...basePayload,
          image_url: null,
          public_id: null,
          before_url: beforeUp.url,
          before_public_id: beforeUp.publicId,
          after_url: afterUp.url,
          after_public_id: afterUp.publicId,
        }
      }

      const { data, error } = await supabase
        .from('gallery')
        .insert(insertPayload)
        .select()
        .single()

      if (error) throw new Error(error.message)

      const created = data as GalleryRow
      setItems((prev) => [created, ...prev])
      setSavedTitles((prev) => ({ ...prev, [created.id]: created.title ?? '' }))
      setTitle('')
      setSecondaryCategory('')
      setPhotoFile(null)
      setBeforeFile(null)
      setAfterFile(null)
      setFormKey((k) => k + 1)
      notify('Додано до галереї')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Помилка збереження')
    } finally {
      setUploading(false)
    }
  }

  const handleUpdateMeta = async (
    id: string,
    patch: Partial<Pick<GalleryRow, 'title' | 'category' | 'secondary_category' | 'span' | 'sort_order'>>
  ) => {
    if (typeof patch.title === 'string') {
      const trimmed = patch.title.trim() || 'Робота салону FENOMEN'
      if (trimmed === (savedTitles[id] ?? '')) {
        setItems((prev) =>
          prev.map((item) => (item.id === id ? { ...item, title: trimmed } : item))
        )
        return
      }
      patch = { ...patch, title: trimmed }
    }

    if (typeof patch.sort_order === 'number') {
      const normalizedOrder = Number.isFinite(patch.sort_order) ? Math.max(0, patch.sort_order) : 0
      patch = { ...patch, sort_order: normalizedOrder }
    }

    const { error } = await supabase.from('gallery').update(patch).eq('id', id)
    if (error) {
      notify(`Помилка оновлення: ${error.message}`)
      return
    }

    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
    if (typeof patch.title === 'string') {
      setSavedTitles((prev) => ({ ...prev, [id]: patch.title! }))
    }
    notify('Зміни збережено')
  }

  const handleDelete = async (item: GalleryRow) => {
    if (deletingId) return
    if (!confirm(`Видалити «${item.title || 'роботу'}» з галереї та Cloudinary?`)) return

    setDeletingId(item.id)
    const publicIds = (
      item.kind === 'comparison'
        ? [item.before_public_id, item.after_public_id]
        : [item.public_id]
    ).filter((id): id is string => Boolean(id))

    let cloudinaryFailed = false
    if (publicIds.length > 0) {
      try {
        const res = await fetch('/api/cloudinary/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ publicIds }),
        })
        if (!res.ok) cloudinaryFailed = true
      } catch {
        cloudinaryFailed = true
      }
    }

    const { error } = await supabase.from('gallery').delete().eq('id', item.id)
    setDeletingId(null)

    if (error) {
      notify(`Помилка видалення: ${error.message}`)
      return
    }

    setItems((prev) => prev.filter((i) => i.id !== item.id))
    setSavedTitles((prev) => {
      const next = { ...prev }
      delete next[item.id]
      return next
    })
    notify(
      cloudinaryFailed
        ? 'Видалено з БД, але перевірте видалення в Cloudinary'
        : 'Видалено'
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#181617]">Галерея робіт</h1>
          <p className="mt-1 text-sm text-[#555152]">
            Файли зберігаються у Cloudinary, а назви, категорії та порядок — у Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-white px-3 py-1.5 font-medium text-[#181617] ring-1 ring-[#e6dde8]">
            Всього: {stats.total}
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 text-[#555152] ring-1 ring-[#e6dde8]">
            Фото: {stats.photos}
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 text-[#555152] ring-1 ring-[#e6dde8]">
            До / Після: {stats.comparisons}
          </span>
        </div>
      </div>

      {message && (
        <div className="fixed right-6 bottom-6 z-50 rounded-lg bg-[#211e1f] px-4 py-3 text-sm text-white shadow-lg">
          {message}
        </div>
      )}

      <form
        key={formKey}
        onSubmit={handleUpload}
        className="mt-6 space-y-4 rounded-xl border border-[#e6dde8] bg-white p-6"
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setKind('photo')}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm ${
              kind === 'photo' ? 'bg-[#784784] text-white' : 'bg-[#f4edf6] text-[#211e1f]'
            }`}
          >
            Звичайне фото
          </button>
          <button
            type="button"
            onClick={() => setKind('comparison')}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm ${
              kind === 'comparison' ? 'bg-[#784784] text-white' : 'bg-[#f4edf6] text-[#211e1f]'
            }`}
          >
            До / Після
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            type="text"
            placeholder="Назва роботи"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
          />

          {kind === 'photo' ? (
            <>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PhotoCategory)}
                className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={span}
                onChange={(e) => setSpan(e.target.value as SpanType)}
                className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
              >
                <option value="normal">Формат: стандарт (1x1)</option>
                <option value="tall">Формат: висока (tall)</option>
                <option value="wide">Формат: широка (wide)</option>
              </select>
            </>
          ) : (
            <div className="flex flex-col gap-2 md:col-span-2 sm:flex-row sm:items-center sm:gap-3">
              <select
                value={secondaryCategory}
                onChange={(e) => setSecondaryCategory(e.target.value)}
                aria-label="Додаткова категорія для До / Після"
                className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
              >
                <option value="">Додаткова категорія: немає</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    + {c}
                  </option>
                ))}
              </select>
              <span className="text-xs text-[#555152]">
                Основна завжди «До і після». За бажанням додайте 1 категорію.
              </span>
            </div>
          )}
        </div>

        {kind === 'photo' ? (
          <input
            type="file"
            accept="image/*"
            required
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            className="block w-full rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="text-xs text-[#555152]">
              Фото «До»
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setBeforeFile(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs text-[#555152]">
              Фото «Після»
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setAfterFile(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
              />
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="cursor-pointer rounded-lg bg-[#211e1f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#141111] disabled:opacity-50"
        >
          {uploading ? 'Завантаження в Cloudinary...' : 'Завантажити та зберегти'}
        </button>
      </form>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['Всі', ...CATEGORIES, 'До і після'] as const).map((label) => {
            const count =
              label === 'Всі'
                ? stats.total
                : label === 'До і після'
                  ? stats.comparisons
                  : stats.byCategory[label] ?? 0
            const active = filterCategory === label

            return (
              <button
                key={label}
                type="button"
                onClick={() => setFilterCategory(label)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#211e1f] text-white'
                    : 'bg-white text-[#423f40] ring-1 ring-[#e6dde8] hover:bg-[#f4edf6]'
                }`}
              >
                {label} ({count})
              </button>
            )
          })}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Пошук за назвою..."
          className="w-full rounded-lg border border-[#dcd4de] bg-white px-3 py-1.5 text-sm sm:w-60"
        />
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-[#555152]">Завантаження списку...</p>
      ) : filteredItems.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#dcd4de] bg-white p-10 text-center text-sm text-[#555152]">
          У цьому фільтрі ще немає робіт.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="relative z-0 flex h-full flex-col overflow-hidden rounded-xl border border-[#e6dde8] bg-white"
            >
              <div className="relative z-0 h-52 shrink-0 bg-[#f6f2f7]">
                {item.kind === 'comparison' ? (
                  <div className="grid h-full grid-cols-2 divide-x divide-white/60">
                    <div className="relative h-full overflow-hidden">
                      {item.before_url && (
                        <img
                          src={item.before_url}
                          alt="До"
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                      <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        До
                      </span>
                    </div>
                    <div className="relative h-full overflow-hidden">
                      {item.after_url && (
                        <img
                          src={item.after_url}
                          alt="Після"
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                      <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        Після
                      </span>
                    </div>
                  </div>
                ) : (
                  item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover object-top"
                    />
                  )
                )}
                <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
                  {item.kind === 'comparison'
                    ? item.secondary_category
                      ? `До / Після · +${item.secondary_category}`
                      : 'До / Після'
                    : item.category}
                </span>
              </div>

              <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 bg-white p-4">
                <div className="space-y-3">
                  <label className="block text-[11px] font-medium text-[#757072]">
                    Назва
                    <input
                      value={item.title}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((row) =>
                            row.id === item.id ? { ...row, title: e.target.value } : row
                          )
                        )
                      }
                      onBlur={(e) => handleUpdateMeta(item.id, { title: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') e.currentTarget.blur()
                      }}
                      className="mt-1 w-full rounded-md border border-[#dcd4de] bg-white px-2.5 py-1.5 text-sm text-[#181617]"
                    />
                  </label>

                  {item.kind === 'photo' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block text-[11px] font-medium text-[#757072]">
                        Категорія
                        <select
                          value={item.category}
                          onChange={(e) =>
                            handleUpdateMeta(item.id, { category: e.target.value })
                          }
                          className="mt-1 w-full rounded-md border border-[#dcd4de] bg-white px-2 py-1.5 text-xs text-[#181617]"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-[11px] font-medium text-[#757072]">
                        Формат
                        <select
                          value={item.span}
                          onChange={(e) =>
                            handleUpdateMeta(item.id, { span: e.target.value as SpanType })
                          }
                          className="mt-1 w-full rounded-md border border-[#dcd4de] bg-white px-2 py-1.5 text-xs text-[#181617]"
                        >
                          <option value="normal">1x1</option>
                          <option value="tall">tall</option>
                          <option value="wide">wide</option>
                        </select>
                      </label>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block text-[11px] font-medium text-[#757072]">
                        Дод. категорія
                        <select
                          value={item.secondary_category ?? ''}
                          onChange={(e) =>
                            handleUpdateMeta(item.id, {
                              secondary_category: e.target.value || null,
                            })
                          }
                          className="mt-1 w-full rounded-md border border-[#dcd4de] bg-white px-2 py-1.5 text-xs text-[#181617]"
                        >
                          <option value="">Немає</option>
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-[11px] font-medium text-[#757072]">
                        Порядок
                        <input
                          type="number"
                          min={0}
                          value={item.sort_order}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row) =>
                                row.id === item.id
                                  ? { ...row, sort_order: Number(e.target.value) || 0 }
                                  : row
                              )
                            )
                          }
                          onBlur={(e) =>
                            handleUpdateMeta(item.id, {
                              sort_order: Number(e.target.value) || 0,
                            })
                          }
                          className="mt-1 w-full rounded-md border border-[#dcd4de] bg-white px-2 py-1.5 text-xs text-[#181617]"
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#f0e9f2] pt-3 text-xs text-[#757072]">
                  <span>#{item.sort_order}</span>
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item)}
                    className="cursor-pointer rounded-md px-2.5 py-1 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === item.id ? 'Видалення...' : 'Видалити'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}