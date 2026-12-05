import { memo, useCallback, useState } from 'react';
import { CATEGORIES, PRIORITIES, validateTask } from '../utils/validate.js';
import { sanitizeText } from '../utils/sanitize.js';

const EMPTY = { title: '', category: '', priority: 'Medium', currentMs: '', targetMs: '' };

function Field({ id, label, error, hint, children }) {
  return (
    <div className={`field${error ? ' field--invalid' : ''}`}>
      <label htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function TaskForm({ onCreate }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    setMessage('');
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const clean = { ...values, title: sanitizeText(values.title) };
      const found = validateTask(clean);

      if (Object.keys(found).length > 0) {
        setErrors(found);
        const firstField = Object.keys(found)[0];
        document.getElementById(`task-${firstField}`)?.focus();
        return;
      }

      setSubmitting(true);
      const ok = await onCreate({
        title: clean.title,
        category: clean.category,
        priority: clean.priority,
        currentMs: Number(clean.currentMs),
        targetMs: Number(clean.targetMs),
      });
      setSubmitting(false);

      if (ok) {
        setValues(EMPTY);
        setErrors({});
        setMessage('Task added.');
      }
    },
    [values, onCreate],
  );

  const props = (name, hint) => ({
    id: `task-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    disabled: submitting,
    'aria-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? `task-${name}-error` : hint ? `task-${name}-hint` : undefined,
  });

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate aria-labelledby="form-heading">
      <h2 id="form-heading">Add a task</h2>

      <Field id="task-title" label="Task title" error={errors.title} hint="For example: Compress sports gallery images">
        <input type="text" maxLength={120} autoComplete="off" {...props('title', true)} />
      </Field>

      <Field id="task-category" label="Category" error={errors.category}>
        <select {...props('category')}>
          <option value="">Select a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>

      <Field id="task-priority" label="Priority">
        <select {...props('priority')}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </Field>

      <div className="form__row">
        <Field id="task-currentMs" label="Current load time (ms)" error={errors.currentMs}>
          <input type="number" inputMode="numeric" min="1" {...props('currentMs')} />
        </Field>
        <Field id="task-targetMs" label="Target load time (ms)" error={errors.targetMs}>
          <input type="number" inputMode="numeric" min="1" {...props('targetMs')} />
        </Field>
      </div>

      <button type="submit" className="btn btn--primary" disabled={submitting} aria-busy={submitting}>
        {submitting ? 'Adding task…' : 'Add task'}
      </button>
      {message && <p className="form__success" role="status">{message}</p>}
    </form>
  );
}

export default memo(TaskForm);
