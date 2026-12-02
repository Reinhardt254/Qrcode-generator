"use client";

import * as React from "react";
import { PDFDocument } from "pdf-lib";
import {
  FileStack,
  Upload,
  Download,
  ArrowUp,
  ArrowDown,
  Trash2,
  Image as ImageIcon,
  FileText,
  Loader2,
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToolHeader } from "@/components/tool-header";

const PAGE_PRESETS = {
  fit: { label: "Fit to Image (Auto)", width: null, height: null },
  a4: { label: "A4 Portrait (595 × 842 pt)", width: 595.28, height: 841.89 },
  letter: { label: "US Letter (612 × 792 pt)", width: 612, height: 792 },
};

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

async function fileToPngBytes(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob(async (blob) => {
        if (!blob) return reject(new Error("Canvas conversion failed"));
        const buf = await blob.arrayBuffer();
        resolve(new Uint8Array(buf));
      }, "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode ${file.name}`));
    };
    img.src = url;
  });
}

function downloadPdfBytes(bytes, filename) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PdfToolsTool() {
  // Images to PDF state
  const [imageItems, setImageItems] = React.useState([]);
  const [pagePreset, setPagePreset] = React.useState("a4");
  const [margin, setMargin] = React.useState(24);
  const [buildingImagesPdf, setBuildingImagesPdf] = React.useState(false);

  // Merge PDFs state
  const [pdfItems, setPdfItems] = React.useState([]);
  const [mergingPdfs, setMergingPdfs] = React.useState(false);

  const imgInputRef = React.useRef(null);
  const pdfInputRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      imageItems.forEach((item) => URL.revokeObjectURL(item.preview));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addImages = (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) {
      toast.error("Select PNG, JPEG, or WebP images");
      return;
    }
    const next = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    setImageItems((prev) => [...prev, ...next]);
    toast.success(`Added ${files.length} image${files.length > 1 ? "s" : ""}`);
  };

  const moveItem = (setter, idx, delta) => {
    setter((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const removeImageItem = (id) => {
    setImageItems((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.preview);
      return prev.filter((i) => i.id !== id);
    });
  };

  const createPdfFromImages = async () => {
    if (imageItems.length === 0) return;
    setBuildingImagesPdf(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const preset = PAGE_PRESETS[pagePreset];

      for (const item of imageItems) {
        let embedded;
        const type = item.file.type.toLowerCase();
        if (type === "image/jpeg" || type === "image/jpg") {
          const bytes = new Uint8Array(await item.file.arrayBuffer());
          embedded = await pdfDoc.embedJpg(bytes);
        } else if (type === "image/png") {
          const bytes = new Uint8Array(await item.file.arrayBuffer());
          embedded = await pdfDoc.embedPng(bytes);
        } else {
          const pngBytes = await fileToPngBytes(item.file);
          embedded = await pdfDoc.embedPng(pngBytes);
        }

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (!preset.width || !preset.height) {
          const page = pdfDoc.addPage([imgW + margin * 2, imgH + margin * 2]);
          page.drawImage(embedded, {
            x: margin,
            y: margin,
            width: imgW,
            height: imgH,
          });
        } else {
          const page = pdfDoc.addPage([preset.width, preset.height]);
          const maxW = Math.max(10, preset.width - margin * 2);
          const maxH = Math.max(10, preset.height - margin * 2);
          const scale = Math.min(maxW / imgW, maxH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          page.drawImage(embedded, {
            x: (preset.width - drawW) / 2,
            y: (preset.height - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      downloadPdfBytes(pdfBytes, `images-combined-${Date.now()}.pdf`);
      toast.success(`Created ${imageItems.length}-page PDF`);
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "Failed to generate PDF");
    } finally {
      setBuildingImagesPdf(false);
    }
  };

  const addPdfFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (files.length === 0) {
      toast.error("Please select PDF files");
      return;
    }

    const loaded = [];
    for (const file of files) {
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          pageCount: doc.getPageCount(),
        });
      } catch {
        toast.error(`Could not read ${file.name}`);
      }
    }
    if (loaded.length > 0) {
      setPdfItems((prev) => [...prev, ...loaded]);
      toast.success(`Added ${loaded.length} PDF${loaded.length > 1 ? "s" : ""}`);
    }
  };

  const mergePdfs = async () => {
    if (pdfItems.length < 2) {
      toast.info("Add at least 2 PDF files to merge");
      return;
    }
    setMergingPdfs(true);
    try {
      const merged = await PDFDocument.create();
      for (const item of pdfItems) {
        const bytes = await item.file.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const copiedPages = await merged.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      downloadPdfBytes(outBytes, `merged-${Date.now()}.pdf`);
      toast.success("Merged PDF downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Failed to merge PDFs. Make sure files are not password-locked.");
    } finally {
      setMergingPdfs(false);
    }
  };

  const totalPdfPages = pdfItems.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={FileStack}
        category="Images & Files"
        title="Image to PDF & Merge PDFs"
        description="Combine receipts, ID scans, or photos into a clean PDF—or merge multiple PDFs together—100% locally with zero uploads."
      />

      <Tabs defaultValue="images-to-pdf">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="images-to-pdf">
            <ImageIcon className="mr-1.5 size-3.5" />
            Images to PDF
          </TabsTrigger>
          <TabsTrigger value="merge-pdfs">
            <FileText className="mr-1.5 size-3.5" />
            Merge PDFs
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Images to PDF */}
        <TabsContent value="images-to-pdf" className="pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Upload &amp; Page Setup</CardTitle>
                <CardDescription>
                  Add PNG, JPEG, or WebP images. Each image becomes one PDF page.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addImages(e.dataTransfer.files);
                  }}
                  className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/60"
                >
                  <input
                    ref={imgInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addImages(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <Upload aria-hidden="true" className="size-6 text-primary" />
                  <p className="text-sm font-medium text-foreground">
                    Drop images here or browse multiple files
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => imgInputRef.current?.click()}
                  >
                    Add Images
                  </Button>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="pdf-page-size">Page Size</FieldLabel>
                    <Select value={pagePreset} onValueChange={setPagePreset}>
                      <SelectTrigger id="pdf-page-size">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {Object.entries(PAGE_PRESETS).map(([key, cfg]) => (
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
                      <FieldLabel>Page Margin</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {margin} pt
                      </Badge>
                    </div>
                    <Slider
                      min={0}
                      max={72}
                      step={4}
                      value={[margin]}
                      onValueChange={([v]) => setMargin(v)}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  disabled={imageItems.length === 0 || buildingImagesPdf}
                  onClick={createPdfFromImages}
                >
                  {buildingImagesPdf ? (
                    <Loader2 data-icon="inline-start" className="animate-spin" />
                  ) : (
                    <Download data-icon="inline-start" />
                  )}
                  {buildingImagesPdf
                    ? "Building PDF..."
                    : `Export ${imageItems.length || ""} Page PDF`}
                </Button>
              </CardFooter>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Page Order</CardTitle>
                  <CardDescription>
                    Reorder pages with the up/down buttons before exporting.
                  </CardDescription>
                </div>
                {imageItems.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      imageItems.forEach((i) => URL.revokeObjectURL(i.preview));
                      setImageItems([]);
                    }}
                  >
                    Clear All
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {imageItems.length === 0 ? (
                  <Empty className="border border-border">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ImageIcon />
                      </EmptyMedia>
                      <EmptyTitle>No images added yet</EmptyTitle>
                      <EmptyDescription>
                        Upload photos, receipts, or scans to combine them into a single PDF.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {imageItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-2.5"
                      >
                        <Badge variant="secondary" className="font-mono">
                          {idx + 1}
                        </Badge>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.preview}
                          alt={item.file.name}
                          className="size-12 shrink-0 rounded-md border border-border object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {item.file.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatBytes(item.file.size)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon-xs"
                            disabled={idx === 0}
                            aria-label="Move page up"
                            onClick={() => moveItem(setImageItems, idx, -1)}
                          >
                            <ArrowUp />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon-xs"
                            disabled={idx === imageItems.length - 1}
                            aria-label="Move page down"
                            onClick={() => moveItem(setImageItems, idx, 1)}
                          >
                            <ArrowDown />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Remove image"
                            onClick={() => removeImageItem(item.id)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Merge PDFs */}
        <TabsContent value="merge-pdfs" className="pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Add PDF Files</CardTitle>
                <CardDescription>
                  Select two or more PDFs to merge in order.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addPdfFiles(e.dataTransfer.files);
                  }}
                  className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/60"
                >
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addPdfFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <Upload aria-hidden="true" className="size-6 text-primary" />
                  <p className="text-sm font-medium text-foreground">
                    Drop PDF files here or browse
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => pdfInputRef.current?.click()}
                  >
                    Add PDFs
                  </Button>
                </div>

                {pdfItems.length > 0 && (
                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs">
                    <span className="text-muted-foreground">Total Combined</span>
                    <span className="font-mono font-semibold text-foreground">
                      {pdfItems.length} files · {totalPdfPages} pages
                    </span>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  disabled={pdfItems.length < 2 || mergingPdfs}
                  onClick={mergePdfs}
                >
                  {mergingPdfs ? (
                    <Loader2 data-icon="inline-start" className="animate-spin" />
                  ) : (
                    <Download data-icon="inline-start" />
                  )}
                  {mergingPdfs ? "Merging PDFs..." : "Merge & Download PDF"}
                </Button>
              </CardFooter>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Merge Queue</CardTitle>
                  <CardDescription>
                    Files are merged from top to bottom.
                  </CardDescription>
                </div>
                {pdfItems.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPdfItems([])}
                  >
                    Clear All
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {pdfItems.length === 0 ? (
                  <Empty className="border border-border">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <FileStack />
                      </EmptyMedia>
                      <EmptyTitle>No PDFs queued</EmptyTitle>
                      <EmptyDescription>
                        Add at least two PDF documents to combine them into a single file.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {pdfItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3"
                      >
                        <Badge variant="secondary" className="font-mono">
                          {idx + 1}
                        </Badge>
                        <span
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                        >
                          <FileText className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {item.file.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.pageCount}{" "}
                            {item.pageCount === 1 ? "page" : "pages"} ·{" "}
                            {formatBytes(item.file.size)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon-xs"
                            disabled={idx === 0}
                            aria-label="Move PDF up"
                            onClick={() => moveItem(setPdfItems, idx, -1)}
                          >
                            <ArrowUp />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon-xs"
                            disabled={idx === pdfItems.length - 1}
                            aria-label="Move PDF down"
                            onClick={() => moveItem(setPdfItems, idx, 1)}
                          >
                            <ArrowDown />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Remove PDF"
                            onClick={() =>
                              setPdfItems((prev) =>
                                prev.filter((p) => p.id !== item.id)
                              )
                            }
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
