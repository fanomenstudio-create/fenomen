import type { Metadata } from 'next'
import Script from 'next/script'
import { AppConfig } from '@/utils/AppConfig'
import '@/styles/global.css' // перевір точний шлях до твоїх стилів у src/styles

const GTM_ID = 'GTM-K4DPSXZ2'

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
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>

        {children}

        <Script
          id="gtm-init"
          strategy="afterInteractive"
        >
          {`
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
              'gtm.start': new Date().getTime(),
              event: 'gtm.js'
            });
          `}
        </Script>

        <Script
          id="gtm-script"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
        />

        <Script
          id="ahrefs-analytics"
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="YH9gz/e40S5patqwDVrygw"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}