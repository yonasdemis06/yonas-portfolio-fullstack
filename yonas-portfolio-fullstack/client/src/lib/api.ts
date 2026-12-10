import type { ContactPayload, FieldErrors, Project, Review, ReviewErrors, ReviewPayload } from '../types';

const BASE: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  fieldErrors?: FieldErrors & ReviewErrors;
  constructor(message: string, fieldErrors?: FieldErrors & ReviewErrors) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

export async function fetchProjects(signal?: AbortSignal): Promise<Project[]> {
  const res = await fetch(`${BASE}/api/projects`, { signal });
  if (!res.ok) throw new ApiError('Could not load projects.');
  const data = await res.json();
  if (!Array.isArray(data.projects)) throw new ApiError('Unexpected response.');
  return data.projects as Project[];
}

export async function sendContact(payload: ContactPayload): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError(`Can't reach the server. Check your connection or email ${'yonas@yonasdemis.dev'}.`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new ApiError(data.message ?? 'Something went wrong. Please try again.', data.errors);
  return data.message ?? 'Message sent.';
}

export async function fetchReviews(signal?: AbortSignal): Promise<Review[]> {
  const res = await fetch(`${BASE}/api/reviews`, { signal });
  if (!res.ok) throw new ApiError('Could not load reviews.');
  const data = await res.json();
  if (!Array.isArray(data.reviews)) throw new ApiError('Unexpected response.');
  return data.reviews as Review[];
}

export async function sendReview(payload: ReviewPayload): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new ApiError(data.message ?? 'Something went wrong. Please try again.', data.errors);
  return data.message ?? 'Thank you for your review.';
}
