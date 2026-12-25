import  Header  from '@/navigation/Header';

import  Footer  from './Footer';
import { AppConfig } from '../utils/AppConfig';
import Hero from './Hero';

import About from './About';
import Contacts from './Contacts';
import ServiceCategory from './ServiceCategory';
import Galary from './Galary';
import { Meta } from '@/layout/Meta';
import Certificate from './Certificate';

const Base = () => (
  <div className="text-gray-600 antialiased">
    <Meta
  title={AppConfig.title}
  description={AppConfig.description}
  canonical="https://ваш-домен.com/"
/>
    <Header />
    <main lang="uk">
      <Hero />
      
      <ServiceCategory />
      <Certificate />
      <Galary />
      <About />
      <Contacts />
    </main>
    <Footer />
  </div>
);

export { Base };
