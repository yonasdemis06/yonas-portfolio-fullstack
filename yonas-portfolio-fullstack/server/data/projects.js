// Single source of truth for the portfolio projects.
// Edit this file (or replace it with a database call) and the site updates on next load.
// Media lives in client/public/assets/projects/ and is served at /assets/projects/<file>.
// What the browser frame shows (each only appears if the file exists):
//   video: '/assets/projects/<name>.mp4'  – a screen recording of you scrolling the site (muted, looped)
//   image: a FULL-PAGE screenshot (tall image) – auto-scrolls top to bottom like someone browsing
//   otherwise a built-in animated preview is shown.
module.exports = [
  {
    "id": "airpods-pro",
    "tab": "AirPods Pro",
    "name": "AirPods Pro",
    "category": "Product Landing Page",
    "description": "A cinematic landing page concept for wireless earbuds, inspired by Apple’s AirPods Pro site. Visitors can try the noise-control modes, explore hearing health demos, compare models and open a buy drawer, in five languages.",
    "features": [
      {
        "title": "Sound mode simulator",
        "text": "Switch between noise cancellation, transparency and adaptive audio."
      },
      {
        "title": "Five languages",
        "text": "English, Amharic, French, Spanish and Arabic with right-to-left layout."
      },
      {
        "title": "Compare and buy",
        "text": "A model comparison table and a slide-in buy drawer."
      }
    ],
    "tech": [
      "React",
      "Tailwind CSS",
      "JavaScript",
      "HTML5"
    ],
    "badges": [
      "Landing page",
      "5 languages"
    ],
    "image": "/assets/projects/airpods-pro.jpg",
    "gradient": "linear-gradient(135deg,#0b1f3a,#2997ff)",
    "demo": "/projects/airpods-pro/index.html",
    "github": "#"
  },
  {
    "id": "spotify-clone",
    "tab": "Spotify Clone",
    "name": "Spotify Web Player Clone",
    "category": "Music Streaming Web App",
    "description": "A music player clone with a library sidebar, shelves of artists, albums, radio and charts, and a bottom player bar. The music is synthesized live in the browser, in five interface languages.",
    "features": [
      {
        "title": "Playback in the browser",
        "text": "Synthesized tracks with queue, shuffle, repeat and volume."
      },
      {
        "title": "Search, likes and playlists",
        "text": "Find music, save favourites and create playlists."
      },
      {
        "title": "Lyrics and five languages",
        "text": "Includes Amharic, plus right-to-left Arabic."
      }
    ],
    "tech": [
      "React",
      "Tailwind CSS",
      "Web Audio API",
      "JavaScript"
    ],
    "badges": [
      "Player",
      "5 languages"
    ],
    "image": "/assets/projects/spotify-clone.jpg",
    "gradient": "linear-gradient(135deg,#0d3b22,#1db954)",
    "demo": "/projects/spotify-clone/index.html",
    "github": "#"
  }
];
