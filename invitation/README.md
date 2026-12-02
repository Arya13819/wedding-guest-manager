# Sanju & Guddu — Digital Wedding Invitation

React + Vite. Everything editable lives in `src/config.js` (names, dates, events, venues, phones, optional photos/music).

```bash
npm install
npm run dev        # live preview (http://localhost:5173)
npm run build      # static site in dist/
```

## Publish as a shareable website
Upload the `dist/` folder (after `npm run build`) to any static host — the build uses relative paths, so no setup is needed:
- **Netlify Drop**: drag `dist/` onto https://app.netlify.com/drop
- **Vercel / Cloudflare Pages / GitHub Pages**: point at this folder, build command `npm run build`, output `dist`.

Then open the public URL and use the WhatsApp button — it shares the live address.

## Music
`public/music.mp3` is an original, copyright-free tune (shehnai-style melody in raag Khamaj, tanpura, dholak) made by `node scripts/make-music.mjs out.wav` and encoded with `ffmpeg -i out.wav -b:a 96k public/music.mp3`. Edit the notes in the script to change the tune.

## Optional media
- Music: put an mp3 in `public/` and set `audioSrc: './music.mp3'` — a mute button appears automatically; playback starts only after the guest taps to open.
- Photos: add two or more images to `public/photos/` and set `photos: ['./photos/1.jpg','./photos/2.jpg']` — they replace the illustrated arches.

## Notes
- Countdown targets the start of 11 Dec 2026 (IST); the muhurat time isn't printed on the card. The calendar entry is all-day.
- Map buttons are Google Maps *searches* by venue name/address (no coordinates are claimed).
