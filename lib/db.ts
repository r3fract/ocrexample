import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "ocr.db");

declare global {
  var __ocrDb: Database.Database | undefined;
}

export const db = global.__ocrDb ?? new Database(dbPath);
if (process.env.NODE_ENV !== "production") {
  global.__ocrDb = db;
}

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    document_type TEXT,
    title TEXT,
    summary TEXT,
    raw_text TEXT,
    fields_json TEXT,
    confidence REAL,
    error TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export type DocumentStatus = "pending" | "processing" | "completed" | "failed";

export interface DocumentRow {
  id: number;
  file_name: string;
  file_path: string;
  mime_type: string;
  status: DocumentStatus;
  document_type: string | null;
  title: string | null;
  summary: string | null;
  raw_text: string | null;
  fields_json: string | null;
  confidence: number | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExtractedField {
  label: string;
  value: string;
}

export function createDocument(input: {
  fileName: string;
  filePath: string;
  mimeType: string;
}): DocumentRow {
  const stmt = db.prepare(
    `INSERT INTO documents (file_name, file_path, mime_type, status)
     VALUES (@fileName, @filePath, @mimeType, 'pending')`
  );
  const result = stmt.run(input);
  return getDocument(Number(result.lastInsertRowid))!;
}

export function getDocument(id: number): DocumentRow | undefined {
  return db.prepare(`SELECT * FROM documents WHERE id = ?`).get(id) as
    | DocumentRow
    | undefined;
}

export function listDocuments(): DocumentRow[] {
  return db
    .prepare(`SELECT * FROM documents ORDER BY created_at DESC`)
    .all() as DocumentRow[];
}

export function updateDocumentStatus(id: number, status: DocumentStatus) {
  db.prepare(
    `UPDATE documents SET status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status, id);
}

export function saveExtractionResult(
  id: number,
  data: {
    documentType: string;
    title: string;
    summary: string;
    rawText: string;
    fields: ExtractedField[];
    confidence: number;
  }
) {
  db.prepare(
    `UPDATE documents
     SET status = 'completed',
         document_type = @documentType,
         title = @title,
         summary = @summary,
         raw_text = @rawText,
         fields_json = @fieldsJson,
         confidence = @confidence,
         updated_at = datetime('now')
     WHERE id = @id`
  ).run({
    id,
    documentType: data.documentType,
    title: data.title,
    summary: data.summary,
    rawText: data.rawText,
    fieldsJson: JSON.stringify(data.fields),
    confidence: data.confidence,
  });
}

export function saveExtractionError(id: number, error: string) {
  db.prepare(
    `UPDATE documents SET status = 'failed', error = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(error, id);
}

export function deleteDocument(id: number) {
  db.prepare(`DELETE FROM documents WHERE id = ?`).run(id);
}
