import { useEffect, useState } from 'react';
import { safeStorage } from './storageService';
import { readingPlans, sanitizeJournal } from '../data/dailyJourney';

export function useDailyJourney() {
  const [journal, setJournal] = useState(() => sanitizeJournal(safeStorage.get('siyer_daily_journal', {})));
  const [activePlanId, setActivePlanId] = useState(() => safeStorage.get('siyer_active_plan', 'kindness'));
  const [storageAvailable, setStorageAvailable] = useState(true);
  useEffect(() => {
    try {
      localStorage.setItem('siyer_daily_journal', JSON.stringify(journal));
      localStorage.setItem('siyer_active_plan', JSON.stringify(activePlanId));
      setStorageAvailable(true);
    } catch { setStorageAvailable(false); }
  }, [journal, activePlanId]);
  const updateDay = (day, patch) => setJournal(previous => sanitizeJournal({ ...previous, [day]: { ...previous[day], ...patch } }));
  const importJourney = value => {
    if (value.dailyJournal) setJournal(sanitizeJournal(value.dailyJournal));
    if (readingPlans.some(plan => plan.id === value.activePlan)) setActivePlanId(value.activePlan);
  };
  return { journal, activePlanId, setActivePlanId, storageAvailable, updateDay, importJourney };
}
