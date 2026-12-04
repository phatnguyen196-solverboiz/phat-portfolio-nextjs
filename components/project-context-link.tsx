import Link from 'next/link';
import { Suspense } from 'react';
import { ContextualProjectLink, type ContextualProjectLinkProps } from '@/components/contextual-project-link';

export function ProjectContextLink(props: ContextualProjectLinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <ContextualProjectLink {...props} />
    </Suspense>
  );
}
