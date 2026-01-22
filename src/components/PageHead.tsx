import { useEffect } from 'react';

interface PageHeadProps {
  title: string;
  description?: string;
  ogImage?: string;
}

export function PageHead({ title, description, ogImage }: PageHeadProps) {
  useEffect(() => {
    document.title = title;

    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta && description) {
      descriptionMeta.setAttribute('content', description);
    }

    const ogTitleMeta = document.querySelector('meta[property="og:title"]');
    if (ogTitleMeta) {
      ogTitleMeta.setAttribute('content', title);
    }

    const ogDescriptionMeta = document.querySelector('meta[property="og:description"]');
    if (ogDescriptionMeta && description) {
      ogDescriptionMeta.setAttribute('content', description);
    }

    if (ogImage) {
      const ogImageMeta = document.querySelector('meta[property="og:image"]');
      if (ogImageMeta) {
        ogImageMeta.setAttribute('content', ogImage);
      }
    }
  }, [title, description, ogImage]);

  return null;
}
