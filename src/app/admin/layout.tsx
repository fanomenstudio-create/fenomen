'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const linkClass = (href: string) =>
    `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
      pathname === href
        ? 'bg-[#784784] text-white'
        : 'text-[#555152] hover:bg-[#f4edf6] hover:text-[#181617]'
    }`

  return (
    <div className="min-h-screen bg-[#F5F1EE]">
      <header className="border-b border-[#e6dde8] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <span className="mr-3 text-sm font-semibold tracking-wider text-[#181617] uppercase">
              FENOMEN Admin
            </span>
            <Link href="/admin/services" className={linkClass('/admin/services')}>
              Послуги
            </Link>
            <Link href="/admin/gallery" className={linkClass('/admin/gallery')}>
              Галерея
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm text-[#555152] hover:text-[#181617]"
            >
              На сайт ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-lg border border-[#dcd4de] px-3 py-1.5 text-sm text-[#211e1f] hover:bg-[#f5f1ee]"
            >
              Вийти
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>
    </div>
  )
}