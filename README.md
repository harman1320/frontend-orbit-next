# Orbit – Frontend (Next.js)

Next.js (Pages Router) version of the Orbit frontend. It talks to the existing Node.js backend – nothing here replaces the backend.

## Setup

```bash
npm install
# fill in the values in .env  (see below)
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Environment variables (`.env`)

| Variable | Was (Vite) | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `VITE_API_URL` | Base URL of the Node.js backend |
| `NEXT_PUBLIC_CLOUDFRONT_URL` | `VITE_CLOUDFRONT_URL` | CloudFront URL that serves repository files |

Next.js only exposes variables prefixed with `NEXT_PUBLIC_` to the browser, so the `VITE_` prefix had to change. Restart the dev server after editing `.env`; `NEXT_PUBLIC_*` values are inlined at build time.

## Structure

```
api/          All backend calls (one file per resource) – pages never call axios directly
  client.js     axios instance, env vars, Bearer-token helper
  auth.js       login, signup
  users.js      profile get / update / delete
  repos.js      list, search, create, update, visibility, CloudFront file fetch
  issues.js     list, get, create, update, delete
  index.js      re-exports everything:  import { loginUser } from "@/api"
pages/        Routes (file path = URL)
  _app.js       global CSS, AuthProvider, AuthGuard, ToastContainer
  index.js                       /
  auth.js                        /auth            (login)
  signup.js                      /signup
  dashboard.js                   /dashboard
  repos.js                       /repos
  profile/index|update|delete    /profile, /profile/update, /profile/delete
  repo/create.js                 /repo/create
  repo/[id]/index.js             /repo/:id
  repo/[id]/settings.js          /repo/:id/settings
  repo/[id]/issues/new.js        /repo/:id/issues/new
  issue/[id]/index.js            /issue/:id
  issue/[id]/edit.js             /issue/:id/edit
  events/[slug].js               /events/:slug
components/   Navbar, HomeNavbar, Footer, DeleteIssueButton, AuthGuard
context/      AuthContext (useAuth)
data/         events.js
constants/    asset paths
styles/       All CSS (the Pages Router only allows global CSS to be imported from _app.js)
public/images Logo, hero image, profile picture
```

## Notes on the conversion

- `react-router-dom` → `next/router` + `next/link`. The route guard that lived in `Routes.jsx` is now `components/AuthGuard.js`.
- `import.meta.env.VITE_*` → `process.env.NEXT_PUBLIC_*` (read once in `api/client.js`).
- `localStorage` is only touched inside effects / event handlers (pages are pre-rendered on the server, where it doesn't exist).
- Dynamic routes wait for `router.isReady` before fetching.
- Bootstrap's JS (tooltip/dropdown) is loaded dynamically in the browser.
- Removed unused Vite template files (`App.jsx`, `App.css`, `icons.svg`, Vite favicon) and unused dependencies (`uuid`, `@fontsource/roboto`, `uninstall`).

## Theming

- Colors live in `styles/theme.css` as CSS variables for `:root[data-theme="dark"]` and `:root[data-theme="light"]`. Use `var(--bg)`, `var(--text)`, `var(--accent)` etc. instead of hex values, and `rgba(var(--accent-rgb), .1)` for tints.
- The theme is applied before first paint by an inline script in `pages/_document.js` and managed by `context/ThemeContext.js`. The choice is saved in `localStorage` under `orbit-theme`; without one, the system setting is used.
- Sign-out must not call `localStorage.clear()`, or the saved theme is lost.
