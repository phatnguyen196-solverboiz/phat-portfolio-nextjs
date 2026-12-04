import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="shell section page-heading not-found-page">
      <h1>Không tìm thấy trang</h1>
      <p>Kiểm tra lại đường dẫn hoặc mở danh sách dự án của Phát.</p>
      <div className="hero-actions">
        <Button asChild><Link href="/projects">Xem dự án</Link></Button>
      </div>
    </section>
  );
}
