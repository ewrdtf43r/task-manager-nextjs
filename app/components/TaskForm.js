"use client";

import { useEffect, useState } from "react";
import { PRIORITIES, STATUSES } from "@/lib/tasks";

const EMPTY = {
  title: "",
  description: "",
  due_date: "",
  priority: "Средний",
  status: "Новая",
};

export default function TaskForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setValues({
        title: initial.title,
        description: initial.description,
        due_date: initial.due_date,
        priority: initial.priority,
        status: initial.status,
      });
    } else {
      setValues(EMPTY);
    }
    setError("");
  }, [initial]);

  function update(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!values.title.trim()) {
      setError("Введите название задачи");
      return;
    }
    if (!values.due_date) {
      setError("Укажите срок выполнения");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSubmit(values);
      if (!initial) setValues(EMPTY);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field">
          <span>Название *</span>
          <input
            type="text"
            value={values.title}
            onChange={update("title")}
            maxLength={100}
            placeholder="Например, подготовить отчёт"
            required
          />
        </label>

        <label className="field">
          <span>Срок выполнения *</span>
          <input type="date" value={values.due_date} onChange={update("due_date")} required />
        </label>

        <label className="field">
          <span>Приоритет</span>
          <select value={values.priority} onChange={update("priority")}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Статус</span>
          <select value={values.status} onChange={update("status")}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="field span-2">
          <span>Описание</span>
          <textarea
            value={values.description}
            onChange={update("description")}
            maxLength={500}
            rows={2}
            placeholder="Детали задачи, необязательно"
          />
        </label>
      </div>

      {error && <p className="alert form-alert">{error}</p>}

      <div className="form-actions">
        <button className="btn primary" type="submit" disabled={saving}>
          {saving ? "Сохранение…" : initial ? "Сохранить" : "Добавить задачу"}
        </button>
        {onCancel && (
          <button className="btn ghost" type="button" onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
