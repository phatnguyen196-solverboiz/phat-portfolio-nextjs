import { CopyEmailButton, VietnamClockBadge } from '@/components/contact-actions';
import { DownloadIcon, ExternalLinkIcon, GithubIcon, LinkedinIcon, MailIcon, PhoneIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';

export function ContactPanel() {
  return (
    <section id="contact" className="contact-panel">
      <div className="contact-panel-info">
        <h2>Contact</h2>
        <p>Open to AI Engineer Intern / Fresher roles, computational simulation, ESP32 embedded systems, and web projects.</p>
        <div className="contact-channels">
          <VietnamClockBadge />
          <div className="contact-direct-row">
            <a href={`mailto:${profile.email}`} className="contact-chip">
              <MailIcon size={15} />
              <span>{profile.email}</span>
            </a>
            <a href={`tel:${profile.phoneRaw}`} className="contact-chip">
              <PhoneIcon size={15} />
              <span>{profile.phone}</span>
            </a>
          </div>
        </div>
      </div>
      <div className="hero-actions contact-panel-actions">
        <Button asChild>
          <a href={profile.cvUrl} download={profile.cvFileName}>
            <DownloadIcon size={16} />
            Download AI Engineer CV
          </a>
        </Button>
        <CopyEmailButton />
        <Button asChild variant="secondary">
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
            <GithubIcon size={16} />
            GitHub
            <ExternalLinkIcon size={14} />
          </a>
        </Button>
        <Button asChild variant="secondary">
          <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">
            <LinkedinIcon size={16} />
            LinkedIn
            <ExternalLinkIcon size={14} />
          </a>
        </Button>
      </div>
    </section>
  );
}
