import Head from 'next/head';
import { useRouter } from 'next/router';

import { AppConfig } from '../utils/AppConfig';

type IMetaProps = {
  title: string;
  description: string;
  canonical?: string;
};

export const Meta = (props: IMetaProps) => {
  const router = useRouter();
  const canonicalUrl =
    props.canonical ??
    (typeof window !== 'undefined' ? window.location.href : router.asPath);

  const fullTitle = 'verk-detailing | Детейлінг студія у Володимирі';

  return (
    <Head>
      <meta charSet="UTF-8" key="charset" />
      <meta
        name="viewport"
        content="width=device-width,initial-scale=1"
        key="viewport"
      />
      <title key="title">{fullTitle}</title>
      <meta name="description" content={props.description} key="description" />
      <link rel="canonical" href={canonicalUrl} key="canonical" />
      <meta property="og:title" content={fullTitle} key="og:title" />
      <meta
        property="og:description"
        content={props.description}
        key="og:description"
      />
      <meta property="og:url" content={canonicalUrl} key="og:url" />
      <meta
        property="og:site_name"
        content={AppConfig.site_name}
        key="og:site_name"
      />
    </Head>
  );
};