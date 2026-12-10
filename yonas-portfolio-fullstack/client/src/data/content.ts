export const EMAIL = 'yonas@yonasdemis.dev';

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'offer', label: 'Services' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
] as const;

export const SPECIALTIES = ['React & Next.js apps', 'Node.js APIs', 'fast, accessible UIs', 'e-commerce platforms', 'AI-powered solutions'];

export const SKILLS = [
  'HTML5', 'CSS3', 'JavaScript (ES6+)', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express',
  'PostgreSQL', 'MongoDB', 'Tailwind CSS', 'REST & GraphQL', 'Git & GitHub', 'Figma to code', 'Docker', 'Vercel',
];

export const SERVICES = [
  { title: 'Frontend development', summary: 'Fast, accessible interfaces in React and Next.js.', detail: 'Component libraries, responsive layouts, animation and SEO-ready pages that score well on Core Web Vitals.' },
  { title: 'Backend APIs', summary: 'Reliable Node.js services your frontend can trust.', detail: 'REST and GraphQL APIs, authentication, payments, background jobs and PostgreSQL or MongoDB data models.' },
  { title: 'UI/UX implementation', summary: 'Figma designs turned into pixel-accurate code.', detail: 'Design-system setup, Tailwind theming and micro-interactions that match the design and stay maintainable.' },
  { title: 'Development tools', summary: 'A workflow built for shipping weekly.', detail: 'VS Code, Git and GitHub Actions, Docker, Vercel, Postman and Playwright for tests that catch regressions early.' },
];

export interface TimelineEntry { role: string; place: string; period: string; text: string }

export const TIMELINES: Record<'experience' | 'education', TimelineEntry[]> = {
  experience: [
    { role: 'Full-Stack Developer', place: 'Freelance', period: '2024 – Present', text: 'Delivering e-commerce, SaaS and booking apps for clients in Ethiopia and abroad using React, Next.js and Node.js.' },
    { role: 'Frontend Developer Intern', place: 'Tech Studio, Addis Ababa', period: '2023 – 2024', text: 'Built responsive interfaces and a shared component library with React and Tailwind CSS in a four-person team.' },
  ],
  education: [
    { role: 'BSc, Software Engineering', place: 'Your university', period: '2019 – 2023', text: 'Focus on web systems, databases and algorithms. Final project: a clinic queue platform.' },
    { role: 'Full-Stack Web Development', place: 'Online bootcamp', period: '2022', text: 'Project-based training in JavaScript, React and Node.js.' },
  ],
};
