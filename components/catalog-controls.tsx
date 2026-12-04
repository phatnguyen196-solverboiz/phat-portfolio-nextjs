'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useLayoutEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { maxProjectQueryLength, projectQuery, projectsHref } from '@/lib/project-filters';

const feedbackDelay = 200;

type CatalogControlsProps = {
  tag: string;
  query: string;
  filters: { value: string; label: string; count: number }[];
  resultCount: number;
  children: ReactNode;
};

type Navigation = { href: string; revision: number; restoreFocus: boolean };

export function CatalogControls({ tag, query, filters, resultCount, children }: CatalogControlsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const countId = useId();
  const field = useRef<HTMLInputElement>(null);
  const clear = useRef<HTMLAnchorElement>(null);
  const composing = useRef(false);
  const revision = useRef(0);
  const navigation = useRef<Navigation | null>(null);
  const hasFilters = Boolean(tag || query);
  const currentHref = projectsHref(tag, query);
  const lastRenderedHref = useRef(currentHref);
  const showFeedback = pending && feedbackVisible;

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setFeedbackVisible(true), feedbackDelay);
    return () => window.clearTimeout(timer);
  }, [pending]);

  useLayoutEffect(() => {
    // The server already set defaultValue. Leave text typed before hydration alone.
    if (lastRenderedHref.current === currentHref) return;
    lastRenderedHref.current = currentHref;
    const last = navigation.current;
    navigation.current = null;
    if (!field.current) return;

    // Keep edits entered while the server was loading the submitted filters.
    const sameNavigation = last?.href === currentHref;
    if (!composing.current && (!sameNavigation || last.revision === revision.current)) {
      field.current.value = query;
    }

    // Clearing the filters removes the reset link. Move focus somewhere useful.
    if (sameNavigation && last.restoreFocus && document.activeElement === document.body) {
      field.current.focus({ preventScroll: true });
    }
  }, [currentHref, query]);

  function navigate(href: string, restoreFocus = false) {
    if ((!pending && href === currentHref) || (pending && href === navigation.current?.href)) return;
    if (!pending) setFeedbackVisible(false);
    navigation.current = { href, revision: revision.current, restoreFocus };
    startTransition(() => router.push(href, { scroll: false }));
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (composing.current || !field.current) return;

    const nextQuery = projectQuery(field.current.value);
    if (!pending && nextQuery === query) {
      field.current.value = nextQuery;
      return;
    }
    navigate(projectsHref(tag, nextQuery));
  }

  const countLabel = resultCount === 1 ? 'project' : 'projects';

  return (
    <>
      <div className="project-tools">
        <form action="/projects" method="get" role="search" className="project-search" onSubmit={submitSearch}>
          <div className="search-field">
            <label htmlFor="project-query">Search projects</label>
            <input
              ref={field}
              id="project-query"
              type="search"
              name="q"
              defaultValue={query}
              maxLength={maxProjectQueryLength}
              placeholder="e.g. SQL, ESP32, RAG, Voice"
              onInput={() => { revision.current += 1; }}
              onCompositionStart={() => { composing.current = true; }}
              onCompositionEnd={() => { composing.current = false; }}
            />
          </div>
          {tag && <input type="hidden" name="tag" value={tag} />}
          <Button type="submit">Search</Button>
        </form>
        <nav aria-label="Filter projects by technology" className="filter-bar">
          {filters.map(({ value, label, count }, index) => {
            const href = projectsHref(value, query);
            const descriptionId = `${countId}-count-${index}`;
            const itemCountLabel = count === 1 ? 'project' : 'projects';
            return (
              <Link
                key={value}
                href={href}
                className="filter-chip"
                aria-current={value === tag ? 'true' : undefined}
                aria-describedby={descriptionId}
                onNavigate={(event) => { event.preventDefault(); navigate(href); }}
              >
                {label}
                <span className="catalog-filter-count" aria-hidden="true">{count}</span>
                <span id={descriptionId} hidden>{count} {itemCountLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <h2 className="sr-only">Project list</h2>
      <div className="catalog-summary">
        <p className="results-count" role="status" aria-atomic="true">
          {showFeedback ? (
            <span className="catalog-feedback">Updating projects…</span>
          ) : (
            <>{resultCount} {countLabel}{query ? ` for “${query}”` : ''}</>
          )}
        </p>
        {hasFilters && (
          <Link
            ref={clear}
            className="project-action catalog-reset"
            href="/projects"
            onNavigate={(event) => {
              event.preventDefault();
              navigate('/projects', document.activeElement === clear.current);
            }}
          >
            Clear filters
          </Link>
        )}
      </div>
      <div aria-busy={pending}>{children}</div>
    </>
  );
}
