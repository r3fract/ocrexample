# Scribe — Handwritten Document OCR Dashboard

An example admin dashboard that ingests photos or scans of handwritten (or printed) business
documents, extracts structured data from them using Claude's vision capabilities, and displays
the results in a searchable, browsable dashboard.

> This is a demo/example project. Data is stored in a local SQLite file and uploaded images are
> saved to disk — it is not set up for production use as-is (no auth, no multi-tenancy, no
> cloud storage).

## Features

- **Upload** — drag-and-drop or file-picker upload of a document image (PNG, JPEG, WEBP, GIF)
- **Extraction** — the image is sent to Claude, which transcribes the handwriting and returns
  structured output: document type, title, summary, full transcription, key/value fields, and a
  confidence score
- **Dashboard** — stat tiles (total / completed / processing / failed) and a recent-documents feed
- **Documents list** — table of every processed document with status and type
- **Document detail** — the original image side-by-side with the extracted summary, structured
  fields, and full transcribed text; supports deleting a document

## Tech stack

| Layer      | Choice                                              |
| ---------- | ---------------------------------------------------- |
| Framework  | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| UI         | [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com) + Tailwind CSS v4 |
| Database   | SQLite via [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) |
| OCR/AI     | [Claude](https://www.anthropic.com/claude) via `@anthropic-ai/sdk` (vision + structured tool output) |
| Language   | TypeScript |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your API key

Copy the example env file and add your Anthropic API key:

```bash
cp .env.local.example .env.local
```

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get a key from the [Anthropic Console](https://console.anthropic.com/). Without this variable
set, uploads will be stored but extraction will fail.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite database and uploaded files are
created automatically on first run under `data/` (gitignored).

## How it works

1. `POST /api/upload` receives the image, saves it to `data/uploads/`, and creates a `pending`
   row in the `documents` table.
2. The image is base64-encoded and sent to Claude with a forced tool call
   (`record_extraction`) whose JSON schema defines the fields to extract — see
   [`lib/ocr.ts`](lib/ocr.ts).
3. The model's structured response (document type, title, summary, transcribed text, field list,
   confidence) is written back to the row, and its status flips to `completed` (or `failed` with
   the error message attached).
4. `app/documents/[id]/page.tsx` reads the row directly from SQLite (server component) and
   renders the original image alongside the extracted data.

Uploaded images are served back to the browser through `/api/files/[...path]`, since they live
outside `public/`.

## Project structure

```
app/
  page.tsx                 Dashboard home (stats + recent documents)
  upload/page.tsx          Upload page
  documents/page.tsx       Documents list
  documents/[id]/page.tsx  Document detail view
  api/upload/route.ts      Handles file upload + triggers extraction
  api/documents/           List / get / delete document API routes
  api/files/[...path]/     Serves uploaded images from disk
components/
  app-sidebar.tsx          Dashboard navigation sidebar
  upload-dropzone.tsx      Drag-and-drop upload UI
  status-badge.tsx         Status pill (pending/processing/completed/failed)
  ui/                      shadcn/ui components
lib/
  db.ts                    SQLite schema + query helpers
  ocr.ts                   Claude vision extraction call
```

## Scripts

| Command         | Description              |
| --------------- | ------------------------- |
| `npm run dev`   | Start the dev server      |
| `npm run build` | Production build          |
| `npm run start` | Run the production build  |
| `npm run lint`  | Run ESLint                |

## Notes & limitations

- Accepts image files only (PNG/JPEG/WEBP/GIF), up to 10MB — PDFs are not currently supported.
- No authentication — anyone with access to the running app can upload, view, and delete documents.
- SQLite + local disk storage is intended for local/demo use; swap in a hosted database and
  object storage for anything resembling production.
