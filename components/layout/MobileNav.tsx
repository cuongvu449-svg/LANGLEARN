'use client';
// components/layout/MobileNav.tsx – Drawer menu cho mobile

import { useState } from 'react';
import { Menu, X, LayoutDashboard, BookOpen, GraduationCap, Headphones, FileText, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard',  label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/vocabulary', label: 'Từ vựng',     icon: BookOpen },
  { href: '/grammar',    label: 'Ngữ pháp',    icon: GraduationCap },
  { href: '/listening',  label: 'Luyện nghe',  icon: Headphones },
  { href: '/reading',    label: 'Đọc hiểu',    icon: FileText },
  { href: '/settings',   label: 'Cài đặt',     icon: Settings },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} className="icon-btn">
        <Menu className="h-5 w-5" />
      </button>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="relative z-50 flex w-64 flex-col bg-card border-r">
            <div className="flex h-16 items-center justify-between px-6 border-b">
              <span className="text-xl font-bold">🎓 LangLearn</span>
              <button onClick={() => setOpen(false)} className="icon-btn">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-4">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                    pathname.startsWith(href)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent'
                  )}
                >
                  <Icon className="h-5 w-5" /> {label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}
