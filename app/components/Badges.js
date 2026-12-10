const STATUS_CLASS = {
  "Новая": "status-new",
  "В работе": "status-progress",
  "Выполнена": "status-done",
};

const PRIORITY_CLASS = {
  "Низкий": "priority-low",
  "Средний": "priority-medium",
  "Высокий": "priority-high",
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS[status]}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${PRIORITY_CLASS[priority]}`}>{priority}</span>;
}
