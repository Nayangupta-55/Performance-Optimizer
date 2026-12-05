# Performance Optimization

A web tool for the News Blog newsroom that replaces paper systems and Excel sheets. Floor staff log slow pages, set a target load time for each, and track every fix from open to done.

## Features

- Add optimization tasks with a title, category, priority, current load time and target load time
- Summary of open, in-progress and completed tasks, plus the average planned speed-up
- Search by title or category, filter by status, and sort by biggest improvement, slowest page or newest
- Change a task's status or delete it
- Work survives page refreshes (saved in the browser's `localStorage`)

## Project structure

```
src/
  api/mockApi.js          Mock backend: latency, localStorage, offline failures
  components/
    Summary.jsx           Status counts and average speed-up
    TaskForm.jsx          Add-task form with validation
    TaskList.jsx          Task cards with status select and delete
  hooks/useOnlineStatus.js
  utils/
    sanitize.js           XSS sanitisation for text input
    validate.js           Form rules, categories, priorities, statuses
    analytics.js          Simulated analytics ping
  App.jsx                 State, filtering, sorting, data loading
  App.test.jsx            Component tests (happy and unhappy paths)
  styles.css              Monochrome design tokens and layout
```

## How the requirements are met

**Happy path**
- Clear interface with one primary task per panel: add on the left, review on the right
- Consistent data: every task goes through the same validation and has the same fields

**Unhappy path**
- *Empty states:* an empty list or empty search shows "No data found" with a next step
- *Bad connectivity:* a loading indicator shows during every async call, failed loads offer "Try again", and a banner appears when the device is offline
- *Invalid inputs:* submission is blocked, bad fields get a red border and `aria-invalid`, an error message appears under each, and focus moves to the first bad field

**Non-functional**
- *Accessibility:* skip link, landmarks, a visible label for every control, per-task names on status and delete controls, visible focus rings, keyboard operation, reduced-motion support, and text contrast of at least 4.5:1 by design. Run a Lighthouse audit on the production build to confirm the score.
- *Telemetry:* adding a task, changing a status and deleting a task log `[Analytics] User interacted with Performance Optimization: <action>` to the console
- *Security:* all text inputs pass through `sanitizeText` before reaching state. It removes tags, script blocks, `javascript:` URLs and inline event handlers. React also escapes output on render.
- *Performance:* `useMemo` for the filtered list and summary stats, `useCallback` for handlers passed to children, and `React.memo` on the components
- *Design:* a grey-only palette defined as CSS custom properties, with spacing in 8, 16 and 32px steps. The single red token `--danger` is used only for invalid-field feedback.

## Connecting a real backend

All data access goes through four functions in `src/api/mockApi.js`: `fetchTasks`, `createTask`, `updateTaskStatus` and `deleteTask`. Replace their bodies with real requests that return the same shapes and the components need no changes. Keep API keys in environment variables, never in source.

## Nayan Gupta
