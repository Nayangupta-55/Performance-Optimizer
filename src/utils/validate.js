export const CATEGORIES = ['Images', 'Scripts', 'Fonts', 'Caching', 'Layout shifts', 'Database'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const STATUSES = ['Open', 'In progress', 'Done'];

export const MAX_MS = 60000;

/** Returns an object of { field: message }. Empty object means valid. */
export function validateTask({ title, category, currentMs, targetMs }) {
  const errors = {};

  if (!title) errors.title = 'Enter a task title.';
  else if (title.length < 3) errors.title = 'Title must be at least 3 characters.';
  else if (title.length > 80) errors.title = 'Title must be 80 characters or fewer.';

  if (!CATEGORIES.includes(category)) errors.category = 'Choose a category.';

  const current = Number(currentMs);
  const target = Number(targetMs);

  if (currentMs === '' || !Number.isFinite(current) || current <= 0 || current > MAX_MS) {
    errors.currentMs = `Enter a load time between 1 and ${MAX_MS.toLocaleString()} ms.`;
  }
  if (targetMs === '' || !Number.isFinite(target) || target <= 0 || target > MAX_MS) {
    errors.targetMs = `Enter a target between 1 and ${MAX_MS.toLocaleString()} ms.`;
  } else if (!errors.currentMs && target >= current) {
    errors.targetMs = 'Target must be faster than the current load time.';
  }

  return errors;
}

export const improvementPct = (currentMs, targetMs) =>
  currentMs > 0 ? Math.round(((currentMs - targetMs) / currentMs) * 100) : 0;
