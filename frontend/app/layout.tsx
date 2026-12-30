'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const hasRedirected = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const redirectToLogin = () => {
      if (hasRedirected.current) return;
      hasRedirected.current = true;
      setLoading(false); // Clear spinner immediately before redirect
      router.replace('/login');
    };

    // Initial check
    const checkAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (cancelled) return;

        if (!session) {
          redirectToLogin();
          return;
        }

        setLoading(false);
      } catch {
        if (!cancelled) redirectToLogin();
      }
    };

    checkAuth();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;

      if (!session) {
        redirectToLogin();
      } else {
        setLoading(false);
      }
    });

    // Safety timeout — always clear loading
    const timeout = setTimeout(() => {
      if (!cancelled) {
        setLoading(false);
        // If still no session after timeout, redirect
        supabase.auth.getSession().then(({ data }) => {
          if (!cancelled && !data.session) {
            redirectToLogin();
          }
        });
      }
    }, 5000);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, [router, supabase]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  return <>{children}</>;
}