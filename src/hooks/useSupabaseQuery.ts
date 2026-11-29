import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useSupabaseQuery<T>(
  table: string,
  select: string,
  order: { column: string; ascending: boolean },
  filters?: { column: string; value: string }[],
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      setError(null);

      let query = supabase.from(table).select(select).order(order.column, {
        ascending: order.ascending,
      });
      if (filters) {
        for (const f of filters) query = query.eq(f.column, f.value);
      }

      const { data, error } = await query;
      if (cancelled) return;
      if (error) {
        // Never surface the provider's message: it leaks table, policy and grant detail.
        console.error(`query on ${table} failed`, error);
        setError('Please refresh the page and try again.');
        setData([]);
      } else {
        setData((data ?? []) as T[]);
      }
      setLoading(false);
    }

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, select, order.column, order.ascending]);

  return { data, loading, error };
}
