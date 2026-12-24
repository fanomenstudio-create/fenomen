import type { Metadata } from 'next'
import Script from 'next/script'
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
      <body className="text-gray-600 antialiased">
        {children}
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="YH9gz/e40S5patqwDVrygw"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}