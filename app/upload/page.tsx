import { SiteHeader } from "@/components/site-header";
import { UploadDropzone } from "@/components/upload-dropzone";

export default function UploadPage() {
  return (
    <>
      <SiteHeader
        title="Upload Document"
        description="Upload a photo or scan of a handwritten document to extract its data"
      />
      <div className="flex flex-1 flex-col gap-6 p-6 max-w-2xl">
        <UploadDropzone />
      </div>
    </>
  );
}
