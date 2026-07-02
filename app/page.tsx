import Link from "next/link";
import { FileText, CheckCircle2, Clock, XCircle } from "lucide-react";

import { listDocuments } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";

export default function Home() {
  const documents = listDocuments();

  const total = documents.length;
  const completed = documents.filter((d) => d.status === "completed").length;
  const pending = documents.filter(
    (d) => d.status === "pending" || d.status === "processing"
  ).length;
  const failed = documents.filter((d) => d.status === "failed").length;

  const stats = [
    { label: "Total Documents", value: total, icon: FileText },
    { label: "Completed", value: completed, icon: CheckCircle2 },
    { label: "Processing", value: pending, icon: Clock },
    { label: "Failed", value: failed, icon: XCircle },
  ];

  const recent = documents.slice(0, 5);

  return (
    <>
      <SiteHeader
        title="Dashboard"
        description="Overview of extracted handwritten documents"
      />
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Documents</CardTitle>
            <Button render={<Link href="/documents" />} variant="outline" size="sm">
              View all
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <FileText className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No documents yet. Upload a handwritten document to get started.
                </p>
                <Button render={<Link href="/upload" />}>Upload Document</Button>
              </div>
            ) : (
              <div className="flex flex-col divide-y">
                {recent.map((doc) => (
                  <Link
                    key={doc.id}
                    href={`/documents/${doc.id}`}
                    className="flex items-center justify-between gap-4 py-3 hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-medium truncate">
                        {doc.title ?? doc.file_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(doc.created_at).toLocaleString()}
                      </span>
                    </div>
                    <StatusBadge status={doc.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
