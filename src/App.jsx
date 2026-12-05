import { useCallback, useEffect, useMemo, useState } from 'react';
import { createTask, deleteTask, fetchTasks, updateTaskStatus } from './api/mockApi.js';
import Summary from './components/Summary.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import useOnlineStatus from './hooks/useOnlineStatus.js';
import { track } from './utils/analytics.js';
import { sanitizeText } from './utils/sanitize.js';
import { improvementPct } from './utils/validate.js';

const FILTERS = ['All', 'Open', 'In progress', 'Done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loadState, setLoadState] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('impact');
  const online = useOnlineStatus();

  const load = useCallback(async () => {
    setLoadState('loading');
    setLoadError('');
    try {
      setTasks(await fetchTasks());
      setLoadState('ready');
    } catch (err) {
      setLoadError(err.message || 'Something went wrong while loading.');
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const done = tasks.filter((t) => t.status === 'Done').length;
    const inProgress = tasks.filter((t) => t.status === 'In progress').length;
    const total = tasks.reduce((sum, t) => sum + improvementPct(t.currentMs, t.targetMs), 0);
    return {
      done,
      inProgress,
      open: tasks.length - done - inProgress,
      avgImprovement: tasks.length ? Math.round(total / tasks.length) : 0,
    };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter(
      (t) =>
        (filter === 'All' || t.status === filter) &&
        (!q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
    );
    const sorters = {
      impact: (a, b) => improvementPct(b.currentMs, b.targetMs) - improvementPct(a.currentMs, a.targetMs),
      slowest: (a, b) => b.currentMs - a.currentMs,
      newest: (a, b) => b.createdAt - a.createdAt,
    };
    return [...list].sort(sorters[sort]);
  }, [tasks, query, filter, sort]);

  const runAction = useCallback(async (id, work) => {
    setActionError('');
    setBusyId(id);
    try {
      return await work();
    } catch (err) {
      setActionError(err.message || 'That did not work. Try again.');
      return null;
    } finally {
      setBusyId(null);
    }
  }, []);

  const handleCreate = useCallback(async (data) => {
    setActionError('');
    try {
      const task = await createTask(data);
      setTasks((prev) => [task, ...prev]);
      track('task_added');
      return true;
    } catch (err) {
      setActionError(err.message || 'Could not add the task. Try again.');
      return false;
    }
  }, []);

  const handleStatusChange = useCallback(
    async (id, status) => {
      const updated = await runAction(id, () => updateTaskStatus(id, status));
      if (updated) {
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
        track(`status_changed_to_${status.toLowerCase().replace(/\s+/g, '_')}`);
      }
    },
    [runAction],
  );

  const handleDelete = useCallback(
    async (id, title) => {
      if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
      const removed = await runAction(id, () => deleteTask(id));
      if (removed) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        track('task_deleted');
      }
    },
    [runAction],
  );

  const handleSearch = useCallback((e) => setQuery(sanitizeText(e.target.value, { keepEdges: true }).slice(0, 80)), []);
  const handleFilter = useCallback((e) => setFilter(e.target.value), []);
  const handleSort = useCallback((e) => setSort(e.target.value), []);
  const clearFilters = useCallback(() => {
    setQuery('');
    setFilter('All');
  }, []);

  const hasFilters = query !== '' || filter !== 'All';

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>

      <header className="masthead">
        <div className="container">
          <p className="masthead__org">News Blog newsroom</p>
          <h1>Performance Optimization</h1>
          <p className="masthead__lede">
            Log slow pages, set a target load time, and track every fix until it ships.
          </p>
        </div>
      </header>

      {!online && (
        <div className="banner" role="status">
          You are offline. Saved data stays on this device. Changes will not sync until you reconnect.
        </div>
      )}

      <main id="main" className="container layout">
        <TaskForm onCreate={handleCreate} />

        <section className="board" aria-labelledby="board-heading">
          <h2 id="board-heading">Optimization tasks</h2>

          {loadState === 'ready' && <Summary stats={stats} />}

          {actionError && (
            <div className="alert" role="alert">
              <p>{actionError}</p>
              <button type="button" className="btn btn--ghost" onClick={() => setActionError('')}>
                Dismiss
              </button>
            </div>
          )}

          <div className="toolbar">
            <div className="field">
              <label htmlFor="search">Search tasks</label>
              <input id="search" type="search" value={query} onChange={handleSearch} placeholder="Title or category" />
            </div>
            <div className="field">
              <label htmlFor="filter">Show</label>
              <select id="filter" value={filter} onChange={handleFilter}>
                {FILTERS.map((f) => (
                  <option key={f} value={f}>{f === 'All' ? 'All statuses' : f}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sort">Sort by</label>
              <select id="sort" value={sort} onChange={handleSort}>
                <option value="impact">Biggest improvement</option>
                <option value="slowest">Slowest page</option>
                <option value="newest">Newest first</option>
              </select>
            </div>
          </div>

          <div aria-live="polite" aria-busy={loadState === 'loading'}>
            {loadState === 'loading' && (
              <div className="loading">
                <p className="loading__text">Loading performance data…</p>
                <div className="skeleton" aria-hidden="true" />
                <div className="skeleton" aria-hidden="true" />
                <div className="skeleton" aria-hidden="true" />
              </div>
            )}

            {loadState === 'error' && (
              <div className="state" role="alert">
                <h3>Could not load tasks</h3>
                <p>{loadError}</p>
                <button type="button" className="btn btn--primary" onClick={load}>Try again</button>
              </div>
            )}

            {loadState === 'ready' && visibleTasks.length === 0 && (
              <div className="state">
                <h3>No data found</h3>
                {hasFilters ? (
                  <>
                    <p>No tasks match your search or filter.</p>
                    <button type="button" className="btn btn--ghost" onClick={clearFilters}>Clear search and filter</button>
                  </>
                ) : (
                  <p>Add your first task using the form to start tracking.</p>
                )}
              </div>
            )}

            {loadState === 'ready' && visibleTasks.length > 0 && (
              <TaskList
                tasks={visibleTasks}
                busyId={busyId}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            )}
          </div>
        </section>
      </main>
    </>
  );
}
