import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "tasks.db");
const schemaPath = path.join(process.cwd(), "db", "schema.sql");

function open() {
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(fs.readFileSync(schemaPath, "utf8"));
  return db;
}

// globalThis переживает перезагрузку модулей в dev-режиме, поэтому соединение не плодится
export function getDb() {
  if (!globalThis.__tasksDb) {
    globalThis.__tasksDb = open();
  }
  return globalThis.__tasksDb;
}
