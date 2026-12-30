'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { Microscope, Dna, TrendingUp, FileText, MessageSquare } from 'lucide-react';

export default function Dashboard() {
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ tests: 0, images: 0, sessions: 0 });

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const [b, m, s] = await Promise.all([
          supabase.from('blood_tests').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('microscopic_images').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('analysis_sessions').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        ]);
        setStats({
          tests: b.count || 0,
          images: m.count || 0,
          sessions: s.count || 0,
        });
      }
    })();
  }, [supabase]);

  const modules = [
    {
      href: '/dashboard/screening',
      title: 'Blood Test Screening',
      desc: 'Run XGBoost risk analysis',
      icon: Microscope,
      className: 'from-blue-500 to-indigo-600',
    },
    {
      href: '/dashboard/image-visualization',
      title: 'Image Visualization',
      desc: 'Generate & compare cell images',
      icon: Dna,
      className: 'from-purple-500 to-pink-600',
    },
    {
      href: '/dashboard/relapse',
      title: 'Relapse Monitoring',
      desc: 'Track blood patterns over time',
      icon: TrendingUp,
      className: 'from-emerald-500 to-teal-600',
    },
    {
      href: '/dashboard/report',
      title: 'Clinical Report',
      desc: 'Download full PDF report',
      icon: FileText,
      className: 'from-slate-700 to-slate-900',
    },
    {
      href: '/dashboard/notes',
      title: 'Doctor Notes',
      desc: 'View clinical observations',
      icon: MessageSquare,
      className: 'from-orange-500 to-amber-600',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Welcome, {user?.email?.split('@')[0] || 'User'} 👋</h1>
      <p className="text-slate-500 mt-1">Your leukemia monitoring dashboard</p>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {[
          { label: 'Blood Tests', value: stats.tests },
          { label: 'Images', value: stats.images },
          { label: 'Sessions', value: stats.sessions },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="text-3xl font-bold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Modules */}
      <h2 className="text-xl font-semibold mt-10 mb-4">Modules</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.href}
              href={m.href}
              className={`bg-gradient-to-r ${m.className} text-white p-6 rounded-xl shadow-md hover:shadow-lg transition`}
            >
              <Icon className="w-7 h-7 mb-3" />
              <h3 className="text-lg font-semibold">{m.title}</h3>
              <p className="text-sm opacity-90">{m.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}