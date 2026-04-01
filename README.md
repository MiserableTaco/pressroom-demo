# Pressroom

Newsroom management system for editorial teams. Built for managing reporters, tracking articles, assigning tasks, and integrating external content sources.

## Stack

- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Deployment**: Cloudflare Pages

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build

```bash
npm run build
```

Output goes to `dist/`. Deployed automatically via Cloudflare Pages on push to `main`.

## Project Structure

```
src/
  components/
    common/         Reusable UI components (Modal, StarRating, SearchableSelect)
    layout/         App shell components (Navbar)
  pages/            Page-level views (Overview, People, Articles, Tasks, ApiDocs, Admin)
  hooks/            Custom React hooks (useStore)
  utils/            Pure utility functions (dates, formatting)
  data/             Seed data and constants (will be replaced by API layer)
  App.jsx           Root component and view routing
  main.jsx          Entry point
  index.css         Global styles
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed design decisions and module responsibilities.

## Ingest API

The system accepts articles from any external source via a standard JSON POST endpoint. See the in-app API documentation (稿件 → 数据接口) for endpoint specs, authentication, and payload formats.

Supported integrations:
- RSS feed polling
- URL scraping
- WeChat Official Account sync
- Custom webhooks

## Development Notes

- State is currently managed via a custom `useStore` hook with React `useState`. This will be replaced with a proper backend + API client in the production build.
- Seed data in `src/data/` simulates the shape of real API responses.
- All date utilities are centralized in `src/utils/dates.js` to ensure consistent formatting across the app.
