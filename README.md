# Performance Optimization (ENG-84718)

React + Vite tool for the News Blog newsroom to log slow pages, set target load times and track fixes.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest suite (happy + unhappy paths, a11y names, sanitisation)
npm run lint     # zero warnings allowed
npm run build
```

Data is stored in `localStorage` through `src/api/mockApi.js`, so staff keep their work across refreshes.
Replace that module with real endpoints when a backend exists; the components do not change.

Definition of Done: tests, lint and build pass; `PROMPTS.md` is in the root; no secrets or PII in source.
