# Architecture

## Overview

Pressroom is a single-page application for newsroom editorial management. The frontend is organized into distinct layers with clear separation of concerns.

## Module Responsibilities

### Pages (`src/pages/`)

Each page is a self-contained view that receives shared state via the `store` prop and a navigation callback. Pages own their local UI state (filters, form inputs, modal visibility) but delegate data mutations to the store.

| Page | Purpose |
|------|---------|
| `Overview` | Dashboard with KPI cards, section performance table, activity feed |
| `People` | Reporter management with filtering, sorting, section-level stats |
| `Articles` | Article listing, URL extraction, manual entry, star ratings |
| `Tasks` | Kanban board with drag-and-drop and mobile tap-to-move |
| `ApiDocs` | Ingest API documentation, endpoint specs, auth details |
| `Admin` | Account settings, password management, session management |

### Components (`src/components/`)

Reusable UI primitives that have no knowledge of business logic.

- **Modal**: Generic overlay with backdrop click-to-close, configurable width
- **StarRating**: 1-5 star input, used in article cards
- **SearchableSelect**: Type-to-filter dropdown, replaces native `<select>` for large option lists

### Hooks (`src/hooks/`)

- **useStore**: Central state management hook. Holds members, articles, and tasks arrays. Exposes read helpers (`getMember`, `memberStats`) and mutation functions (`addArticle`, `moveTask`, etc.). This is the seam where the API client will be injected in production.

### Utils (`src/utils/`)

Pure functions with no React dependencies. Safe to use in any context.

- **dates.js**: Date math and formatting (`todayStr`, `daysBetween`, `futureDays`)
- **formatting.js**: Display helpers for ratings and activity badge colors

### Data (`src/data/`)

Seed data that mirrors the shape of future API responses. Constants like `sections` also live here.

## Data Flow

```
useStore (state + mutations)
    ↓ passed as `store` prop
  Pages (local UI state + business logic)
    ↓ passed as individual props
  Components (pure presentation)
```

## Ingest API Design

The system is designed to accept articles from any external scraper or data source. We do not build or maintain scrapers — we provide a standardized ingest endpoint that accepts a JSON payload with a known schema.

Any tool that can make an HTTP POST (Scrapy, Puppeteer, custom scripts, Zapier, n8n) can push articles into the system. Authentication is via API key in the Authorization header.

See `src/pages/ApiDocs.jsx` for the full endpoint specification.

## Production Migration Path

1. Replace `useStore` internals with API calls (fetch/axios) to a real backend
2. Add React Router for URL-based navigation
3. Add authentication context wrapping the app
4. Replace seed data imports with API responses + loading states
5. Add error boundaries and retry logic at the page level
