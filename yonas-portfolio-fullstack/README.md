# Yonas Demis – Portfolio (React + TypeScript + Tailwind + Framer Motion, Node + Express API)

## Run it (VS Code terminal, Node 18+)

```bash
# 1. from this folder – installs root, /server and /client
npm run install:all

# 2. optional: configure the API (SMTP email is optional)
cp server/.env.example server/.env

# 3. start API (http://localhost:4000) and site (http://localhost:5173) together
npm run dev
```

Open http://localhost:5173. Or run them separately:

```bash
cd server && npm install && npm run dev      # terminal 1
cd client && npm install && npm run dev      # terminal 2
```

## Production

```bash
npm run build      # builds client/dist
npm start          # Express serves the API + the built site on PORT (default 4000)
```

## Portrait behaviour

`client/src/components/PortraitLayer.tsx` keeps the portrait fixed: it rises with the hero, rests under the navbar, then sits behind the **About me** heading only (full opacity) and leaves with the About section. Resize it via `.portrait-slot` in `client/src/index.css`.

## Project previews (the moving website in "I build real products")

Each project's frame shows a website scrolling by itself. Priority (a layer appears only if its file exists):

1. **Screen recording**: add `video: '/assets/projects/ecommerce-demo.mp4'` to the project in `server/data/projects.js` (and `client/src/data/projects.ts`), and put the file in `client/public/assets/projects/`. Record the browser at ~1280px wide, 10–15 s, no audio; keep it under ~3 MB (mp4/H.264 or webm).
2. **Full-page screenshot**: save a tall screenshot as the project's `image` (e.g. `ecommerce-project.jpg`). It auto-scrolls top to bottom and back. In Chrome: DevTools → Ctrl/Cmd+Shift+P → "Capture full size screenshot".
3. Otherwise the built-in animated preview from `client/src/data/mocks.ts` is shown.

## Where to edit things

| What | File |
| --- | --- |
| Projects (text, tech pills, links, screenshot path) | `server/data/projects.js` (+ `client/src/data/projects.ts` fallback) |
| Project screenshots | drop files in `client/public/assets/projects/` using the names in `projects.js` |
| Services, experience, education, skills, email | `client/src/data/content.ts` |
| Client reviews (approved, shown on site) | `server/data/reviews.js` (+ `client/src/data/reviews.ts` fallback) |
| Colours / fonts | `client/src/index.css` (`:root`) and `client/tailwind.config.js` |
| Social links (currently `#`) | `Hero.tsx`, `Contact.tsx` |
| Contact email delivery | `server/.env` (`SMTP_*`, `MAIL_TO`). Without it, enquiries are saved to `server/data/enquiries.ndjson` |

## API

- `GET  /api/health`
- `GET  /api/projects`
- `POST /api/contact`  `{ name, email, message }` → `{ ok, message }` or `422 { ok:false, errors }` (rate limited: 5 / 15 min / IP)

## Client reviews

The **Reviews** section shows the average rating, a clickable star breakdown (filters the cards), a featured quote and all reviews. The sample reviews are placeholders: replace them with real feedback in `server/data/reviews.js` and `client/src/data/reviews.ts`.

Visitors can send a review with the **Write a review** button. New reviews are saved to `server/data/reviews-pending.ndjson` (not shown publicly). To publish one, copy it into `server/data/reviews.js` (use the same fields as the others, add an `id` and a `date`).
