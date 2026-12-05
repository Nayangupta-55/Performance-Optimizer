/**
 * Mock backend. Persists to localStorage so staff do not lose data on refresh,
 * adds realistic latency, and fails when the device is offline.
 */
const KEY = 'perf-optimizer:tasks:v1';
const LATENCY_MS = 900;

const SEED = [
  { id: 's1', title: 'Compress homepage hero images', category: 'Images', priority: 'High', status: 'In progress', currentMs: 4200, targetMs: 1800, createdAt: 1 },
  { id: 's2', title: 'Defer third-party ad scripts', category: 'Scripts', priority: 'High', status: 'Open', currentMs: 3600, targetMs: 2200, createdAt: 2 },
  { id: 's3', title: 'Self-host headline fonts', category: 'Fonts', priority: 'Medium', status: 'Open', currentMs: 2400, targetMs: 1700, createdAt: 3 },
  { id: 's4', title: 'Cache article API responses', category: 'Caching', priority: 'Medium', status: 'Done', currentMs: 1900, targetMs: 600, createdAt: 4 },
  { id: 's5', title: 'Reserve space for embedded videos', category: 'Layout shifts', priority: 'Low', status: 'Open', currentMs: 2100, targetMs: 1500, createdAt: 5 },
];

const wait = (ms = LATENCY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* corrupted or unavailable storage: fall back to seed data */
  }
  return SEED.map((task) => ({ ...task }));
}

function write(tasks) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    throw new Error('Could not save your changes on this device.');
  }
}

async function request(work) {
  await wait();
  if (!navigator.onLine) throw new Error('You are offline. Check your connection and try again.');
  return work();
}

export const fetchTasks = () => request(() => read());

export const createTask = (data) =>
  request(() => {
    const task = {
      ...data,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      status: 'Open',
      createdAt: Date.now(),
    };
    write([task, ...read()]);
    return task;
  });

export const updateTaskStatus = (id, status) =>
  request(() => {
    const next = read().map((task) => (task.id === id ? { ...task, status } : task));
    write(next);
    return next.find((task) => task.id === id);
  });

export const deleteTask = (id) =>
  request(() => {
    write(read().filter((task) => task.id !== id));
    return id;
  });
