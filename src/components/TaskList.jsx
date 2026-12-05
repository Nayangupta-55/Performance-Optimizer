import { memo } from 'react';
import { STATUSES, improvementPct } from '../utils/validate.js';

const fmt = (n) => n.toLocaleString('en-US');

function TaskItem({ task, onStatusChange, onDelete, busy }) {
  const pct = improvementPct(task.currentMs, task.targetMs);
  return (
    <li className={`task${task.status === 'Done' ? ' task--done' : ''}`}>
      <div className="task__body">
        <h3 className="task__title">{task.title}</h3>
        <p className="task__meta">
          <span>{task.category}</span>
          <span>{task.priority} priority</span>
        </p>
        <p className="task__metric">
          {fmt(task.currentMs)} ms to {fmt(task.targetMs)} ms, a {pct}% faster load
        </p>
        <div className="bar" role="img" aria-label={`${pct}% planned improvement`}>
          <span className="bar__fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="task__actions">
        <label className="sr-only" htmlFor={`status-${task.id}`}>Status for {task.title}</label>
        <select
          id={`status-${task.id}`}
          value={task.status}
          disabled={busy}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={busy}
          aria-label={`Delete ${task.title}`}
          onClick={() => onDelete(task.id, task.title)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

const MemoItem = memo(TaskItem);

function TaskList({ tasks, busyId, onStatusChange, onDelete }) {
  return (
    <ul className="tasks">
      {tasks.map((task) => (
        <MemoItem
          key={task.id}
          task={task}
          busy={busyId === task.id}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default memo(TaskList);
