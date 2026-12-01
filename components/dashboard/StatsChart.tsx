'use client';
// components/dashboard/StatsChart.tsx
// Dynamic import – Recharts chỉ load khi cần

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface Activity {
  activity_date: string;
  words_reviewed: number;
  words_learned: number;
  exp_earned: number;
}

export function StatsChart({ data }: { data: Activity[] }) {
  const chartData = [...data]
    .reverse()
    .slice(-14) // 14 ngày gần nhất
    .map(d => ({
      date:     format(new Date(d.activity_date), 'dd/MM', { locale: vi }),
      'Ôn tập': d.words_reviewed,
      'Từ mới': d.words_learned,
      EXP:      d.exp_earned,
    }));

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        Chưa có dữ liệu hoạt động
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={256}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Ôn tập" fill="#6366f1" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Từ mới" fill="#22c55e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
