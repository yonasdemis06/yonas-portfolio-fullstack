export interface ProjectFeature { title: string; text: string }

export interface Project {
  id: string;
  tab: string;
  name: string;
  category: string;
  description: string;
  features: ProjectFeature[];
  tech: string[];
  badges: [string, string] | string[];
  /** full-page screenshot of the site – auto-scrolls inside the frame */
  image: string;
  /** optional screen recording (mp4/webm) – wins over the screenshot */
  video?: string;
  gradient: string;
  demo: string;
  github: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  website?: string; // honeypot, must stay empty
}

export type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

export interface Review {
  id: string;
  name: string;
  role: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** what the client hired Yonas for (optional) */
  project?: string;
  /** ISO date, e.g. 2026-09-14 */
  date: string;
  /** shown in the large quote at the top of the section */
  featured?: boolean;
}

export interface ReviewPayload {
  name: string;
  role?: string;
  rating: number;
  text: string;
  website?: string; // honeypot, must stay empty
}

export type ReviewErrors = Partial<Record<'name' | 'rating' | 'text', string>>;
