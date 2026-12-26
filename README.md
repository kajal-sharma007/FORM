# FORM. Architecture & Interior Design

From imagination to existence.

FORM is a single-page studio site with three original architectural studies. Choose **The Courtyard House**, **The Ridge House**, or **The Lantern House** in the hero to change the measured drawing and the scroll walkthrough. Each route closes with a project brief. The address retains the selection for links such as `/?design=ridge#interiors`.

## Run locally

Use Node.js 22.13 or later.

```bash
npm ci
npm run dev
```

Open [the development site](http://localhost:3000). Build and preview the production export.

```bash
npm run build
npm start
```

The preview serves the static export at [port 3100](http://127.0.0.1:3100). Use `PORT` to change it.

## Contact and deployment

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_FORM_EMAIL` for a real studio inbox. The form opens a prefilled email draft when an inbox is configured. With no inbox configured, it downloads a local plain-text brief. Set `NEXT_PUBLIC_SITE_URL` to the public origin for social metadata outside Vercel.

Import this directory as a Next.js project in Vercel. The build exports the site to `out/` using the checked-in Vercel configuration. Scene assets and fonts are served as local static files.

## Checks and model edits

```bash
npm run lint
npm run typecheck
npx playwright install chromium
npm run build
npm test
```

Set `PLAYWRIGHT_CHANNEL=chrome` to test with a locally installed Chrome. Tests cover desktop and phone navigation, reverse scrolling, controls, form download, reduced motion, WebGL fallback and eight responsive sizes. Test screenshots go into Playwright’s ignored working directory.

The dimensions in `src/config/floor-plan.json` and `src/config/additional-plans.json` drive the drawings and the GLB shells. Run `npm run model:build` after changing a shell. Keep `src/config/camera-paths.ts` and `src/config/study-cameras.ts` aligned with the revised openings and room proportions.

## Documentation

- [Reference analysis](docs/reference-analysis.md)
- [Animation map](docs/animation-map.md)
- [Asset sources](docs/asset-manifest.md)
- [Rendering and browser verification](docs/performance-report.md)
# FORM
