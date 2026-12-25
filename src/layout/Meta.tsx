import Head from 'next/head';

type IMetaProps = {
  title: string;
  description: string;
  canonical?: string;
};

export const Meta = ({ title, description, canonical }: IMetaProps) => {
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta name="google-site-verification" content="C4uXNFxxngeY4A8g18JoJ8iqdOZYoL2iu4WKxnt-8FQ" />
      {canonical && <link rel="canonical" href={canonical} />}

      {/* Favicon та іконки пристроїв */}
      <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
      <link rel="manifest" href="/site.webmanifest?v=2" />
    </Head>
  );
};