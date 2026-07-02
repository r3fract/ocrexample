import { notFound } from "next/navigation";

import { getDocument, type ExtractedField } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { DeleteDocumentButton } from "@/components/delete-document-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = getDocument(Number(id));

  if (!doc) {
    notFound();
  }

  const fields: ExtractedField[] = doc.fields_json ? JSON.parse(doc.fields_json) : [];

  return (
    <>
      <SiteHeader title={doc.title ?? doc.file_name} description={doc.document_type ?? undefined} />
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusBadge status={doc.status} />
            {doc.confidence != null ? (
              <span className="text-xs text-muted-foreground">
                Confidence: {(doc.confidence * 100).toFixed(0)}%
              </span>
            ) : null}
          </div>
          <DeleteDocumentButton id={doc.id} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Original Document</CardTitle>
            </CardHeader>
            <CardContent>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/files/${doc.file_path}`}
                alt={doc.file_name}
                className="w-full rounded-md border object-contain max-h-[600px]"
              />
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6">
            {doc.status === "failed" ? (
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-destructive">Extraction Failed</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{doc.error}</p>
                </CardContent>
              </Card>
            ) : null}

            {doc.summary ? (
              <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{doc.summary}</p>
                </CardContent>
              </Card>
            ) : null}

            {fields.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Extracted Fields</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableBody>
                      {fields.map((field, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium text-muted-foreground w-1/3">
                            {field.label}
                          </TableCell>
                          <TableCell>{field.value}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : null}

            {doc.raw_text ? (
              <Card>
                <CardHeader>
                  <CardTitle>Full Transcription</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                    {doc.raw_text}
                  </p>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
