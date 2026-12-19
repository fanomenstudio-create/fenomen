import  Header  from '@/navigation/Header';

import  Footer  from './Footer';
import { Meta } from '../layout/Meta';
import { AppConfig } from '../utils/AppConfig';
import Hero from './Hero';
import Services from './Services';

const Base = () => (
  <div className="text-gray-600 antialiased">
    <Meta title={AppConfig.title} description={AppConfig.description} />
    <Header />
    <main lang="uk">
      <Hero />
      <Services />
    </main>
    <Footer />
  </div>
);

export { Base };
