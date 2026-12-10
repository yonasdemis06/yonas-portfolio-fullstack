// Simple fallback previews, shown only if a project's screenshot is missing (see SiteMedia.tsx).
const mock = (title: string, bg: string) =>
  `<div class="mk" style="background:${bg};color:#fff;padding:6em 2em;text-align:center;font-size:1.4em;font-weight:800">${title}</div>`;

export const MOCKS: Record<string, string> = {
  'airpods-pro': mock('AirPods Pro', '#000'),
  'spotify-clone': mock('Spotify Web Player Clone', '#121212'),
};
