import { ExternalLinkIcon, ForkIcon, GithubIcon, StarIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';

type GitHubRepo = {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string | null;
  private?: boolean;
  fork?: boolean;
  archived?: boolean;
};

const languageColors: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C++': '#f34b7d',
  C: '#555555',
  Vue: '#41b883',
  'Jupyter Notebook': '#DA5B0B',
};

function formatRepoDate(dateString: string | null) {
  if (!dateString) return null;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(parsed);
}

async function fetchPublicRepos(username: string): Promise<GitHubRepo[]> {
  try {
    const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&direction=desc&per_page=30`;
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return [];
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return [];
    return (data as GitHubRepo[])
      .filter(
        (repo) =>
          repo &&
          typeof repo.id === 'number' &&
          typeof repo.name === 'string' &&
          typeof repo.html_url === 'string' &&
          repo.html_url.startsWith('https://github.com/') &&
          !repo.private &&
          !repo.fork &&
          !repo.archived,
      )
      .slice(0, 6);
  } catch {
    return [];
  }
}

export async function GitHubRepos() {
  const repos = await fetchPublicRepos(profile.username);

  return (
    <section className="shell section" aria-labelledby="github-heading" id="github">
      <div className="section-heading">
        <div>
          <h2 id="github-heading">GitHub Repositories</h2>
          <p className="section-subtitle">
            Recently updated public repositories from @{profile.username}.
          </p>
        </div>
        <Button asChild variant="secondary">
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
            <GithubIcon size={16} />
            View all 20 repos
            <ExternalLinkIcon size={14} />
          </a>
        </Button>
      </div>

      {repos.length > 0 ? (
        <ul className="repo-grid" role="list">
          {repos.map((repo) => {
            const updated = formatRepoDate(repo.pushed_at);
            const dotColor = (repo.language && languageColors[repo.language]) || 'var(--accent)';
            return (
              <li className="repo-card" key={repo.id}>
                <h3>
                  <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                    <span>{repo.name}</span>
                    <ExternalLinkIcon size={14} />
                  </a>
                </h3>
                <p>{repo.description || 'Applied AI, data engineering, and embedded systems repository.'}</p>
                <div className="repo-meta">
                  {repo.language && (
                    <span className="repo-lang">
                      <span className="repo-lang-dot" style={{ backgroundColor: dotColor }} aria-hidden="true" />
                      {repo.language}
                    </span>
                  )}
                  <span className="repo-stat" aria-label={`${repo.stargazers_count ?? 0} stars`}>
                    <StarIcon size={14} />
                    {repo.stargazers_count ?? 0}
                  </span>
                  <span className="repo-stat" aria-label={`${repo.forks_count ?? 0} forks`}>
                    <ForkIcon size={14} />
                    {repo.forks_count ?? 0}
                  </span>
                  {updated && <span className="repo-updated">{updated}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty-state">
          <p>Explore all 20 public repositories directly on GitHub.</p>
          <p>Includes Clause Atlas, Market Lens SQL, TableTalk VI, Proofline, and the ESP32 embedded lab suite.</p>
        </div>
      )}
    </section>
  );
}
