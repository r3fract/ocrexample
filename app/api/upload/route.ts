import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { createDocument, saveExtractionResult, saveExtractionError } from "@/lib/db";
import { extractDocument } from "@/lib/ocr";

const uploadsDir = path.join(process.cwd(), "data", "uploads");
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: `Unsupported file type: ${file.type}. Please upload a PNG, JPEG, WEBP, or GIF image.` },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File is too large (max 10MB)." }, { status: 400 });
  }

  await fs.mkdir(uploadsDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(uploadsDir, safeName);
  await fs.writeFile(filePath, buffer);

  const doc = createDocument({
    fileName: file.name,
    filePath: `uploads/${safeName}`,
    mimeType: file.type,
  });

  try {
    const result = await extractDocument(buffer.toString("base64"), file.type);
    saveExtractionResult(doc.id, result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown extraction error.";
    saveExtractionError(doc.id, message);
    return NextResponse.json(
      { document: { ...doc, status: "failed", error: message } },
      { status: 200 }
    );
  }

  return NextResponse.json({ id: doc.id }, { status: 201 });
}
