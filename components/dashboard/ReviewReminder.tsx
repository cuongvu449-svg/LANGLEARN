// components/dashboard/ReviewReminder.tsx
import Link from 'next/link';
import { Bell } from 'lucide-react';

export function ReviewReminder({ count }: { count: number }) {
  return (
    <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 p-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Bell className="h-5 w-5 text-orange-500 shrink-0" />
        <div>
          <p className="font-semibold text-orange-800 dark:text-orange-300">
            Bạn có {count} thẻ cần ôn tập hôm nay!
          </p>
          <p className="text-sm text-orange-600 dark:text-orange-400">
            Ôn tập để duy trì streak và tăng EXP
          </p>
        </div>
      </div>
      <Link
        href="/vocabulary/review"
        className="shrink-0 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors"
      >
        Ôn ngay
      </Link>
    </div>
  );
}
