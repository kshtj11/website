# kshtj.in

Portfolio of **Kshitij Ghag**, interaction designer (IDC School of Design, IIT Bombay). Live at **https://kshtj.in**.

Designed in Figma and built from scratch with Next.js (static export), React, TypeScript and Tailwind CSS v4. Hosted on GitHub Pages. The only runtime dependencies are Next, React and `clsx`; images are prepared at build time with `sharp`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3001 (processes images first)
npm run build      # static site → out/
```

## Content

Everything editable lives in `src/content/`:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, role, email, socials, tabs |
| `pages.tsx` | Each tab's title + the line under it, About page |
| `projects.ts` | Work + Play projects: order, card text, case-study blocks |
| `play.ts` | Play page: sidebar groups → sections → pieces |
| `app/globals.css` (top) | Brand tokens: gradient stops, accent, neutrals |

## Images

Originals go in `media-src/` (not committed), which mirrors the site — folders and files are numbered in display order:

```
media-src/Work/05 Old Man and the Sea/cover.png, 01.png, 02.gif …
media-src/Play/03 Photography/01 2026/01.jpg …
```

`npm run images` (also run before `dev` and `build`) turns them into WebP + light grid copies in `public/projects/<slug>/`, and writes `src/content/media.generated.json`. Rename files to reorder; `_`-prefixed files are ignored.

## Motion

The site's motion language — solid colour blocks resolving in quadtree steps — lives in `src/components/motion/` (`blockEngine.ts` holds every timing). See [docs/STRUCTURE.md](docs/STRUCTURE.md) for sizing and motion references.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and publishes to GitHub Pages (about a minute).
