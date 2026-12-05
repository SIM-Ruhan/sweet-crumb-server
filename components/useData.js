'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function useData(path) {
  const [state, setState] = useState({ data: null, error: '' });
  const reload = useCallback(
    () => api(path, { auth: true }).then((data) => setState({ data, error: '' })).catch((e) => setState({ data: null, error: e.message })),
    [path],
  );
  useEffect(() => { setState({ data: null, error: '' }); reload(); }, [reload]);
  return { ...state, reload };
}
