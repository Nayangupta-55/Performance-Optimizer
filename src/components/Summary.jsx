import { memo } from 'react';

function Summary({ stats }) {
  const items = [
    { label: 'Open tasks', value: stats.open },
    { label: 'In progress', value: stats.inProgress },
    { label: 'Completed', value: stats.done },
    { label: 'Average planned speed-up', value: `${stats.avgImprovement}%` },
  ];
  return (
    <dl className="summary" aria-label="Summary">
      {items.map((item) => (
        <div className="summary__item" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default memo(Summary);
