'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type ServiceSubItem = {
  name: string
  price?: string
}

type ServiceRow = {
  id: string
  number: string
  title: string
  description: string
  details: ServiceSubItem[]
  sort_order: number
}

export default function AdminServicesPage() {
  const supabase = createClient()
  const [services, setServices] = useState<ServiceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const loadServices = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })

    if (!error && data) setServices(data)
    setLoading(false)
  }

  useEffect(() => {
    loadServices()
  }, [])

  const showNotice = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 2500)
  }

  // Оновлення полів категорії локально
  const updateField = (
    id: string,
    field: keyof Pick<ServiceRow, 'number' | 'title' | 'description' | 'sort_order'>,
    value: string | number
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    )
  }

  // Оновлення підпослуги
  const updateDetail = (
    serviceId: string,
    index: number,
    field: keyof ServiceSubItem,
    value: string
  ) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== serviceId) return s
        const nextDetails = [...(s.details || [])]
        nextDetails[index] = { ...nextDetails[index], [field]: value }
        return { ...s, details: nextDetails }
      })
    )
  }

  // Додати порожню підпослугу
  const addDetail = (serviceId: string) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === serviceId
          ? { ...s, details: [...(s.details || []), { name: '', price: '' }] }
          : s
      )
    )
  }

  // Видалити підпослугу
  const removeDetail = (serviceId: string, index: number) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== serviceId) return s
        return { ...s, details: s.details.filter((_, i) => i !== index) }
      })
    )
  }

  // Зберегти конкретну категорію в Supabase
  const saveService = async (service: ServiceRow) => {
    setSavingId(service.id)
    const cleanDetails = (service.details || []).filter((d) => d.name.trim() !== '')

    const { error } = await supabase
      .from('services')
      .update({
        number: service.number,
        title: service.title,
        description: service.description,
        sort_order: service.sort_order,
        details: cleanDetails,
      })
      .eq('id', service.id)

    setSavingId(null)
    if (error) {
      showNotice(`Помилка: ${error.message}`)
    } else {
      showNotice(`Збережено «${service.title}»`)
    }
  }

  // Додати нову категорію одразу в БД
  const addCategory = async () => {
    const nextNum = String(services.length + 1).padStart(2, '0')
    const { data, error } = await supabase
      .from('services')
      .insert({
        number: nextNum,
        title: 'Нова категорія',
        description: 'Короткий опис послуги',
        sort_order: services.length + 1,
        details: [{ name: 'Назва підпослуги', price: 'від 500 ₴' }],
      })
      .select()
      .single()

    if (!error && data) {
      setServices((prev) => [...prev, data])
      showNotice('Категорію додано')
    }
  }

  // Видалити категорію
  const deleteCategory = async (service: ServiceRow) => {
    if (!confirm(`Видалити категорію «${service.title}»?`)) return

    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', service.id)

    if (!error) {
      setServices((prev) => prev.filter((s) => s.id !== service.id))
      showNotice('Категорію видалено')
    }
  }

  if (loading) {
    return <div className="p-8 text-[#555152]">Завантаження послуг...</div>
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#181617]">
            Редагування послуг
          </h1>
          <p className="mt-1 text-sm text-[#555152]">
            Змінюй категорії, описи та прайс. Після редагування натисни «Зберегти».
          </p>
        </div>

        <button
          type="button"
          onClick={addCategory}
          className="cursor-pointer rounded-lg bg-[#784784] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#61386b]"
        >
          + Додати категорію
        </button>
      </div>

      {message && (
        <div className="fixed right-6 bottom-6 z-50 rounded-lg bg-[#211e1f] px-4 py-3 text-sm text-white shadow-lg">
          {message}
        </div>
      )}

      <div className="flex flex-col gap-6">
        {services.map((service) => (
          <div
            key={service.id}
            className="rounded-xl border border-[#e6dde8] bg-white p-6 shadow-sm"
          >
            {/* Верхній рядок: номер, назва, порядок */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-[#757072]">Номер</label>
                <input
                  value={service.number}
                  onChange={(e) => updateField(service.id, 'number', e.target.value)}
                  className="w-full rounded-md border border-[#dcd4de] px-3 py-2 text-sm"
                />
              </div>

              <div className="md:col-span-8">
                <label className="mb-1 block text-xs text-[#757072]">Назва категорії</label>
                <input
                  value={service.title}
                  onChange={(e) => updateField(service.id, 'title', e.target.value)}
                  className="w-full rounded-md border border-[#dcd4de] px-3 py-2 text-sm font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-[#757072]">Порядок</label>
                <input
                  type="number"
                  value={service.sort_order}
                  onChange={(e) =>
                    updateField(service.id, 'sort_order', Number(e.target.value))
                  }
                  className="w-full rounded-md border border-[#dcd4de] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs text-[#757072]">Опис</label>
              <input
                value={service.description}
                onChange={(e) => updateField(service.id, 'description', e.target.value)}
                className="w-full rounded-md border border-[#dcd4de] px-3 py-2 text-sm"
              />
            </div>

            {/* Список підпослуг (details) */}
            <div className="mt-6 border-t border-[#f0e9f2] pt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-[#784784] uppercase">
                  Підпослуги та ціни
                </span>
                <button
                  type="button"
                  onClick={() => addDetail(service.id)}
                  className="cursor-pointer text-xs font-medium text-[#784784] hover:underline"
                >
                  + Додати позицію
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {(service.details || []).map((detail, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      placeholder="Назва підпослуги"
                      value={detail.name}
                      onChange={(e) =>
                        updateDetail(service.id, index, 'name', e.target.value)
                      }
                      className="flex-1 rounded-md border border-[#dcd4de] px-3 py-1.5 text-sm"
                    />
                    <input
                      placeholder="Ціна (напр. від 800 ₴)"
                      value={detail.price || ''}
                      onChange={(e) =>
                        updateDetail(service.id, index, 'price', e.target.value)
                      }
                      className="w-40 rounded-md border border-[#dcd4de] px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeDetail(service.id, index)}
                      className="cursor-pointer rounded-md px-2.5 py-1.5 text-sm text-red-600 hover:bg-red-50"
                      title="Видалити позицію"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Кнопки дій */}
            <div className="mt-6 flex items-center justify-between border-t border-[#f0e9f2] pt-4">
              <button
                type="button"
                onClick={() => deleteCategory(service)}
                className="cursor-pointer text-sm text-red-600 hover:underline"
              >
                Видалити категорію
              </button>

              <button
                type="button"
                disabled={savingId === service.id}
                onClick={() => saveService(service)}
                className="cursor-pointer rounded-lg bg-[#211e1f] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#141111] disabled:opacity-50"
              >
                {savingId === service.id ? 'Збереження...' : 'Зберегти зміни'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}