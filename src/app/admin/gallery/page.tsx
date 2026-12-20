'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type GalleryItem = {
  id: string
  title: string
  image_url: string
  storage_path: string
  category: string
  sort_order: number
}

export default function AdminGalleryPage() {
  const supabase = createClient()
  const [items, setItems] = useState<GalleryItem[]>([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const loadItems = async () => {
    const { data } = await supabase
      .from('gallery')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (data) setItems(data)
  }

  useEffect(() => {
    loadItems()
  }, [])

  const notify = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 2500)
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    const ext = file.name.split('.').pop() || 'jpg'
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('gallery')
      .upload(filePath, file, { cacheControl: '3600', upsert: false })

    if (uploadError) {
      setUploading(false)
      notify(`Помилка завантаження: ${uploadError.message}`)
      return
    }

    const { data: publicUrlData } = supabase.storage
      .from('gallery')
      .getPublicUrl(filePath)

    const { data, error: insertError } = await supabase
      .from('gallery')
      .insert({
        title: title.trim(),
        category: category.trim(),
        image_url: publicUrlData.publicUrl,
        storage_path: filePath,
        sort_order: items.length + 1,
      })
      .select()
      .single()

    setUploading(false)
    if (insertError) {
      notify(`Помилка запису: ${insertError.message}`)
      return
    }

    if (data) setItems((prev) => [data, ...prev])
    setTitle('')
    setCategory('')
    setFile(null)
    notify('Фото додано до галереї')
  }

  const handleDelete = async (item: GalleryItem) => {
    if (!confirm('Видалити фото з галереї?')) return

    await supabase.storage.from('gallery').remove([item.storage_path])
    const { error } = await supabase.from('gallery').delete().eq('id', item.id)

    if (!error) {
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      notify('Фото видалено')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-[#181617]">Галерея робіт</h1>
      <p className="mt-1 text-sm text-[#555152]">
        Завантажуй фото у Supabase Storage та керуй списком на сайті.
      </p>

      {message && (
        <div className="fixed right-6 bottom-6 z-50 rounded-lg bg-[#211e1f] px-4 py-3 text-sm text-white shadow-lg">
          {message}
        </div>
      )}

      <form
        onSubmit={handleUpload}
        className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#e6dde8] bg-white p-6 md:grid-cols-4"
      >
        <input
          type="text"
          placeholder="Назва роботи"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Категорія (напр. AirTouch)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
        />
        <input
          type="file"
          accept="image/*"
          required
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="rounded-lg border border-[#dcd4de] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={uploading}
          className="cursor-pointer rounded-lg bg-[#784784] px-4 py-2 text-sm font-medium text-white hover:bg-[#61386b] disabled:opacity-50"
        >
          {uploading ? 'Завантаження...' : 'Завантажити'}
        </button>
      </form>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-xl border border-[#e6dde8] bg-white"
          >
            <img
              src={item.image_url}
              alt={item.title || 'Робота салону'}
              className="h-56 w-full object-cover"
            />
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#181617]">
                  {item.title || 'Без назви'}
                </p>
                {item.category && (
                  <p className="text-xs text-[#757072]">{item.category}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
              >
                Видалити
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}