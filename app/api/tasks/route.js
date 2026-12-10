import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { validateTask } from "@/lib/tasks";

export async function GET() {
  const db = getDb();
  const tasks = db.prepare("SELECT * FROM tasks ORDER BY due_date, id").all();
  return NextResponse.json(tasks);
}

export async function POST(request) {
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

  const db = getDb();
  const { lastInsertRowid } = db
    .prepare(
      "INSERT INTO tasks (title, description, due_date, priority, status) VALUES (?, ?, ?, ?, ?)"
    )
    .run(task.title, task.description, task.due_date, task.priority, task.status);

  const created = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(lastInsertRowid);

  return NextResponse.json(created, { status: 201 });
}
