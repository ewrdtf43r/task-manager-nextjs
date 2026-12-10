import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { validateTask } from "@/lib/tasks";

async function readId(params) {
  const { id } = await params;
  const numericId = Number(id);
  return Number.isInteger(numericId) && numericId > 0 ? numericId : null;
}

export async function PUT(request, { params }) {
  const id = await readId(params);
  if (id === null) {
    return NextResponse.json({ errors: ["id должен быть положительным целым числом"] }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM tasks WHERE id = ?").get(id);
  if (!existing) {
    return NextResponse.json({ errors: ["Задача не найдена"] }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { errors: ["Тело запроса должно быть JSON-объектом"] },
      { status: 400 }
    );
  }

  const { errors, task } = validateTask(body);
  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  db.prepare(
    "UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ?, status = ? WHERE id = ?"
  ).run(task.title, task.description, task.due_date, task.priority, task.status, id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  return NextResponse.json(updated);
}

export async function DELETE(request, { params }) {
  const id = await readId(params);
  if (id === null) {
    return NextResponse.json({ errors: ["id должен быть положительным целым числом"] }, { status: 400 });
  }

  const db = getDb();
  const { changes } = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  if (changes === 0) {
    return NextResponse.json({ errors: ["Задача не найдена"] }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
