# Chalkboard

Display a short message on your screen — white text on black, as large as possible. Built for loud venues where typing beats shouting.

**Live app:** [chalkboard-6zp.pages.dev](https://chalkboard-6zp.pages.dev/)

![Chalkboard showing “What track is this?” on a black background](docs/screenshot.png)

## Features

- Full-screen message display with auto-sized text
- Tap to edit, show, save, and reload messages
- Saved messages in local storage
- Installable PWA (Add to Home Screen)
- Works in portrait and landscape on phones, tablets, and desktop

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Cloudflare Pages

This project is deployed via [Cloudflare Pages](https://chalkboard-6zp.pages.dev/) with GitHub integration. Pushes to `main` deploy automatically.

Build settings:

| Setting | Value |
|---------|-------|
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | 22 |

## Usage

1. Open the app — you see a black screen.
2. Tap anywhere to type your message.
3. Tap **Show** to display it full screen.
4. Tap **Save** to keep the message for later.
5. Tap **Saved** to load a previous message.
6. Tap the expand icon for browser fullscreen (or install the PWA for a chromeless experience).

## Screenshots

Regenerate the README screenshot after UI changes:

```bash
npm run dev   # in another terminal
node scripts/screenshot.mjs
```

Requires Playwright (`npx playwright install chromium` on first run).
