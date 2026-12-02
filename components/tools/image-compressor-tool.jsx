"use client";

import * as React from "react";
import {
  ImageDown,
  Upload,
  Download,
  RotateCcw,
  Lock,
  Unlock,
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
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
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
import { ToolHeader } from "@/components/tool-header";

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

export function ImageCompressorTool() {
  const [sourceFile, setSourceFile] = React.useState(null);
  const [sourceImg, setSourceImg] = React.useState(null);
  const [origDims, setOrigDims] = React.useState({ width: 0, height: 0 });
  const [targetWidth, setTargetWidth] = React.useState(0);
  const [targetHeight, setTargetHeight] = React.useState(0);
  const [lockRatio, setLockRatio] = React.useState(true);
  const [format, setFormat] = React.useState("image/webp");
  const [quality, setQuality] = React.useState(82);

  const [outputUrl, setOutputUrl] = React.useState("");
  const [outputSize, setOutputSize] = React.useState(0);
  const [processing, setProcessing] = React.useState(false);

  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WebP)");
      return;
    }
    setSourceFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setSourceImg(img);
        setOrigDims({ width: img.naturalWidth, height: img.naturalHeight });
        setTargetWidth(img.naturalWidth);
        setTargetHeight(img.naturalHeight);
        toast.success(`Loaded ${file.name}`);
      };
      img.src = String(e.target?.result || "");
    };
    reader.readAsDataURL(file);
  };

  const handleWidthChange = (nextW) => {
    const w = Math.max(1, Number(nextW) || 1);
    setTargetWidth(w);
    if (lockRatio && origDims.width > 0) {
      setTargetHeight(Math.max(1, Math.round((w / origDims.width) * origDims.height)));
    }
  };

  const handleHeightChange = (nextH) => {
    const h = Math.max(1, Number(nextH) || 1);
    setTargetHeight(h);
    if (lockRatio && origDims.height > 0) {
      setTargetWidth(Math.max(1, Math.round((h / origDims.height) * origDims.width)));
    }
  };

  const applyScale = (ratio) => {
    if (!origDims.width) return;
    setTargetWidth(Math.max(1, Math.round(origDims.width * ratio)));
    setTargetHeight(Math.max(1, Math.round(origDims.height * ratio)));
  };

  React.useEffect(() => {
    if (!sourceImg || !targetWidth || !targetHeight) return;
    let cancelled = false;
    setProcessing(true);

    const timer = setTimeout(() => {
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (format === "image/jpeg") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sourceImg, 0, 0, targetWidth, targetHeight);

      canvas.toBlob(
        (blob) => {
          if (cancelled) return;
          setProcessing(false);
          if (!blob) return;
          const nextUrl = URL.createObjectURL(blob);
          setOutputUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextUrl;
          });
          setOutputSize(blob.size);
        },
        format,
        format === "image/png" ? undefined : quality / 100
      );
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sourceImg, targetWidth, targetHeight, format, quality]);

  const handleDownload = () => {
    if (!outputUrl || !sourceFile) return;
    const ext =
      format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";
    const baseName = sourceFile.name.replace(/\.[^.]+$/, "");
    const link = document.createElement("a");
    link.href = outputUrl;
    link.download = `${baseName}-${targetWidth}x${targetHeight}.${ext}`;
    link.click();
    toast.success("Downloaded optimized image");
  };

  const handleReset = () => {
    if (!origDims.width) return;
    setTargetWidth(origDims.width);
    setTargetHeight(origDims.height);
    setQuality(82);
    setFormat("image/webp");
  };

  const savingsPct =
    sourceFile && outputSize > 0
      ? Math.round(((sourceFile.size - outputSize) / sourceFile.size) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={ImageDown}
        category="Images & Files"
        title="Image Compressor & Resizer"
        description="Resize dimensions, change format (WebP, JPEG, PNG), and dial in compression quality directly in your browser."
        actions={
          sourceFile && (
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw data-icon="inline-start" />
              Reset Dimensions
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Upload Image</CardTitle>
              <CardDescription>
                Zero uploads—all canvas processing stays on your device.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/60"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <Upload className="size-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-medium text-foreground">
                    {sourceFile ? sourceFile.name : "Drop an image or click to browse"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {sourceFile
                      ? `${origDims.width} × ${origDims.height}px · ${formatBytes(sourceFile.size)}`
                      : "PNG, JPEG, or WebP"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {sourceFile ? "Replace Image" : "Select Image"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resize &amp; Compression</CardTitle>
              <CardDescription>
                Adjust dimensions and output quality.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="flex flex-wrap items-center gap-2">
                  {[1, 0.75, 0.5, 0.25].map((scale) => (
                    <Button
                      key={scale}
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={!sourceImg}
                      onClick={() => applyScale(scale)}
                    >
                      {Math.round(scale * 100)}%
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant={lockRatio ? "secondary" : "outline"}
                    size="xs"
                    disabled={!sourceImg}
                    onClick={() => setLockRatio((v) => !v)}
                    className="ml-auto"
                  >
                    {lockRatio ? (
                      <Lock data-icon="inline-start" />
                    ) : (
                      <Unlock data-icon="inline-start" />
                    )}
                    {lockRatio ? "Ratio Locked" : "Free Ratio"}
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field>
                    <FieldLabel htmlFor="img-w">Width (px)</FieldLabel>
                    <Input
                      id="img-w"
                      type="number"
                      min={1}
                      max={8000}
                      disabled={!sourceImg}
                      value={targetWidth || ""}
                      onChange={(e) => handleWidthChange(e.target.value)}
                      className="font-mono"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="img-h">Height (px)</FieldLabel>
                    <Input
                      id="img-h"
                      type="number"
                      min={1}
                      max={8000}
                      disabled={!sourceImg}
                      value={targetHeight || ""}
                      onChange={(e) => handleHeightChange(e.target.value)}
                      className="font-mono"
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="img-format">Output Format</FieldLabel>
                  <Select value={format} onValueChange={setFormat}>
                    <SelectTrigger id="img-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="image/webp">WebP (Smallest &amp; modern)</SelectItem>
                        <SelectItem value="image/jpeg">JPEG (Best for photos)</SelectItem>
                        <SelectItem value="image/png">PNG (Lossless / transparency)</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {format !== "image/png" && (
                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Quality</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {quality}%
                      </Badge>
                    </div>
                    <Slider
                      min={10}
                      max={100}
                      step={1}
                      disabled={!sourceImg}
                      value={[quality]}
                      onValueChange={([v]) => setQuality(v)}
                    />
                  </Field>
                )}
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        {/* Right Output Preview */}
        <div className="lg:col-span-7">
          <Card className="flex h-full flex-col">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Optimized Output</CardTitle>
                  <CardDescription>
                    Live compressed preview and file size comparison.
                  </CardDescription>
                </div>
                {sourceFile && outputSize > 0 && (
                  <Badge variant={savingsPct > 0 ? "default" : "secondary"}>
                    {savingsPct >= 0
                      ? `${savingsPct}% smaller`
                      : `${Math.abs(savingsPct)}% larger`}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              {sourceFile && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Original</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold">
                      {formatBytes(sourceFile.size)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-primary/30 bg-primary/10 p-3">
                    <p className="text-xs text-muted-foreground">Compressed</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
                      {processing ? "..." : formatBytes(outputSize)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Dimensions</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold">
                      {targetWidth}×{targetHeight}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex min-h-72 flex-1 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40 p-4">
                {outputUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={outputUrl}
                    alt="Compressed output preview"
                    className="max-h-96 max-w-full rounded-lg object-contain shadow-sm"
                  />
                ) : (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ImageDown />
                      </EmptyMedia>
                      <EmptyTitle>No image loaded</EmptyTitle>
                      <EmptyDescription>
                        Upload a PNG, JPG, or WebP file on the left to preview compression savings.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                disabled={!outputUrl || processing}
                onClick={handleDownload}
              >
                <Download data-icon="inline-start" />
                Download Optimized Image
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
