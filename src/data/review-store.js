import { useMemo, useSyncExternalStore } from 'react';
import { queueData } from './insulator-data';

// Inspection lifecycle inside this app. Hand-off of Approved inspections to the asset master happens
// outside this UI.
export const STATUS = { SUBMITTED: 'Submitted', APPROVED: 'Approved' };
export const STATUSES = [STATUS.SUBMITTED, STATUS.APPROVED];

// One review per inspection. Saving replaces the previous review outright: there is no history and
// no per-inspector tracking, so the latest review is the result of record.
// Persisted in localStorage as a stand-in for the real backend.
const KEY = 'tx-inspection-reviews';
const listeners = new Set();

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
let reviews = load();

export function saveReview(id, review) {
  reviews = { ...reviews, [id]: review };
  try {
    localStorage.setItem(KEY, JSON.stringify(reviews));
  } catch {
    // storage unavailable: keep the in-memory copy for this session
  }
  listeners.forEach((l) => l());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => reviews;

export const useReviews = () => useSyncExternalStore(subscribe, getSnapshot);

// Queue records with their live status (a saved review wins over the seeded status).
export function useRecords() {
  const saved = useReviews();
  return useMemo(
    () => queueData.records.map((r) => (saved[r.id]?.status ? { ...r, status: saved[r.id].status } : r)),
    [saved]
  );
}
