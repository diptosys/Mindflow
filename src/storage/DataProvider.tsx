import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { AppData } from './types';
import { defaultData } from './defaults';
import { loadData, saveData } from './store';
import { notify } from '../ui/dialog';

interface DataContextValue {
  data: AppData;
  /** Changes the data and saves it. Always build the new value from `prev`, never from an older render's data. */
  update: (fn: (prev: AppData) => AppData) => void;
  /** Replaces everything, used by backup import. */
  replaceAll: (data: AppData) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [loaded, setLoaded] = useState(false);
  const pendingSave = useRef<AppData | null>(null);

  useEffect(() => {
    let alive = true;
    loadData().then((result) => {
      if (!alive) return;
      setData(result.data);
      setLoaded(true);
      if (result.recovered) {
        notify(
          "Your saved data couldn't be read",
          'The app has started fresh. If you have a backup file, you can import it from the Profile tab.',
        );
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  // Saves only after a change made through update or replaceAll, so unreadable saved data is
  // not overwritten until the person does something.
  useEffect(() => {
    const next = pendingSave.current;
    if (next === null) return;
    pendingSave.current = null;
    saveData(next).catch(() => {
      notify("Couldn't save", 'Your last change may not be kept. Please try again.');
    });
  }, [data]);

  const update = useCallback((fn: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      pendingSave.current = next;
      return next;
    });
  }, []);

  const replaceAll = useCallback((next: AppData) => {
    pendingSave.current = next;
    setData(next);
  }, []);

  const value = useMemo(() => ({ data, update, replaceAll }), [data, update, replaceAll]);

  if (!loaded) return null;
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useAppData must be used inside DataProvider');
  return ctx;
}
