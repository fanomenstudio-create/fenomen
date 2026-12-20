import Header from '@/navigation/Header'
import Footer from '@/templates/Footer'
import Hero from '@/templates/Hero'
import About from '@/templates/About'
import Contacts from '@/templates/Contacts'
import ServiceCategory from '@/templates/ServiceCategory'
import Galary from '@/templates/Galary'
import { createClient } from '@/lib/supabase/server'
import { defaultServices } from '@/templates/ServiceCategory'

export const revalidate = 0

export default async function HomePage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('services')
    .select('number, title, description, href, details')
    .order('sort_order', { ascending: true })

  const services = data?.length ? data : defaultServices

  return (
    <>
      <Header />
      <main lang="uk">
        <Hero />
        <ServiceCategory services={services} />
        <Galary />
        <About />
        <Contacts />
      </main>
      <Footer />
    </>
  )
}