import Head from 'next/head';

type IMetaProps = {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
};

export const Meta = ({
  title,
  description,
  canonical,
  ogImage = '/og-image.jpg',
  jsonLd,
}: IMetaProps) => {
  return (
    <Head>
      {/* Основні метатеги */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="index, follow" />
      <meta name="google-site-verification" content="C4uXNFxxngeY4A8g18JoJ8iqdOZYoL2iu4WKxnt-8FQ" />
      {canonical && <link rel="canonical" href={canonical} />}

      {/* OpenGraph (для соцмереж і месенджерів) */}
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="uk_UA" />
      <meta property="og:site_name" content="FENOMEN beauty studio" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {canonical && <meta property="og:url" content={canonical} />}
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Студія краси FENOMEN у Володимирі" />

      {/* Twitter / X Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Favicon та іконки */}
      <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
      <link rel="manifest" href="/site.webmanifest?v=2" />

      {/* Локальна мікророзмітка Schema.org */}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </Head>
  );
};