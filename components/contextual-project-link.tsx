'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { projectQuery, withProjectFilters } from '@/lib/project-filters';

export type ContextualProjectLinkProps = { href: string; className?: string; children: ReactNode };

export function ContextualProjectLink({ href, ...props }: ContextualProjectLinkProps) {
  const search = useSearchParams();
  const tag = search.get('tag')?.slice(0, 50);
  const query = projectQuery(search.get('q') ?? '');

  return <Link href={withProjectFilters(href, tag, query)} {...props} />;
}
