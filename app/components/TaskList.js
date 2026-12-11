"use client";

import { formatDate, isOverdue } from "@/lib/format";
import { PriorityBadge, StatusBadge } from "./Badges";

export default function TaskList({ tasks, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty">Задач нет. Добавьте первую задачу или измените фильтры.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className="task">
          <div className="task-main">
            <div className="task-head">
              <h3>{task.title}</h3>
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            {task.description && <p className="task-desc">{task.description}</p>}
            <p className={`task-date ${isOverdue(task) ? "overdue" : ""}`}>
              Срок: {formatDate(task.due_date)}
              {isOverdue(task) && " · просрочено"}
            </p>
          </div>
          <div className="task-actions">
            <button className="btn ghost" type="button" onClick={() => onEdit(task)}>
              Изменить
            </button>
            <button className="btn danger" type="button" onClick={() => onDelete(task)}>
              Удалить
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
