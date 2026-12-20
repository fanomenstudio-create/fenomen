'use client'

import { useEffect, useMemo, useState } from 'react'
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
  span: SpanType
  image_url: string
  public_id: string
  before_url: string
  before_public_id: string
  after_url: string
  after_public_id: string
  sort_order: number
}


type CloudinaryUploadResponse = {
  secure_url?: string
  public_id?: string
  error?: { message?: string }
}

async function uploadToCloudinary(file: File) {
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
  const supabase = createClient()
  const [items, setItems] = useState<GalleryRow[]>([])
  const [loading, setLoading] = useState(true)

  const [kind, setKind] = useState<KindType>('photo')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<PhotoCategory>('Фарбування')
  const [span, setSpan] = useState<SpanType>('normal')

  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [beforeFile, setBeforeFile] = useState<File | null>(null)
  const [afterFile, setAfterFile] = useState<File | null>(null)

  const [filterCategory, setFilterCategory] = useState<string>('Всі')
  const [searchQuery, setSearchQuery] = useState('')

  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const notify = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 3000)
  }

  const loadItems = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) {
      notify(`Помилка завантаження списку: ${error.message}`)
    } else if (data) {
      setItems(data as GalleryRow[])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadItems()
  }, [])

  const stats = useMemo(() => {
    const photos = items.filter((i) => i.kind === 'photo').length
    const comparisons = items.filter((i) => i.kind === 'comparison').length
    const byCategory = CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
      acc[cat] = items.filter((i) => i.kind === 'photo' && i.category === cat).length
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
            ? item.kind === 'comparison'
            : item.kind === 'photo' && item.category === filterCategory

      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)

      return matchesCat && matchesSearch
    })
  }, [items, filterCategory, searchQuery])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    try {
      let payload: Partial<GalleryRow> = {
        kind,
        title: title.trim() || 'Робота салону FENOMEN',
        category: kind === 'comparison' ? 'До і після' : category,
        span,
        sort_order: items.length + 1,
      }

      if (kind === 'photo') {
        if (!photoFile) throw new Error('Обери фото')
        const uploaded = await uploadToCloudinary(photoFile)
        payload = {
          ...payload,
          image_url: uploaded.url,
          public_id: uploaded.publicId,
        }
      } else {
        if (!beforeFile || !afterFile) {
          throw new Error('Обери обидва фото: «До» і «Після»')
        }
        const [beforeUp, afterUp] = await Promise.all([
          uploadToCloudinary(beforeFile),
          uploadToCloudinary(afterFile),
        ])
        payload = {
          ...payload,
          before_url: beforeUp.url,
          before_public_id: beforeUp.publicId,
          after_url: afterUp.url,
          after_public_id: afterUp.publicId,
        }
      }

      const { data, error } = await supabase
        .from('gallery')
        .insert(payload)
        .select()
        .single()

      if (error) throw new Error(error.message)

      setItems((prev) => [data as GalleryRow, ...prev])
      setTitle('')
      setPhotoFile(null)
      setBeforeFile(null)
      setAfterFile(null)
      notify('Додано до галереї')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Помилка збереження')
    } finally {
      setUploading(false)
    }
  }

  const handleUpdateMeta = async (
    id: string,
    patch: Partial<Pick<GalleryRow, 'title' | 'category' | 'span' | 'sort_order'>>
  ) => {
    const { error } = await supabase.from('gallery').update(patch).eq('id', id)
    if (error) {
      notify(`Помилка оновлення: ${error.message}`)
      return
    }
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
    notify('Зміни збережено')
  }

  const handleDelete = async (item: GalleryRow) => {
    if (!confirm(`Видалити «${item.title || 'роботу'}» з галереї та Cloudinary?`)) return

    setDeletingId(item.id)
    const publicIds =
      item.kind === 'comparison'
        ? [item.before_public_id, item.after_public_id]
        : [item.public_id]

    try {
      await fetch('/api/cloudinary/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicIds }),
      })
    } catch {
      // Навіть якщо файл уже видалено в Cloudinary, не блокуємо чистку БД
    }

    const { error } = await supabase.from('gallery').delete().eq('id', item.id)
    setDeletingId(null)

    if (error) {
      notify(`Помилка видалення: ${error.message}`)
      return
    }

    setItems((prev) => prev.filter((i) => i.id !== item.id))
    notify('Видалено')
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

      {/* Форма завантаження */}
      <form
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
            <div className="flex items-center text-sm text-[#555152] md:col-span-2">
              Категорія автоматично: «До і після»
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

      {/* Фільтри та пошук по наявних фото */}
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

      {/* Список наявних робіт */}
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
              className="flex flex-col overflow-hidden rounded-xl border border-[#e6dde8] bg-white"
            >
              <div className="relative">
                {item.kind === 'comparison' ? (
                  <div className="grid h-52 grid-cols-2">
                    <img src={item.before_url} alt="До" className="h-full w-full object-cover" />
                    <img src={item.after_url} alt="Після" className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-52 w-full object-cover"
                  />
                )}
                <span className="absolute top-2.5 left-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
                  {item.kind === 'comparison' ? 'До / Після' : item.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-2.5">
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
                      className="mt-1 w-full rounded-md border border-[#dcd4de] px-2.5 py-1.5 text-sm text-[#181617]"
                    />
                  </label>

                  {item.kind === 'photo' && (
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