// components/layout/Header.tsx
import Image from 'next/image';
import { Flame, Zap } from 'lucide-react';
import { MobileNav } from './MobileNav';

interface HeaderProps {
  username: string;
  avatarUrl?: string | null;
  streak: number;
  exp: number;
}

export function Header({ username, avatarUrl, streak, exp }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background/95 backdrop-blur px-4 md:px-6">
      <MobileNav />
      <div className="hidden md:block" />

      <div className="flex items-center gap-4">
        {/* Streak */}
        <div className="flex items-center gap-1.5 rounded-full bg-orange-100 dark:bg-orange-950 px-3 py-1.5">
          <Flame className="h-4 w-4 text-orange-500" />
          <span className="text-sm font-bold text-orange-600 dark:text-orange-400">{streak}</span>
        </div>

        {/* EXP */}
        <div className="flex items-center gap-1.5 rounded-full bg-yellow-100 dark:bg-yellow-950 px-3 py-1.5">
          <Zap className="h-4 w-4 text-yellow-500" />
          <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
            {exp.toLocaleString('vi-VN')} EXP
          </span>
        </div>

        {/* Avatar */}
        <div className="relative h-9 w-9 rounded-full overflow-hidden ring-2 ring-primary/20">
          <Image
            src={avatarUrl ?? `https://api.dicebear.com/9.x/initials/svg?seed=${username}`}
            alt={username}
            fill
            className="object-cover"
            sizes="36px"
            priority
          />
        </div>
      </div>
    </header>
  );
}
