import type { Metadata } from 'next';
import Link from 'next/link';
import { PrintCvButton } from '@/components/contact-actions';
import { ContactPanel } from '@/components/contact-panel';
import {
  BriefcaseIcon,
  ChartIcon,
  CodeIcon,
  CpuIcon,
  DownloadIcon,
  GraduationCapIcon,
} from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cvRows, experience, journey, profile, skills, tagLabels } from '@/lib/content';
import { projectsHref } from '@/lib/project-search';
import { siteOpenGraph } from '@/lib/site';

const title = 'About';
const description =
  'HCMUS Engineering Physics profile (GPA 3.08/4.0, TOEIC 685 L&R / 250 S&W), Lazinet AI Developer experience, and ESP32/Web projects by Nguyen Trong Phat.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: { ...siteOpenGraph, title: `${title} · ${profile.name}`, description, url: '/about' },
};

const skillIcons = {
  code: CodeIcon,
  chart: ChartIcon,
  cpu: CpuIcon,
};

export default function AboutPage() {
  return (
    <>
      <div className="shell section about-page">
        <section className="page-heading about-header" aria-labelledby="about-title">
          <div>
            <p className="project-category">{profile.eyebrow}</p>
            <h1 id="about-title">About</h1>
            <p className="about-lead">{profile.bio}</p>
          </div>
          <div className="hero-actions no-print">
            <Button asChild>
              <a href={profile.cvUrl} download={profile.cvFileName}>
                <DownloadIcon size={16} />
                Download AI Engineer CV
              </a>
            </Button>
            <PrintCvButton />
          </div>
        </section>

        <section className="cv-summary-card" aria-labelledby="cv-card-title">
          <div className="cv-summary-head">
            <span className="skill-icon" aria-hidden="true">
              <GraduationCapIcon size={20} />
            </span>
            <div>
              <h2 id="cv-card-title">Academic Profile & Credentials</h2>
              <p>{profile.university} · Cohort {profile.cohort}</p>
            </div>
          </div>
          <dl className="cv-grid">
            {cvRows.map(({ label, value, highlight }) => (
              <div className="cv-cell" key={label}>
                <dt>{label}</dt>
                <dd className={highlight ? 'cv-highlight' : undefined}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="about-section" aria-labelledby="experience-title">
          <div className="section-heading">
            <h2 id="experience-title">Experience</h2>
          </div>
          <div className="experience-grid">
            {experience.map((item) => (
              <article className="skill-card experience-card" key={`${item.company}-${item.role}`}>
                <div className="skill-card-head">
                  <span className="skill-icon" aria-hidden="true">
                    <BriefcaseIcon size={20} />
                  </span>
                  <div>
                    <h3>{item.role} — {item.company}</h3>
                    <p className="experience-meta">{item.location} · {item.period}</p>
                  </div>
                </div>
                <ul className="experience-bullets">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" aria-labelledby="skills-title">
          <div className="section-heading">
            <h2 id="skills-title">Skills & Tooling</h2>
          </div>
          <div className="skills-three-grid">
            {skills.map((skill) => {
              const Icon = skillIcons[skill.icon];
              return (
                <article className="skill-card" key={skill.title}>
                  <div className="skill-card-head">
                    <span className="skill-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <h3>{skill.title}</h3>
                  </div>
                  <p>{skill.description}</p>
                  <ul className="skill-stack" aria-label={`Core stack for ${skill.title}`}>
                    {skill.stack.map((tool) => (
                      <li key={tool.name}>
                        <span>{tool.name}</span>
                        <small>{tool.badge}</small>
                      </li>
                    ))}
                  </ul>
                  <ul className="tag-list" aria-label="Filter projects by technology">
                    {skill.tags.map((tag) => (
                      <li key={tag}>
                        <Link className="tag" href={projectsHref(tag)}>{tagLabels[tag] ?? tag}</Link>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-section" aria-labelledby="journey-title">
          <div className="section-heading">
            <h2 id="journey-title">Engineering Timeline</h2>
          </div>
          <ol className="timeline">
            {journey.map((step, index) => (
              <li className="timeline-item" key={step.period}>
                <span className={`timeline-node ${index === journey.length - 1 ? 'is-active' : ''}`} aria-hidden="true" />
                <div className="timeline-card">
                  <div className="timeline-head">
                    <div>
                      <span className="timeline-org">{step.org}</span>
                      <h3>{step.title}</h3>
                    </div>
                    <span className="timeline-period">{step.period}</span>
                  </div>
                  <p>{step.detail}</p>
                  <ul className="timeline-tags" aria-label="Tags">
                    {step.tags.map((tag) => (
                      <li className="timeline-tag" key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <div className="shell section"><ContactPanel /></div>
    </>
  );
}
