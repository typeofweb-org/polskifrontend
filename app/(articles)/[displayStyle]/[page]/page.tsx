import { notFound } from 'next/navigation';

import { getLastArticlePage, getLastBlogPage } from '../../../../api-helpers/articles';
import { closeConnection, openConnection } from '../../../../api-helpers/prisma/db';
import { BlogsGrid } from '../../../../components/BlogsGrid/BlogsGrid';
import { BlogsList } from '../../../../components/BlogsList/BlogsList';
import { MAX_PAGES, REVALIDATION_TIME } from '../../../../constants';

import type { DisplayStyle } from '../../../../types';

import { getPagesArray } from '../../../../utils/array-utils';

type HomePageProps = {
  readonly params: {
    readonly displayStyle: DisplayStyle;
    readonly page: string;
  };
};

export const revalidate = REVALIDATION_TIME;

export default function HomePage({ params }: HomePageProps) {
  const { displayStyle, page } = params;

  if (displayStyle === 'grid') {
    // @ts-expect-error Server Component
    return <BlogsGrid page={page} />;
  }

  if (displayStyle === 'list') {
    // @ts-expect-error Server Component
    return <BlogsList page={page} />;
  }

  // the route matches any URL, so everything else would render (and cache) the list
  return notFound();
}

export const generateStaticParams = async () => {
  try {
    const prisma = openConnection();

    const [gridLastPage, listLastPage] = await Promise.all([
      await getLastBlogPage(prisma),
      await getLastArticlePage(prisma),
    ]);

    const gridPages = getPagesArray(gridLastPage, MAX_PAGES);
    const listPages = getPagesArray(listLastPage, MAX_PAGES);

    const paths = [
      ...gridPages.map((page) => ({ displayStyle: 'grid', page })),
      ...listPages.map((page) => ({ displayStyle: 'list', page })),
    ];

    return paths;
  } finally {
    await closeConnection();
  }
};
