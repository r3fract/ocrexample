import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { deleteDocument, getDocument } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = getDocument(Number(id));
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }
  return NextResponse.json({ document: doc });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = getDocument(Number(id));
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }
  deleteDocument(Number(id));
  const absolutePath = path.join(process.cwd(), "data", doc.file_path);
  await fs.rm(absolutePath, { force: true });
  return NextResponse.json({ success: true });
}
