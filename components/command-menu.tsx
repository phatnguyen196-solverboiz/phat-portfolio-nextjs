'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckIcon,
  CodeIcon,
  CommandIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GithubIcon,
  GraduationCapIcon,
  LinkedinIcon,
  MoonIcon,
  PrinterIcon,
  SearchIcon,
  SparklesIcon,
} from '@/components/icons';
import { profile, projects } from '@/lib/content';
import { normalizeProjectText } from '@/lib/project-filters';

type CommandItem = {
  id: string;
  group: string;
  label: string;
  hint: string;
  keywords: string;
  icon: ComponentType<{ size?: number }>;
  run: () => void;
};

export function CommandMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (href: string) => {
      close();
      router.push(href);
    };

    const navItems: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Home',
        hint: '/',
        keywords: 'home landing top',
        icon: SparklesIcon,
        run: () => go('/'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: 'Projects Catalog',
        hint: '/projects',
        keywords: 'projects catalog work',
        icon: CodeIcon,
        run: () => go('/projects'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'About, Resume & Experience',
        hint: '/about',
        keywords: 'about cv resume hcmus lazinet toeic gpa',
        icon: GraduationCapIcon,
        run: () => go('/about'),
      },
      {
        id: 'nav-lab',
        group: 'Navigation',
        label: 'Signal Bench Lab',
        hint: '/lab',
        keywords: 'physics simulation lab signal fft spectrum rlc resonance pendulum phase space chaos',
        icon: SparklesIcon,
        run: () => go('/lab'),
      },
    ];

    const projectItems: CommandItem[] = projects.map((project) => ({
      id: `project-${project.slug}`,
      group: 'Featured Projects',
      label: project.title,
      hint: project.category,
      keywords: `${project.title} ${project.category} ${project.description} ${project.tags.join(' ')}`,
      icon: CodeIcon,
      run: () => go(`/projects/${project.slug}`),
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'act-download-cv',
        group: 'Quick Actions',
        label: 'Download AI Engineer CV (PDF)',
        hint: 'PDF',
        keywords: 'download cv ai engineer pdf resume',
        icon: DownloadIcon,
        run: () => {
          close();
          const link = document.createElement('a');
          link.href = profile.cvUrl;
          link.download = profile.cvFileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
      },
      {
        id: 'act-copy-email',
        group: 'Quick Actions',
        label: copiedEmail ? 'Email Copied!' : `Copy Email (${profile.email})`,
        hint: 'Copy',
        keywords: 'copy email mail phatnguyen1962005',
        icon: copiedEmail ? CheckIcon : CopyIcon,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setCopiedEmail(true);
            window.setTimeout(() => {
              setCopiedEmail(false);
              close();
            }, 650);
          } catch {
            close();
          }
        },
      },
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: 'Toggle Light / Dark Theme',
        hint: 'Theme',
        keywords: 'theme dark light toggle mode',
        icon: MoonIcon,
        run: () => {
          const isDark = document.documentElement.dataset.theme === 'dark';
          const next = isDark ? 'light' : 'dark';
          try {
            localStorage.setItem('theme', next);
          } catch {
            // Storage may be unavailable.
          }
          document.documentElement.dataset.theme = next;
          window.dispatchEvent(new Event('portfolio-theme-change'));
          close();
        },
      },
      {
        id: 'act-print',
        group: 'Quick Actions',
        label: 'Print / Export CV (PDF)',
        hint: 'Ctrl+P',
        keywords: 'print pdf cv resume',
        icon: PrinterIcon,
        run: () => {
          close();
          window.setTimeout(() => window.print(), 80);
        },
      },
      {
        id: 'act-github',
        group: 'Profiles',
        label: `Open GitHub (@${profile.username})`,
        hint: '↗',
        keywords: 'github profile repo',
        icon: GithubIcon,
        run: () => {
          close();
          window.open(profile.githubUrl, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'act-linkedin',
        group: 'Profiles',
        label: 'Open LinkedIn (Nguyen Trong Phat)',
        hint: '↗',
        keywords: 'linkedin profile social',
        icon: LinkedinIcon,
        run: () => {
          close();
          window.open(profile.linkedinUrl, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'act-contact',
        group: 'Profiles',
        label: 'Go to Contact',
        hint: '#contact',
        keywords: 'contact email phone',
        icon: ExternalLinkIcon,
        run: () => go('/about#contact'),
      },
    ];

    return [...navItems, ...projectItems, ...actionItems];
  }, [close, copiedEmail, router]);

  const filtered = useMemo(() => {
    const q = normalizeProjectText(query);
    if (!q) return items;
    const words = q.split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      const hay = normalizeProjectText(`${item.label} ${item.hint} ${item.keywords}`);
      return words.every((word) => hay.includes(word));
    });
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, (CommandItem & { flatIndex: number })[]>();
    filtered.forEach((item, index) => {
      const group = map.get(item.group) ?? [];
      group.push({ ...item, flatIndex: index });
      map.set(item.group, group);
    });
    return [...map.entries()];
  }, [filtered]);

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      return;
    }
    if (event.key === 'Enter' && filtered[activeIndex]) {
      event.preventDefault();
      filtered[activeIndex].run();
    }
  }

  return (
    <>
      <button
        type="button"
        className="cmd-trigger"
        onClick={() => setOpen(true)}
        aria-label="Open command palette (Ctrl+K)"
        title="Command palette (Ctrl+K)"
      >
        <CommandIcon size={14} />
        <span>K</span>
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <div className="cmd-overlay" onClick={close} onKeyDown={handleDialogKeyDown} role="presentation">
          <div
            className="cmd-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cmd-input-wrap">
              <SearchIcon size={17} />
              <input
                ref={inputRef}
                type="text"
                className="cmd-input"
                placeholder="Search pages, projects, or actions (e.g. ESP32, CV, SQL)..."
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                aria-label="Search command palette"
              />
              <kbd className="cmd-kbd">ESC</kbd>
            </div>
            <div className="cmd-list" role="listbox" aria-label="Command results">
              {grouped.length === 0 ? (
                <p className="cmd-empty">No matching commands found.</p>
              ) : (
                grouped.map(([groupName, groupItems]) => (
                  <div className="cmd-group" key={groupName}>
                    <div className="cmd-group-label">{groupName}</div>
                    {groupItems.map((item) => {
                      const Icon = item.icon;
                      const isSelected = item.flatIndex === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`cmd-item ${isSelected ? 'is-selected' : ''}`}
                          onMouseEnter={() => setActiveIndex(item.flatIndex)}
                          onClick={item.run}
                        >
                          <span className="cmd-item-left">
                            <Icon size={16} />
                            <span>{item.label}</span>
                          </span>
                          <span className="cmd-item-hint">{item.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
