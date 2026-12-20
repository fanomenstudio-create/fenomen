'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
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

type DebugInfo = {
  supabaseUrl: string
  userEmail: string | null
  hasSession: boolean
  rowCount: number
  lastError: string | null
}

function normalizeDetails(raw: unknown): ServiceSubItem[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => ({
      name: typeof item?.name === 'string' ? item.name : '',
      price: typeof item?.price === 'string' ? item.price : '',
    }))
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw)
      return normalizeDetails(parsed)
    } catch {
      return []
    }
  }
  return []
}

export default function AdminServicesPage() {
  const supabase = useMemo(() => createClient(), [])
  const [services, setServices] = useState<ServiceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [errorText, setErrorText] = useState<string | null>(null)
  const [debug, setDebug] = useState<DebugInfo>({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '(не задано)',
    userEmail: null,
    hasSession: false,
    rowCount: 0,
    lastError: null,
  })

  const showNotice = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 3000)
  }

  const loadServices = useCallback(async () => {
    setLoading(true)
    setErrorText(null)

    // 1. Перевірка сесії та користувача
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    const user = sessionData?.session?.user ?? null

    // 2. Запит до таблиці services
    const { data, error, status } = await supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })

    const normalizedRows: ServiceRow[] = Array.isArray(data)
      ? (data as ServiceRow[]).map((row) => ({
          ...row,
          number: row.number ?? '',
          title: row.title ?? '',
          description: row.description ?? '',
          sort_order: Number(row.sort_order) || 0,
          details: normalizeDetails(row.details),
        }))
      : []

    const combinedError =
      sessionError?.message ||
      (error ? `[HTTP ${status}] ${error.message}` : null)

    console.log('ADMIN_SERVICES_CHECK', {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasSession: Boolean(sessionData?.session),
      userEmail: user?.email ?? null,
      status,
      count: normalizedRows.length,
      error,
      rawData: data,
    })

    setDebug({
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '(не задано)',
      userEmail: user?.email ?? null,
      hasSession: Boolean(sessionData?.session),
      rowCount: normalizedRows.length,
      lastError: combinedError,
    })

    if (error) {
      setErrorText(`Не вдалося завантажити послуги (${status}): ${error.message}`)
      setServices([])
    } else {
      setServices(normalizedRows)
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const updateField = (
    id: string,
    field: keyof Pick<ServiceRow, 'number' | 'title' | 'description' | 'sort_order'>,
    value: string | number
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    )
  }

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

  const addDetail = (serviceId: string) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === serviceId
          ? { ...s, details: [...(s.details || []), { name: '', price: '' }] }
          : s
      )
    )
  }

  const removeDetail = (serviceId: string, index: number) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== serviceId) return s
        return { ...s, details: s.details.filter((_, i) => i !== index) }
      })
    )
  }

  const saveService = async (service: ServiceRow) => {
    setSavingId(service.id)
    setErrorText(null)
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
      setErrorText(`Помилка збереження: ${error.message}`)
      showNotice(`Помилка: ${error.message}`)
    } else {
      showNotice(`Збережено «${service.title}»`)
    }
  }

  const addCategory = async () => {
    if (adding) return
    setAdding(true)
    setErrorText(null)

    const maxSort = services.reduce(
      (max, item) => Math.max(max, Number(item.sort_order) || 0),
      0
    )
    const nextOrder = maxSort + 1
    const nextNum = String(services.length + 1).padStart(2, '0')

    const { data, error } = await supabase
      .from('services')
      .insert({
        number: nextNum,
        title: 'Нова категорія',
        description: 'Короткий опис послуги',
        sort_order: nextOrder,
        details: [{ name: 'Назва підпослуги', price: 'від 500 ₴' }],
      })
      .select()
      .single()

    setAdding(false)

    if (error) {
      setErrorText(`Помилка додавання: ${error.message}`)
      showNotice(`Помилка: ${error.message}`)
      return
    }

    if (data) {
      const normalized = {
        ...(data as ServiceRow),
        details: normalizeDetails((data as ServiceRow).details),
      }
      setServices((prev) => [...prev, normalized])
      setDebug((prev) => ({ ...prev, rowCount: prev.rowCount + 1 }))
      showNotice('Категорію додано')
    }
  }

  const deleteCategory = async (service: ServiceRow) => {
    if (!confirm(`Видалити категорію «${service.title}»?`)) return

    const { error } = await supabase.from('services').delete().eq('id', service.id)

    if (error) {
      setErrorText(`Помилка видалення: ${error.message}`)
      return
    }

    setServices((prev) => prev.filter((s) => s.id !== service.id))
    setDebug((prev) => ({ ...prev, rowCount: Math.max(0, prev.rowCount - 1) }))
    showNotice('Категорію видалено')
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#181617]">Редагування послуг</h1>
          <p className="mt-1 text-sm text-[#555152]">
            Змінюй категорії, описи та прайс. Після редагування натисни «Зберегти».
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadServices}
            className="cursor-pointer rounded-lg border border-[#dcd4de] bg-white px-4 py-2.5 text-sm font-medium text-[#211e1f] hover:bg-[#f7f4f8]"
          >
            Оновити
          </button>
          <button
            type="button"
            disabled={adding}
            onClick={addCategory}
            className="cursor-pointer rounded-lg bg-[#784784] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#61386b] disabled:opacity-50"
          >
            {adding ? 'Додавання...' : '+ Додати категорію'}
          </button>
        </div>
      </div>

      {/* Діагностичний блок перевірок */}
      <div className="mb-6 rounded-lg border border-[#e6dde8] bg-[#faf8fb] p-4 text-xs text-[#3f3a3c]">
        <div><strong>Supabase URL:</strong> {debug.supabaseUrl}</div>
        <div>
          <strong>Сесія:</strong> {debug.hasSession ? 'активна' : 'немає'} |{' '}
          <strong>User:</strong> {debug.userEmail ?? 'anonymous'} |{' '}
          <strong>Рядків у відповіді:</strong> {debug.rowCount}
        </div>
        {debug.lastError && (
          <div className="mt-1 text-red-700"><strong>Last error:</strong> {debug.lastError}</div>
        )}
      </div>

      {errorText && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      {message && (
        <div className="fixed right-6 bottom-6 z-50 rounded-lg bg-[#211e1f] px-4 py-3 text-sm text-white shadow-lg">
          {message}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-[#555152]">Завантаження послуг...</div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-[#e6dde8] bg-white p-6 text-sm text-[#555152]">
          У відповіді від Supabase 0 категорій. Перевірте <strong>Supabase URL</strong> вище
          (чи збігається з <code>vjpdvpsbjxvuhlyrqbae</code>) та чи ви залогінені.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="rounded-xl border border-[#e6dde8] bg-white p-6 shadow-sm"
            >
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
      )}
    </div>
  )
}