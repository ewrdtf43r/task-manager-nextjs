"use client";

import { useEffect, useState } from "react";
import { PRIORITIES, STATUSES } from "@/lib/tasks";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import KanbanBoard from "./components/KanbanBoard";

const EMPTY_FILTERS = { status: "", priority: "", q: "" };

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const messages = data.errors || (data.error ? [data.error] : ["Ошибка запроса"]);
    throw new Error(messages.join("; "));
  }
  return data;
}

function sortTasks(list) {
  return [...list].sort(
    (first, second) => first.due_date.localeCompare(second.due_date) || first.id - second.id
  );
}

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [view, setView] = useState("list");

  useEffect(() => {
    request("/api/tasks")
      .then((data) => setTasks(sortTasks(data)))
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  async function createTask(values) {
    const created = await request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setTasks((current) => sortTasks([...current, created]));
    setError("");
  }

  async function updateTask(values) {
    const updated = await request(`/api/tasks/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setTasks((current) =>
      sortTasks(current.map((task) => (task.id === updated.id ? updated : task)))
    );
    setEditing(null);
    setError("");
  }

  async function deleteTask(task) {
    if (!confirm(`Удалить задачу «${task.title}»?`)) return;
    try {
      await request(`/api/tasks/${task.id}`, { method: "DELETE" });
      setTasks((current) => current.filter((item) => item.id !== task.id));
      if (editing && editing.id === task.id) setEditing(null);
      setError("");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function changeStatus(task, status) {
    try {
      const updated = await request(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          due_date: task.due_date,
          priority: task.priority,
          status,
        }),
      });
      setTasks((current) =>
        sortTasks(current.map((item) => (item.id === updated.id ? updated : item)))
      );
      setError("");
    } catch (moveError) {
      setError(moveError.message);
    }
  }

  const query = filters.q.trim().toLowerCase();
  const visibleTasks = tasks.filter(
    (task) =>
      (!filters.status || task.status === filters.status) &&
      (!filters.priority || task.priority === filters.priority) &&
      task.title.toLowerCase().includes(query)
  );

  return (
    <main className="page">
      <header className="page-header">
        <h1>Менеджер задач</h1>
        <p className="muted">Личные задачи: сроки, приоритеты, статусы и канбан-доска.</p>
      </header>

      <section className="card">
        <h2>{editing ? "Редактирование задачи" : "Новая задача"}</h2>
        <TaskForm
          initial={editing}
          onSubmit={editing ? updateTask : createTask}
          onCancel={editing ? () => setEditing(null) : null}
        />
      </section>

      {error && <p className="alert">{error}</p>}

      <section className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Поиск по названию"
          value={filters.q}
          onChange={(event) => setFilters({ ...filters, q: event.target.value })}
        />

        <select
          aria-label="Фильтр по статусу"
          value={filters.status}
          onChange={(event) => setFilters({ ...filters, status: event.target.value })}
        >
          <option value="">Все статусы</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          aria-label="Фильтр по приоритету"
          value={filters.priority}
          onChange={(event) => setFilters({ ...filters, priority: event.target.value })}
        >
          <option value="">Все приоритеты</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <span className="counter">
          {visibleTasks.length} из {tasks.length}
        </span>

        <div className="view-toggle">
          <button
            type="button"
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            Список
          </button>
          <button
            type="button"
            className={view === "board" ? "active" : ""}
            onClick={() => setView("board")}
          >
            Канбан
          </button>
        </div>
      </section>

      {loading ? (
        <p className="muted">Загрузка…</p>
      ) : view === "list" ? (
        <TaskList
          tasks={visibleTasks}
          onEdit={(task) => setEditing(task)}
          onDelete={deleteTask}
        />
      ) : (
        <KanbanBoard tasks={visibleTasks} onStatusChange={changeStatus} />
      )}
    </main>
  );
}
