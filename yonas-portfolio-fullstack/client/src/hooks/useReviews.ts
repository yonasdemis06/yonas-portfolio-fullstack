import { useEffect, useState } from 'react';
import { fallbackReviews } from '../data/reviews';
import { fetchReviews } from '../lib/api';
import type { Review } from '../types';

/** Starts with bundled reviews so the section is never empty, then swaps in the API's list. */
export function useReviews(): Review[] {
  const [reviews, setReviews] = useState<Review[]>(fallbackReviews);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchReviews(ctrl.signal)
      .then((list) => list.length > 0 && setReviews(list))
      .catch(() => {/* offline API: keep fallback */});
    return () => ctrl.abort();
  }, []);
  return reviews;
}
