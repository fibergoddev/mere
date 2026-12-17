# mere

[Open the production feed](https://mere-one.vercel.app/)

A static Vite and React app with locally hosted fonts, original art and synthesized ambient audio. No database or API credentials are needed.

## Local development

Use a current Node.js release with native TypeScript support (Node 24 or later). Run `npm ci`, then `npm run dev`. Run `npm test` for the full rotation checks and `npm run build` for type checking and production bundling.

For browser checks, install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to an existing Chromium executable. Run `node tests/browser.mjs` while the local dev server is running on port 5173. An optional URL argument tests a different server.

## Content and playback

- Every new note is tied to the local calendar date. The [calendar](src/calendar.ts) covers weekdays, month changes, year transitions, leap day and other milestones. The first three posts feature the date. Other notes pair [calendar-aware headings](src/titles.ts) with the matching themes in [words.ts](src/words.ts). December 17, 2026 also has a set of 24 individually written posts.
- The schedule lives in [src/feed.ts](src/feed.ts). It combines 145 scenes with the date-specific writing. The 24 daily slots alone provide 14,232 distinct posters from December 17, 2026 through July 31, 2028 inclusive. The schedule keeps running after that.
- The feed changes at local midnight. A permalink encodes the original calendar date so saved and shared notes stay the same across time zones. Older undated links keep their previous text. Run `node tests/midnight.mjs` against the dev server to check the New Year transition.
- The rotation gives each of 70 consecutive days a separate stream of 4,872 regular posts. Longer sessions cycle through the collection. Individual illustrations and lines return sooner in different combinations. The saved list, theme and reading position are stored in this browser. Clearing site data resets them.
- Keep the text ordering and scene filenames stable to preserve shared post IDs. The [poster renderer](src/Poster.tsx) uses the same lettering for on-screen and 1080 by 1350 JPEG exports.
- The [Web Audio engine](src/audio.ts) mixes ambient noise and soft tones. Sounds are optional, begin with a user gesture and fade out when paused.

## Assets and hosting

The built-in image generator produced the [sun logo](public/sun.png), [sky](public/sky.webp), meadow and 16 nine-panel sheets. The [prompts](scripts/prompts.json) identify the originals. The site ships the finished [WebP art](public/art). The optional `node scripts/art.mjs <originals-folder>` step needs the original PNGs and a local tmp folder. A normal build uses the finished files directly.

The tabs and top controls use [Liquid Glass UI](https://liquidglass.onemorethink.dev/) with its [MIT license](src/components/liquid-glass/LICENSE). Fonts are distributed via Fontsource. The Vercel project is named **mere**. Vercel builds the app from this directory and serves `dist`. Artwork URLs use immutable caching, so use new filenames when replacing published images.
