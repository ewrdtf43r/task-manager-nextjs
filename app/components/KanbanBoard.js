"use client";

import { useState } from "react";
import { STATUSES } from "@/lib/tasks";
import { formatDate } from "@/lib/format";
import { PriorityBadge } from "./Badges";

export default function KanbanBoard({ tasks, onStatusChange }) {
  const [dragOver, setDragOver] = useState(null);
  const [draggedId, setDraggedId] = useState(null);

  function handleDrop(event, status) {
    event.preventDefault();
    setDragOver(null);
    setDraggedId(null);

    const id = Number(event.dataTransfer.getData("text/plain"));
    const task = tasks.find((item) => item.id === id);
    if (task && task.status !== status) {
      onStatusChange(task, status);
    }
  }

  return (
    <div className="board">
      {STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            className={`column ${dragOver === status ? "drag-over" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(status);
            }}
            onDragLeave={() => setDragOver((current) => (current === status ? null : current))}
            onDrop={(event) => handleDrop(event, status)}
          >
            <header className="column-head">
              <h3>{status}</h3>
              <span className="count">{columnTasks.length}</span>
            </header>

            {columnTasks.map((task) => (
              <article
                key={task.id}
                className={`kanban-card ${draggedId === task.id ? "dragging" : ""}`}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData("text/plain", String(task.id));
                  event.dataTransfer.effectAllowed = "move";
                  setDraggedId(task.id);
                }}
                onDragEnd={() => setDraggedId(null)}
              >
                <h4>{task.title}</h4>
                <div className="kanban-meta">
                  <PriorityBadge priority={task.priority} />
                  <span className="kanban-date">{formatDate(task.due_date)}</span>
                </div>
              </article>
            ))}

            {columnTasks.length === 0 && <p className="column-empty">Перетащите задачу сюда</p>}
          </section>
        );
      })}
    </div>
  );
}
