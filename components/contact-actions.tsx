'use client';

import { useEffect, useState } from 'react';
import { CheckIcon, ClockIcon, CopyIcon, PrinterIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';

export function CopyEmailButton({ variant = 'secondary' }: { variant?: 'primary' | 'secondary' }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button type="button" variant={variant} onClick={handleCopy} className="no-js-hide">
      {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      {copied ? 'Đã sao chép Email!' : 'Sao chép Email'}
    </Button>
  );
}

export function PrintCvButton() {
  return (
    <Button type="button" variant="secondary" onClick={() => window.print()} className="no-print no-js-hide">
      <PrinterIcon size={16} />
      In / Xuất CV (PDF)
    </Button>
  );
}

type ClockSnapshot = { timeStr: string; dateStr: string; isWorkingHours: boolean };

function readVietnamClock(): ClockSnapshot {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);
  const dateStr = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now);
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: 'numeric',
      hour12: false,
    }).format(now),
  );
  return { timeStr, dateStr, isWorkingHours: hour >= 8 && hour < 22 };
}

export function VietnamClockBadge() {
  const [clock, setClock] = useState<ClockSnapshot | null>(null);

  useEffect(() => {
    const update = () => setClock(readVietnamClock());
    const init = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(init);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="contact-clock-pill">
      <ClockIcon size={15} />
      <span className="contact-clock-mono">{clock ? clock.timeStr : '--:--:--'}</span>
      <span>· GMT+7 ({clock ? (clock.isWorkingHours ? 'Đang trong giờ làm việc' : 'Ngoài giờ') : 'TP.HCM'})</span>
    </div>
  );
}
