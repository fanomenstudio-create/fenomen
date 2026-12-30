import type { Metadata } from 'next'
import Header from '@/navigation/Header'
import Footer from '@/templates/Footer'
import Hero from '@/templates/Hero'
import About from '@/templates/About'
import Contacts from '@/templates/Contacts'
import ServiceCategory, { defaultServices } from '@/templates/ServiceCategory'
import Galary from '@/templates/Galary'
import Certificate from '@/templates/Certificate'
import { createClient } from '@/lib/supabase/client'

export const revalidate = 0

const SITE_URL = 'https://fenomen.volyn.ua/'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FENOMEN — салон краси та перукарня у Володимирі | Стрижки, фарбування, блонд',
  description:
    'Студія краси FENOMEN у Володимирі (вул. Луцька, 105). Складні фарбування, блонд, вихід з чорного, лікування волосся, жіночі, чоловічі та дитячі стрижки. Запис: 050 135 44 04.',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'C4uXNFxxngeY4A8g18JoJ8iqdOZYoL2iu4WKxnt-8FQ',
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: 'any' },
      { url: '/favicon-16x16.png?v=2', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png?v=2', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png?v=2', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest?v=2',
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    url: SITE_URL,
    siteName: 'FENOMEN beauty studio',
    title: 'FENOMEN — салон краси та перукарня у Володимирі',
    description:
      'Складні фарбування, блонд, вихід з чорного, лікування волосся, жіночі, чоловічі та дитячі стрижки, зачіски та брови у Володимирі.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Студія краси FENOMEN у Володимирі',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FENOMEN — салон краси та перукарня у Володимирі',
    description:
      'Складні фарбування, блонд, стрижки, зачіски та брови. Вул. Луцька, 105, Володимир.',
    images: ['/og-image.jpg'],
  },
}

const salonSchema = {
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  name: 'FENOMEN beauty studio',
  url: SITE_URL,
  telephone: '+380501354404',
  image: `${SITE_URL}/og-image.jpg`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'вулиця Луцька, 105',
    addressLocality: 'Володимир',
    addressRegion: 'Волинська область',
    addressCountry: 'UA',
  },
  sameAs: ['https://www.instagram.com/kasianova1470/'],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '19:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: 'Saturday',
      opens: '09:00',
      closes: '17:00',
    },
  ],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '5.0',
    reviewCount: '6',
  },
}

const filters = ['Всі', 'Фарбування', 'Блонд', 'Стрижки', 'Зачіски', 'Брови', 'До і після'] as const
type Filter = (typeof filters)[number]
type PhotoCategory = Exclude<Filter, 'Всі' | 'До і після'>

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
  before: string
  after: string
  secondaryCategory?: PhotoCategory | null
}

export type GalaryProps = {
  photos?: GalleryPhoto[]
  comparisons?: GalleryComparison[]
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('services')
    .select('number, title, description, href, details')
    .order('sort_order', { ascending: true })

  const services = data?.length ? data : defaultServices

  const { data: galleryRows } = await supabase
    .from('gallery')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  const photos =
    galleryRows
      ?.filter((r) => r.kind === 'photo' && r.image_url)
      .map((r) => ({
        id: r.id,
        image: r.image_url,
        title: r.title,
        category: (r.category || 'Фарбування') as GalleryPhoto['category'],
        span: (r.span || 'normal') as GalleryPhoto['span'],
      })) ?? undefined

  const comparisons =
    galleryRows
      ?.filter((r) => r.kind === 'comparison' && r.before_url && r.after_url)
      .map((r) => ({
        id: r.id,
        title: r.title,
        before: r.before_url,
        after: r.after_url,
        secondaryCategory: (r.secondary_category || null) as GalleryComparison['secondaryCategory'],
      })) ?? undefined

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(salonSchema) }}
      />
      <Header />
      <main lang="uk">
        <Hero />
        <ServiceCategory services={services} />
        <Certificate />
        <Galary
          photos={photos?.length ? photos : undefined}
          comparisons={comparisons?.length ? comparisons : undefined}
        />
        <About />
        <Contacts />
      </main>
      <Footer />
    </>
  )
}