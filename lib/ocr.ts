import Anthropic from "@anthropic-ai/sdk";

const EXTRACTION_TOOL = {
  name: "record_extraction",
  description:
    "Record the structured data extracted from a handwritten or printed document image.",
  input_schema: {
    type: "object" as const,
    properties: {
      documentType: {
        type: "string",
        description:
          "Best guess at the kind of document, e.g. 'Invoice', 'Receipt', 'Note', 'Form', 'Letter', 'Order'.",
      },
      title: {
        type: "string",
        description: "A short human-readable title summarizing the document.",
      },
      summary: {
        type: "string",
        description: "A 1-3 sentence plain-English summary of the document's content.",
      },
      rawText: {
        type: "string",
        description: "The full transcribed text of the document, as accurately as possible.",
      },
      fields: {
        type: "array",
        description:
          "Key structured fields extracted from the document (e.g. Name, Date, Total, Vendor, Item, Amount).",
        items: {
          type: "object",
          properties: {
            label: { type: "string" },
            value: { type: "string" },
          },
          required: ["label", "value"],
        },
      },
      confidence: {
        type: "number",
        description:
          "Your confidence in the overall accuracy of this extraction, from 0 to 1.",
      },
    },
    required: ["documentType", "title", "summary", "rawText", "fields", "confidence"],
  },
};

export interface ExtractionResult {
  documentType: string;
  title: string;
  summary: string;
  rawText: string;
  fields: { label: string; value: string }[];
  confidence: number;
}

export async function extractDocument(
  base64Data: string,
  mimeType: string
): Promise<ExtractionResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env.local file to enable OCR extraction."
    );
  }

  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 4096,
    tools: [EXTRACTION_TOOL],
    tool_choice: { type: "tool", name: "record_extraction" },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mimeType as
                | "image/jpeg"
                | "image/png"
                | "image/gif"
                | "image/webp",
              data: base64Data,
            },
          },
          {
            type: "text",
            text: "This is a scanned or photographed handwritten (or printed) business document. Carefully read all handwriting and transcribe it as accurately as possible, then extract the structured fields via the record_extraction tool. If handwriting is ambiguous, make your best reading rather than leaving fields blank.",
          },
        ],
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("Model did not return a structured extraction result.");
  }

  return toolUse.input as ExtractionResult;
}
