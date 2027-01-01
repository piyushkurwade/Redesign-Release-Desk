import { useSyncExternalStore } from 'react';
import type { Comment, Decision, Release } from './releases';

const storageKey = 'release-desk-reviews-v1';

interface Review extends Comment {
  decision: Decision;
}

type Reviews = Record<string, Review[]>;

function readReviews(): Reviews {
  try {
    const value = window.localStorage.getItem(storageKey);
    const parsed = value ? JSON.parse(value) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

let reviews = readReviews();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    reviews = readReviews();
    notify();
  }
});

export function useReviews() {
  return useSyncExternalStore(subscribe, () => reviews);
}

function saveReviews(next: Reviews) {
  reviews = next;
  try {
    if (Object.keys(next).length > 0) {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // Keep the session usable when the browser blocks storage.
  }
  notify();
}

export function recordReview(releaseId: string, decision: Decision, text: string) {
  const earlier = reviews[releaseId] ?? [];
  const review = { author: 'You', date: new Date().toISOString(), text, decision };
  saveReviews({ ...reviews, [releaseId]: [...earlier, review] });
}

export function resetReviews() {
  saveReviews({});
}

export function currentStatus(release: Release, reviews: Reviews) {
  return reviews[release.id]?.at(-1)?.decision ?? release.status;
}
