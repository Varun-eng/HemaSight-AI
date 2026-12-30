'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function ScreeningPage() {
  const router = useRouter();
  const supabase = createClient();

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Client-side auth guard — waits for session before rendering
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace('/login');
      } else {
        setReady(true);
      }
    };

    checkAuth();
  }, [router, supabase]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      age: Number(formData.get('age')),
      wbc: Number(formData.get('wbc')),
      rbc: Number(formData.get('rbc')),
      hemoglobin: Number(formData.get('hemoglobin')),
      platelets: Number(formData.get('platelets')),
      blast_cells: Number(formData.get('blast_cells')),
    };

    // Save to blood_tests table
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase.from('blood_tests').insert({
        user_id: user.id,
        ...payload,
      });
    }

    // Call backend XGBoost API
    try {
      const res = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error('Screening API error:', err);
      setResult({ error: 'Could not reach screening server.' });
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-500">Loading screening module...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold mb-2">Blood Test Screening</h1>
      <p className="text-slate-500 mb-6">
        Run XGBoost risk analysis on patient blood parameters.
      </p>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 gap-4 bg-white dark:bg-slate-900 p-6 rounded-xl shadow"
      >
        <input
          name="age"
          type="number"
          placeholder="Age"
          required
          className="border p-2 rounded"
        />
        <input
          name="wbc"
          type="number"
          step="0.01"
          placeholder="WBC"
          required
          className="border p-2 rounded"
        />
        <input
          name="rbc"
          type="number"
          step="0.01"
          placeholder="RBC"
          required
          className="border p-2 rounded"
        />
        <input
          name="hemoglobin"
          type="number"
          step="0.01"
          placeholder="Hemoglobin"
          required
          className="border p-2 rounded"
        />
        <input
          name="platelets"
          type="number"
          step="0.01"
          placeholder="Platelets"
          required
          className="border p-2 rounded"
        />
        <input
          name="blast_cells"
          type="number"
          step="0.01"
          placeholder="Blast Cells %"
          required
          className="border p-2 rounded"
        />

        <button
          type="submit"
          disabled={loading}
          className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Run Screening'}
        </button>
      </form>

      {result && (
        <div className="mt-6 p-4 rounded-xl bg-slate-100 dark:bg-slate-800">
          <h2 className="font-semibold mb-2">Result</h2>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}