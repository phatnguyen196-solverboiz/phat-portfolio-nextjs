import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';

export function ContactPanel() {
  return (
    <section id="contact" className="contact-panel">
      <div>
        <h2>Liên hệ</h2>
        <p>Xem thêm các repo hoặc kết nối với Phát.</p>
      </div>
      <div className="hero-actions">
        <Button asChild><a href={profile.githubUrl}>GitHub của Phát</a></Button>
        <Button asChild variant="secondary"><a href={profile.linkedinUrl}>LinkedIn</a></Button>
        {profile.email && <Button asChild variant="secondary"><a href={`mailto:${profile.email}`}>Gửi email</a></Button>}
      </div>
    </section>
  );
}
