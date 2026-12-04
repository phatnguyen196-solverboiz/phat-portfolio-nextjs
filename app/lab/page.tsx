import type { Metadata } from 'next';
import Link from 'next/link';
import { PhysicsLab } from '@/components/physics-lab';
import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';
import { siteOpenGraph } from '@/lib/site';

const title = 'Phòng lab mô phỏng';
const description = 'Mô phỏng con lắc đơn phi tuyến tương tác theo thời gian thực với React, TypeScript và SVG.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/lab' },
  openGraph: { ...siteOpenGraph, title: `${title} · ${profile.name}`, description, url: '/lab' },
};

export default function LabPage() {
  return (
    <section className="shell section page-heading" aria-labelledby="lab-title">
      <div className="catalog-heading" style={{ marginBottom: '1.75rem' }}>
        <p className="project-category">Vật lý Tính toán & Tương tác Web</p>
        <h1 id="lab-title">Phòng lab con lắc đơn</h1>
        <p>
          Minh họa giải phương trình vi phân phi tuyến con lắc đơn bằng tích phân điểm giữa (RK2) và vẽ đồ thị góc lệch θ(t) trực tiếp trên trình duyệt.
        </p>
      </div>
      <PhysicsLab />
      <div className="hero-actions">
        <Button asChild><Link href="/projects">Xem các dự án chính</Link></Button>
        <Button asChild variant="secondary"><Link href="/about">Xem hồ sơ HCMUS & CV</Link></Button>
      </div>
    </section>
  );
}
