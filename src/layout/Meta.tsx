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
      <link rel="icon" href="/favicon.ico" sizes="any" />
    </Head>
  );
};