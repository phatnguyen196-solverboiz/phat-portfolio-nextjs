import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactPanel } from '@/components/contact-panel';
import { profile, skills, tagLabels } from '@/lib/content';
import { projectsHref } from '@/lib/project-search';

const title = 'Giới thiệu';
const description = 'Tìm hiểu về Phát, các kỹ năng và những dự án đang được giới thiệu trong portfolio.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: { title: `${title} · ${profile.name}`, description, url: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <section className="shell section page-heading" aria-labelledby="about-title">
        <h1 id="about-title">Về Phát</h1>
        <p>{profile.bio}</p>
      </section>
      <section className="shell section" aria-labelledby="skills-title">
        <div className="section-heading"><h2 id="skills-title">Kỹ năng</h2></div>
        <div className="skills-grid">
          {skills.map((skill) => (
            <article className="skill-card" key={skill.title}>
              <h3>{skill.title}</h3>
              <p>{skill.description}</p>
              <ul className="tag-list" aria-label="Xem dự án theo công nghệ">
                {skill.tags.map((tag) => (
                  <li key={tag}><Link className="tag" href={projectsHref(tag)}>{tagLabels[tag] ?? tag}</Link></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <div className="shell section"><ContactPanel /></div>
    </>
  );
}
