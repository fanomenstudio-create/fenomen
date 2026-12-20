import type { Metadata } from 'next'
import { AppConfig } from '@/utils/AppConfig'
import '@/styles/global.css' // перевір точний шлях до твоїх стилів у src/styles

export const metadata: Metadata = {
  title: AppConfig.title,
  description: AppConfig.description,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="uk">
      <body className="text-gray-600 antialiased">{children}</body>
    </html>
  )
}