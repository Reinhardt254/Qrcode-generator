"use client";

import * as React from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  FileType2,
  Upload,
  Download,
  FileText,
  ArrowRight,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToolHeader } from "@/components/tool-header";

const PAGE_SIZES = {
  a4: { label: "A4 Portrait (595 × 842 pt)", width: 595.28, height: 841.89 },
  letter: { label: "US Letter (612 × 792 pt)", width: 612, height: 792 },
};

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Sanitize Unicode characters so pdf-lib's WinAnsi StandardFonts never throw
function sanitizeWinAnsi(input) {
  return String(input || "")
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "*")
    .replace(/\u00A0/g, " ")
    .replace(/\t/g, "    ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapTextToWidth(text, font, fontSize, maxWidth) {
  const cleaned = sanitizeWinAnsi(text).replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Handle overly long single words
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Parse Mammoth HTML into structured blocks for vector-text PDF generation
function extractDocBlocksFromHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const blocks = [];

  const walk = (node) => {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag)) {
      const text = node.textContent?.trim();
      if (text) blocks.push({ type: "heading", level: Number(tag[1]), text });
      return;
    }

    if (tag === "p") {
      // Check for embedded images inside paragraph
      const imgs = node.querySelectorAll("img");
      imgs.forEach((img) => {
        const src = img.getAttribute("src");
        if (src && src.startsWith("data:image/")) {
          blocks.push({ type: "image", src });
        }
      });
      const text = node.textContent?.trim();
      if (text) {
        const isBoldOnly =
          node.children.length === 1 &&
          ["strong", "b"].includes(node.children[0].tagName.toLowerCase()) &&
          node.children[0].textContent?.trim() === text;
        blocks.push({ type: "paragraph", text, bold: isBoldOnly });
      }
      return;
    }

    if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.children).filter(
        (c) => c.tagName.toLowerCase() === "li"
      );
      items.forEach((li, index) => {
        const text = li.textContent?.trim();
        if (text) {
          const prefix = tag === "ol" ? `${index + 1}. ` : "• ";
          blocks.push({ type: "listItem", text: `${prefix}${text}` });
        }
      });
      return;
    }

    if (tag === "table") {
      const rows = Array.from(node.querySelectorAll("tr"));
      rows.forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll("th, td"))
          .map((cell) => cell.textContent?.trim() || "")
          .filter(Boolean);
        if (cells.length > 0) {
          blocks.push({
            type: "tableRow",
            text: cells.join("  |  "),
            isHeader: tr.querySelector("th") !== null,
          });
        }
      });
      return;
    }

    if (tag === "img") {
      const src = node.getAttribute("src");
      if (src && src.startsWith("data:image/")) {
        blocks.push({ type: "image", src });
      }
      return;
    }

    Array.from(node.children).forEach(walk);
  };

  Array.from(doc.body.children).forEach(walk);
  return blocks;
}

async function dataUrlToPngBytes(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(async (blob) => {
        if (!blob) return reject(new Error("Image decode failed"));
        resolve(new Uint8Array(await blob.arrayBuffer()));
      }, "image/png");
    };
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = dataUrl;
  });
}

export function PdfWordTool() {
  // PDF -> Word state
  const [pdfFile, setPdfFile] = React.useState(null);
  const [pdfPages, setPdfPages] = React.useState([]);
  const [pdfLoading, setPdfLoading] = React.useState(false);
  const [pdfError, setPdfError] = React.useState("");
  const [includePageBreaks, setIncludePageBreaks] = React.useState(true);
  const [detectHeadings, setDetectHeadings] = React.useState(true);
  const [exportingDocx, setExportingDocx] = React.useState(false);
  const [copiedExtracted, setCopiedExtracted] = React.useState(false);

  // Word -> PDF state
  const [wordFile, setWordFile] = React.useState(null);
  const [wordBlocks, setWordBlocks] = React.useState([]);
  const [wordRawText, setWordRawText] = React.useState("");
  const [wordLoading, setWordLoading] = React.useState(false);
  const [wordError, setWordError] = React.useState("");
  const [pdfPagePreset, setPdfPagePreset] = React.useState("a4");
  const [pdfFontSize, setPdfFontSize] = React.useState(11);
  const [pdfMargin, setPdfMargin] = React.useState(50);
  const [includePageNumbers, setIncludePageNumbers] = React.useState(true);
  const [exportingPdf, setExportingPdf] = React.useState(false);

  const pdfInputRef = React.useRef(null);
  const wordInputRef = React.useRef(null);

  // --- PDF -> Word Extraction ---
  const handlePdfUpload = async (file) => {
    if (!file || (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf")) {
      toast.error("Please select a valid .pdf file");
      return;
    }

    setPdfFile(file);
    setPdfError("");
    setPdfPages([]);
    setPdfLoading(true);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      const pdfDoc = await loadingTask.promise;

      const extractedPages = [];
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const textContent = await page.getTextContent();

        // Group text items into visual lines by Y position
        const lineMap = [];
        for (const item of textContent.items) {
          if (!("str" in item) || !item.str.trim()) continue;
          const y = item.transform?.[5] ?? 0;
          const x = item.transform?.[4] ?? 0;
          const fontSize = Math.abs(item.transform?.[0] || item.height || 11);

          let targetLine = lineMap.find((l) => Math.abs(l.y - y) < Math.max(3, fontSize * 0.45));
          if (!targetLine) {
            targetLine = { y, items: [], maxFontSize: fontSize };
            lineMap.push(targetLine);
          }
          targetLine.items.push({ x, str: item.str, fontSize });
          targetLine.maxFontSize = Math.max(targetLine.maxFontSize, fontSize);
        }

        // Sort lines top-to-bottom (higher Y first in PDF coordinate space)
        lineMap.sort((a, b) => b.y - a.y);

        const sizes = lineMap.map((l) => l.maxFontSize);
        const medianSize = sizes.length
          ? [...sizes].sort((a, b) => a - b)[Math.floor(sizes.length / 2)]
          : 11;

        const paragraphs = [];
        let buffer = "";
        let lastY = null;

        for (const line of lineMap) {
          line.items.sort((a, b) => a.x - b.x);
          const lineText = line.items
            .map((i) => i.str)
            .join(" ")
            .replace(/\s{2,}/g, " ")
            .trim();
          if (!lineText) continue;

          const isHeading = line.maxFontSize >= medianSize * 1.28 && lineText.length < 140;
          const verticalGap = lastY !== null ? Math.abs(lastY - line.y) : 0;
          const isNewParagraph = verticalGap > line.maxFontSize * 1.65;

          if (isHeading) {
            if (buffer) {
              paragraphs.push({ text: buffer.trim(), isHeading: false });
              buffer = "";
            }
            paragraphs.push({ text: lineText, isHeading: true });
          } else if (isNewParagraph && buffer) {
            paragraphs.push({ text: buffer.trim(), isHeading: false });
            buffer = lineText;
          } else {
            buffer = buffer ? `${buffer} ${lineText}` : lineText;
          }
          lastY = line.y;
        }
        if (buffer) {
          paragraphs.push({ text: buffer.trim(), isHeading: false });
        }

        extractedPages.push({ pageNumber: pageNum, paragraphs });
      }

      const totalParagraphs = extractedPages.reduce((s, p) => s + p.paragraphs.length, 0);
      if (totalParagraphs === 0) {
        setPdfError(
          "No selectable text was found in this PDF. It may be a scanned image-only PDF without an embedded text layer."
        );
      } else {
        toast.success(`Extracted text from ${pdfDoc.numPages} page${pdfDoc.numPages > 1 ? "s" : ""}`);
      }
      setPdfPages(extractedPages);
    } catch (err) {
      console.error(err);
      setPdfError("Could not read this PDF file. Make sure it is a valid, unlocked PDF.");
      toast.error("Failed to parse PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  const exportToDocx = async () => {
    if (pdfPages.length === 0) return;
    setExportingDocx(true);
    try {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } =
        await import("docx");

      const children = [];
      pdfPages.forEach((page, pageIdx) => {
        if (pageIdx > 0 && includePageBreaks) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }

        page.paragraphs.forEach((para) => {
          if (para.isHeading && detectHeadings) {
            children.push(
              new Paragraph({
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 240, after: 120 },
                children: [new TextRun({ text: para.text, bold: true })],
              })
            );
          } else {
            children.push(
              new Paragraph({
                spacing: { after: 140 },
                children: [new TextRun({ text: para.text })],
              })
            );
          }
        });
      });

      const doc = new Document({
        sections: [{ children }],
      });

      const blob = await Packer.toBlob(doc);
      const baseName = (pdfFile?.name || "document").replace(/\.pdf$/i, "");
      triggerDownload(blob, `${baseName}.docx`);
      toast.success(`Downloaded ${baseName}.docx`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate Word (.docx) file");
    } finally {
      setExportingDocx(false);
    }
  };

  const fullExtractedText = React.useMemo(() => {
    return pdfPages
      .map((p) => p.paragraphs.map((para) => para.text).join("\n\n"))
      .filter(Boolean)
      .join("\n\n---\n\n");
  }, [pdfPages]);

  const copyExtractedText = async () => {
    if (!fullExtractedText) return;
    try {
      await navigator.clipboard.writeText(fullExtractedText);
      setCopiedExtracted(true);
      toast.success("Copied extracted text");
      setTimeout(() => setCopiedExtracted(false), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  // --- Word (.docx) -> PDF Conversion ---
  const handleWordUpload = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith(".docx")) {
      toast.error("Please upload a .docx Word document");
      return;
    }

    setWordFile(file);
    setWordError("");
    setWordBlocks([]);
    setWordRawText("");
    setWordLoading(true);

    try {
      const mammoth = await import("mammoth");
      const arrayBuffer = await file.arrayBuffer();
      const [htmlRes, rawRes] = await Promise.all([
        mammoth.convertToHtml({ arrayBuffer }),
        mammoth.extractRawText({ arrayBuffer }),
      ]);

      const parsedBlocks = htmlRes.value
        ? extractDocBlocksFromHtml(htmlRes.value)
        : (rawRes.value || "")
            .split(/\n+/)
            .filter((l) => l.trim())
            .map((text) => ({ type: "paragraph", text }));

      setWordBlocks(parsedBlocks);
      setWordRawText(rawRes.value || "");
      if (parsedBlocks.length === 0) {
        setWordError("This Word document appears to be empty.");
      } else {
        toast.success(`Loaded ${file.name}`);
      }
    } catch (err) {
      console.error(err);
      setWordError(
        "Could not parse this .docx file. Make sure it is a standard Word (.docx) document (not legacy .doc)."
      );
      toast.error("Failed to parse Word document");
    } finally {
      setWordLoading(false);
    }
  };

  const exportWordToPdf = async () => {
    if (wordBlocks.length === 0) return;
    setExportingPdf(true);

    try {
      const blocks = wordBlocks;

      const pdfDoc = await PDFDocument.create();
      const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const { width: pageW, height: pageH } = PAGE_SIZES[pdfPagePreset];
      const maxWidth = pageW - pdfMargin * 2;
      const bottomLimit = pdfMargin + (includePageNumbers ? 20 : 0);

      let page = pdfDoc.addPage([pageW, pageH]);
      let cursorY = pageH - pdfMargin;

      const ensureSpace = (needed) => {
        if (cursorY - needed < bottomLimit) {
          page = pdfDoc.addPage([pageW, pageH]);
          cursorY = pageH - pdfMargin;
        }
      };

      for (const block of blocks) {
        if (block.type === "image") {
          try {
            const pngBytes = await dataUrlToPngBytes(block.src);
            const img = await pdfDoc.embedPng(pngBytes);
            const scale = Math.min(1, maxWidth / img.width, (pageH * 0.45) / img.height);
            const drawW = img.width * scale;
            const drawH = img.height * scale;
            ensureSpace(drawH + 14);
            cursorY -= drawH;
            page.drawImage(img, { x: pdfMargin, y: cursorY, width: drawW, height: drawH });
            cursorY -= 14;
          } catch {
            // Skip unreadable embedded image cleanly
          }
          continue;
        }

        const isHeading = block.type === "heading";
        const isBold = isHeading || block.bold || block.isHeader;
        const font = isBold ? boldFont : regularFont;
        const size = isHeading
          ? Math.max(pdfFontSize + 2, pdfFontSize + (7 - Math.min(6, block.level)) * 1.6)
          : block.type === "tableRow"
          ? Math.max(9, pdfFontSize - 1)
          : pdfFontSize;
        const lineHeight = size * 1.42;
        const indent = block.type === "listItem" ? 14 : 0;

        if (isHeading) {
          cursorY -= 6;
        }

        const lines = wrapTextToWidth(block.text, font, size, maxWidth - indent);
        for (const line of lines) {
          ensureSpace(lineHeight);
          cursorY -= lineHeight;
          page.drawText(line, {
            x: pdfMargin + indent,
            y: cursorY,
            size,
            font,
            color: rgb(0.08, 0.08, 0.08),
          });
        }

        cursorY -= isHeading ? 8 : block.type === "listItem" ? 4 : 9;
      }

      if (includePageNumbers) {
        const allPages = pdfDoc.getPages();
        const total = allPages.length;
        allPages.forEach((p, idx) => {
          const label = `Page ${idx + 1} of ${total}`;
          const labelWidth = regularFont.widthOfTextAtSize(label, 9);
          p.drawText(label, {
            x: (pageW - labelWidth) / 2,
            y: Math.max(18, pdfMargin * 0.45),
            size: 9,
            font: regularFont,
            color: rgb(0.45, 0.45, 0.45),
          });
        });
      }

      const outBytes = await pdfDoc.save();
      const baseName = (wordFile?.name || "document").replace(/\.docx$/i, "");
      triggerDownload(new Blob([outBytes], { type: "application/pdf" }), `${baseName}.pdf`);
      toast.success(`Downloaded ${baseName}.pdf`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to convert Word document to PDF");
    } finally {
      setExportingPdf(false);
    }
  };

  const pdfWordCount = fullExtractedText
    ? fullExtractedText.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const docxWordCount = wordRawText
    ? wordRawText.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={FileType2}
        category="Images & Files"
        title="PDF & Word Converter"
        description="Convert PDF files into editable Word (.docx) documents or export Word (.docx) documents to clean, selectable-text PDFs—100% locally in your browser."
      />

      <Tabs defaultValue="pdf-to-word">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="pdf-to-word">
            <span>PDF</span>
            <ArrowRight aria-hidden="true" className="mx-1.5 size-3.5" />
            <span>Word (.docx)</span>
          </TabsTrigger>
          <TabsTrigger value="word-to-pdf">
            <span>Word (.docx)</span>
            <ArrowRight aria-hidden="true" className="mx-1.5 size-3.5" />
            <span>PDF</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: PDF to Word */}
        <TabsContent value="pdf-to-word" className="pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Upload PDF</CardTitle>
                <CardDescription>
                  Extracts headings, paragraphs, and page structure into an editable Word (.docx) file.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePdfUpload(e.dataTransfer.files?.[0]);
                  }}
                  className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/60"
                >
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      handlePdfUpload(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    {pdfLoading ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      <Upload className="size-5" />
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {pdfFile ? pdfFile.name : "Drop a PDF file or browse"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {pdfFile
                        ? `${formatBytes(pdfFile.size)} · ${pdfPages.length} pages`
                        : "Processed privately in your browser"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pdfLoading}
                    onClick={() => pdfInputRef.current?.click()}
                  >
                    {pdfFile ? "Replace PDF" : "Select PDF"}
                  </Button>
                </div>

                {pdfError && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertTitle>Extraction note</AlertTitle>
                    <AlertDescription>{pdfError}</AlertDescription>
                  </Alert>
                )}

                <FieldGroup>
                  <Field
                    orientation="horizontal"
                    className="justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    <FieldLabel htmlFor="p2w-breaks">
                      Preserve page breaks between PDF pages
                    </FieldLabel>
                    <Switch
                      id="p2w-breaks"
                      checked={includePageBreaks}
                      onCheckedChange={setIncludePageBreaks}
                    />
                  </Field>

                  <Field
                    orientation="horizontal"
                    className="justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    <FieldLabel htmlFor="p2w-headings">
                      Auto-detect headings by font size
                    </FieldLabel>
                    <Switch
                      id="p2w-headings"
                      checked={detectHeadings}
                      onCheckedChange={setDetectHeadings}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={!fullExtractedText || exportingDocx || pdfLoading}
                  onClick={exportToDocx}
                >
                  {exportingDocx ? (
                    <Loader2 data-icon="inline-start" className="animate-spin" />
                  ) : (
                    <Download data-icon="inline-start" />
                  )}
                  {exportingDocx ? "Building .docx..." : "Download Word (.docx)"}
                </Button>
                {pdfFile && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Clear PDF"
                    onClick={() => {
                      setPdfFile(null);
                      setPdfPages([]);
                      setPdfError("");
                    }}
                  >
                    <Trash2 />
                  </Button>
                )}
              </CardFooter>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Extracted Content Preview</CardTitle>
                  <CardDescription>
                    Inspect extracted paragraphs before downloading your Word file.
                  </CardDescription>
                </div>
                {fullExtractedText && (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="font-mono">
                      {pdfWordCount.toLocaleString()} words
                    </Badge>
                    <Button variant="outline" size="xs" onClick={copyExtractedText}>
                      {copiedExtracted ? (
                        <Check data-icon="inline-start" />
                      ) : (
                        <Copy data-icon="inline-start" />
                      )}
                      {copiedExtracted ? "Copied" : "Copy Text"}
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {pdfPages.length === 0 || !fullExtractedText ? (
                  <Empty className="border border-border">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <FileText />
                      </EmptyMedia>
                      <EmptyTitle>No PDF loaded</EmptyTitle>
                      <EmptyDescription>
                        Upload a text-based PDF on the left to preview and convert it to .docx.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <ScrollArea className="h-96 rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex flex-col gap-5 pr-3">
                      {pdfPages.map((page) => (
                        <div key={page.pageNumber} className="flex flex-col gap-2">
                          <Badge variant="outline" className="w-fit font-mono text-[10px]">
                            Page {page.pageNumber}
                          </Badge>
                          {page.paragraphs.length === 0 ? (
                            <p className="text-xs text-muted-foreground italic">
                              (No text on this page)
                            </p>
                          ) : (
                            page.paragraphs.map((para, i) => (
                              <p
                                key={i}
                                className={
                                  para.isHeading && detectHeadings
                                    ? "text-sm font-semibold text-foreground"
                                    : "text-xs leading-relaxed text-muted-foreground"
                                }
                              >
                                {para.text}
                              </p>
                            ))
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Word to PDF */}
        <TabsContent value="word-to-pdf" className="pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Upload Word Document</CardTitle>
                <CardDescription>
                  Convert .docx files with headings, lists, tables, and embedded images into a clean PDF.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleWordUpload(e.dataTransfer.files?.[0]);
                  }}
                  className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/60"
                >
                  <input
                    ref={wordInputRef}
                    type="file"
                    accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={(e) => {
                      handleWordUpload(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    {wordLoading ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      <Upload className="size-5" />
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {wordFile ? wordFile.name : "Drop a .docx file or browse"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {wordFile
                        ? `${formatBytes(wordFile.size)} · ${docxWordCount.toLocaleString()} words`
                        : "Microsoft Word (.docx) format"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={wordLoading}
                    onClick={() => wordInputRef.current?.click()}
                  >
                    {wordFile ? "Replace .docx" : "Select .docx"}
                  </Button>
                </div>

                {wordError && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertTitle>Read error</AlertTitle>
                    <AlertDescription>{wordError}</AlertDescription>
                  </Alert>
                )}

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="w2p-page">Page Size</FieldLabel>
                    <Select value={pdfPagePreset} onValueChange={setPdfPagePreset}>
                      <SelectTrigger id="w2p-page">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {Object.entries(PAGE_SIZES).map(([key, cfg]) => (
                            <SelectItem key={key} value={key}>
                              {cfg.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Body Font Size</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {pdfFontSize} pt
                      </Badge>
                    </div>
                    <Slider
                      min={9}
                      max={14}
                      step={0.5}
                      value={[pdfFontSize]}
                      onValueChange={([v]) => setPdfFontSize(v)}
                    />
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Page Margins</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {pdfMargin} pt
                      </Badge>
                    </div>
                    <Slider
                      min={32}
                      max={72}
                      step={4}
                      value={[pdfMargin]}
                      onValueChange={([v]) => setPdfMargin(v)}
                    />
                  </Field>

                  <Field
                    orientation="horizontal"
                    className="justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    <FieldLabel htmlFor="w2p-nums">
                      Add page numbers in footer
                    </FieldLabel>
                    <Switch
                      id="w2p-nums"
                      checked={includePageNumbers}
                      onCheckedChange={setIncludePageNumbers}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={wordBlocks.length === 0 || exportingPdf || wordLoading}
                  onClick={exportWordToPdf}
                >
                  {exportingPdf ? (
                    <Loader2 data-icon="inline-start" className="animate-spin" />
                  ) : (
                    <Download data-icon="inline-start" />
                  )}
                  {exportingPdf ? "Generating PDF..." : "Export & Download PDF"}
                </Button>
                {wordFile && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Clear Word file"
                    onClick={() => {
                      setWordFile(null);
                      setWordBlocks([]);
                      setWordRawText("");
                      setWordError("");
                    }}
                  >
                    <Trash2 />
                  </Button>
                )}
              </CardFooter>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Document Preview</CardTitle>
                  <CardDescription>
                    Structured preview of your uploaded .docx document.
                  </CardDescription>
                </div>
                {docxWordCount > 0 && (
                  <Badge variant="secondary" className="font-mono">
                    {docxWordCount.toLocaleString()} words
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                {wordBlocks.length === 0 ? (
                  <Empty className="border border-border">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <FileType2 />
                      </EmptyMedia>
                      <EmptyTitle>No Word document loaded</EmptyTitle>
                      <EmptyDescription>
                        Upload a .docx file on the left to inspect its contents and export to PDF.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <ScrollArea className="h-96 rounded-xl border border-border bg-background p-6">
                    <div className="flex flex-col gap-3 pr-3">
                      {wordBlocks.map((block, idx) => {
                        if (block.type === "image") {
                          return (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              key={idx}
                              src={block.src}
                              alt={`Document image ${idx + 1}`}
                              className="max-h-64 w-auto rounded-md border border-border object-contain"
                            />
                          );
                        }
                        if (block.type === "heading") {
                          return (
                            <p
                              key={idx}
                              className={
                                block.level === 1
                                  ? "text-lg font-bold text-foreground"
                                  : "text-base font-semibold text-foreground"
                              }
                            >
                              {block.text}
                            </p>
                          );
                        }
                        if (block.type === "listItem") {
                          return (
                            <p
                              key={idx}
                              className="pl-4 text-sm leading-relaxed text-muted-foreground"
                            >
                              {block.text}
                            </p>
                          );
                        }
                        if (block.type === "tableRow") {
                          return (
                            <p
                              key={idx}
                              className={
                                block.isHeader
                                  ? "rounded-md bg-muted px-2.5 py-1.5 font-mono text-xs font-semibold text-foreground"
                                  : "border-b border-border px-2.5 py-1 font-mono text-xs text-muted-foreground"
                              }
                            >
                              {block.text}
                            </p>
                          );
                        }
                        return (
                          <p
                            key={idx}
                            className={
                              block.bold
                                ? "text-sm font-semibold leading-relaxed text-foreground"
                                : "text-sm leading-relaxed text-muted-foreground"
                            }
                          >
                            {block.text}
                          </p>
                        );
                      })}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
