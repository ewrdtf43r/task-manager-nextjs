export const PRIORITIES = ["Низкий", "Средний", "Высокий"];
export const STATUSES = ["Новая", "В работе", "Выполнена"];

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function validateTask(input) {
  const errors = [];

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const dueDate = typeof input.due_date === "string" ? input.due_date.trim() : "";
  const priority = typeof input.priority === "string" ? input.priority : "";
  const status = typeof input.status === "string" ? input.status : "Новая";

  if (!title) {
    errors.push("Название обязательно");
  } else if (title.length > 100) {
    errors.push("Название не должно быть длиннее 100 символов");
  }

  if (description.length > 500) {
    errors.push("Описание не должно быть длиннее 500 символов");
  }

  if (!dueDate) {
    errors.push("Срок выполнения обязателен");
  } else if (!isRealDate(dueDate)) {
    errors.push("Срок должен быть реальной датой в формате ГГГГ-ММ-ДД");
  }

  if (!PRIORITIES.includes(priority)) {
    errors.push(`Приоритет должен быть одним из: ${PRIORITIES.join(", ")}`);
  }

  if (!STATUSES.includes(status)) {
    errors.push(`Статус должен быть одним из: ${STATUSES.join(", ")}`);
  }

  return {
    errors,
    task: {
      title,
      description,
      due_date: dueDate,
      priority,
      status,
    },
  };
}
