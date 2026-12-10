import type { Review } from '../types';

/**
 * SAMPLE reviews – replace the names and text with real feedback from your clients.
 * The API (server/data/reviews.js) holds the same list; this copy is the offline fallback.
 */
export const fallbackReviews: Review[] = [
  { id: 'r1', name: 'Selam Tesfaye', role: 'Founder, Zema Boutique', rating: 5, featured: true, project: 'E-commerce platform', date: '2026-09-14',
    text: 'Yonas rebuilt our shop in three weeks. Checkout used to lose customers on slow phones; now pages load in under two seconds on 3G and orders went up the same month.' },
  { id: 'r2', name: 'Daniel Kebede', role: 'Operations Manager, Abay Clinic', rating: 5, featured: true, project: 'Clinic queue platform', date: '2026-08-02',
    text: 'The booking system cut our phone calls in half. Patients pick a slot themselves and reception sees the queue live. He even trained our staff, which nobody asked him to do.' },
  { id: 'r3', name: 'Marta Lindqvist', role: 'Product Lead, Nordlys Studio', rating: 5, featured: true, project: 'SaaS dashboard', date: '2026-06-21',
    text: 'Rare to find a developer who questions the spec before building it. He caught two flows that would have confused users and fixed them before we saw a single pixel.' },
  { id: 'r4', name: 'Michael Osei', role: 'CTO, Kora Logistics', rating: 5, featured: true, project: 'Node.js API', date: '2026-05-10',
    text: 'The code was typed, tested and documented. Our in-house team took it over without a handover call.' },
  { id: 'r5', name: 'Ruth Alemu', role: 'Marketing Director, Habesha Homes', rating: 5, project: 'Real estate listings', date: '2026-04-18',
    text: 'Our listings site finally feels as good as the properties. Search is fast and the map filters are exactly what buyers kept asking for.' },
  { id: 'r6', name: 'Hana Bekele', role: 'Co-founder, Qelem Learning', rating: 4, project: 'Learning dashboard', date: '2026-03-07',
    text: 'Clean dashboard and clear API docs. A couple of revisions took longer than planned, but communication was steady and the final result is solid.' },
  { id: 'r7', name: 'Liya Gebremedhin', role: 'Founder, Sheger Events', rating: 5, project: 'Landing page', date: '2026-02-12',
    text: 'From Figma to live in two weeks. Every animation matched the design and the page still scores above 95 on Lighthouse.' },
  { id: 'r8', name: 'Tomas Rivera', role: 'Owner, Rivera Coffee Roasters', rating: 4, project: 'Online store', date: '2026-01-19',
    text: 'Quick replies across time zones and great attention to detail. A late bug came up after launch and he fixed it for free.' },
];
