import Header from '@/navigation/Header'
import Footer from '@/templates/Footer'
import Hero from '@/templates/Hero'
import About from '@/templates/About'
import Contacts from '@/templates/Contacts'
import ServiceCategory from '@/templates/ServiceCategory'
import Galary from '@/templates/Galary'
import { createClient } from '@/lib/supabase/client'
import { defaultServices } from '@/templates/ServiceCategory'
import Certificate from '@/templates/Certificate'

export const revalidate = 0

const filters = ['Всі', 'Фарбування', 'Блонд', 'Стрижки', 'Зачіски', 'Брови', 'До і після'] as const
type Filter = (typeof filters)[number]

export type GalleryPhoto = {
  id: string
  image: string
  title: string
  category: Exclude<Filter, 'Всі' | 'До і після'>
  span?: 'normal' | 'tall' | 'wide'
}

export type GalleryComparison = {
  id: string
  title: string
  before: string
  after: string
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
    })) ?? undefined

  return (
    <>
      <Header />
      <main lang="uk">
        <Hero />
        <ServiceCategory services={services} />
        <Certificate />
        <Galary photos={photos?.length ? photos : undefined} comparisons={comparisons?.length ? comparisons : undefined} />
        <About />
        <Contacts />
      </main>
      <Footer />
    </>
  )
}