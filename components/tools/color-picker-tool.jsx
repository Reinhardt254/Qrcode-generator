"use client";

import * as React from "react";
import { Palette, Copy, Check, Upload, ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function hexToRgb(hex) {
  const cleaned = hex.replace("#", "").trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }) {
  const toHex = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance({ r, g, b }) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(hexA, hexB) {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return 1;
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractPaletteFromImage(img, count = 8) {
  const canvas = document.createElement("canvas");
  const maxSide = 96;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const buckets = new Map();

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const qr = Math.round(data[i] / 24) * 24;
    const qg = Math.round(data[i + 1] / 24) * 24;
    const qb = Math.round(data[i + 2] / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const entry = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    entry.r += data[i];
    entry.g += data[i + 1];
    entry.b += data[i + 2];
    entry.n += 1;
    buckets.set(key, entry);
  }

  const sorted = Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .map((b) => ({
      r: Math.round(b.r / b.n),
      g: Math.round(b.g / b.n),
      b: Math.round(b.b / b.n),
    }));

  const distinct = [];
  for (const c of sorted) {
    const tooClose = distinct.some(
      (d) => Math.hypot(c.r - d.r, c.g - d.g, c.b - d.b) < 44
    );
    if (!tooClose) distinct.push(c);
    if (distinct.length >= count) break;
  }

  return distinct.map(rgbToHex);
}

const QUICK_SWATCHES = [
  "#EA580C",
  "#F97316",
  "#0A0A0A",
  "#FFFFFF",
  "#18181B",
  "#F59E0B",
  "#2563EB",
  "#10B981",
];

export function ColorPickerTool() {
  const [hex, setHex] = React.useState("#EA580C");
  const [hexInput, setHexInput] = React.useState("#EA580C");
  const [contrastBg, setContrastBg] = React.useState("#FFFFFF");
  const [palette, setPalette] = React.useState([]);
  const [palettePreview, setPalettePreview] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState("");

  const fileInputRef = React.useRef(null);

  const rgb = hexToRgb(hex) || { r: 234, g: 88, b: 12 };
  const hsl = rgbToHsl(rgb);
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const ratio = contrastRatio(hex, contrastBg);

  const syncColor = (nextHex) => {
    const upper = nextHex.toUpperCase();
    setHexInput(upper);
    if (hexToRgb(upper)) {
      setHex(upper);
    }
  };

  const copyValue = async (val, key) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      toast.success(`Copied ${val}`);
      setTimeout(() => setCopiedKey(""), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  const handleImageUpload = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = String(e.target?.result || "");
      setPalettePreview(src);
      const img = new Image();
      img.onload = () => {
        const extracted = extractPaletteFromImage(img, 8);
        setPalette(extracted);
        if (extracted[0]) syncColor(extracted[0]);
        toast.success(`Extracted ${extracted.length} dominant colors`);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={Palette}
        category="Images & Files"
        title="Color Picker & Palette Extractor"
        description="Convert HEX, RGB, and HSL values, verify WCAG AA/AAA contrast ratios, and extract dominant palettes from any image."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Color Inspector */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Color Inspector</CardTitle>
            <CardDescription>
              Pick or type a HEX code to get instant CSS formats.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div
                className="size-20 shrink-0 rounded-xl border border-border shadow-sm"
                style={{ backgroundColor: hex }}
              />
              <FieldGroup className="flex-1 gap-3">
                <Field>
                  <FieldLabel htmlFor="color-native">Pick Color</FieldLabel>
                  <div className="flex items-center gap-2">
                    <input
                      id="color-native"
                      type="color"
                      value={hex}
                      onChange={(e) => syncColor(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded-md border border-input bg-background p-1"
                    />
                    <Input
                      value={hexInput}
                      onChange={(e) => syncColor(e.target.value)}
                      className="font-mono uppercase"
                      aria-label="HEX color code"
                    />
                  </div>
                </Field>
              </FieldGroup>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => syncColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  className="size-7 rounded-md border border-border shadow-xs transition-transform hover:scale-110"
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>

            <div className="flex flex-col gap-2">
              {[
                { label: "HEX", value: hex },
                { label: "RGB", value: rgbStr },
                { label: "HSL", value: hslStr },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="w-12 justify-center font-mono text-[10px]">
                      {item.label}
                    </Badge>
                    <span className="font-mono text-sm text-foreground">
                      {item.value}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Copy ${item.label}`}
                    onClick={() => copyValue(item.value, item.label)}
                  >
                    {copiedKey === item.label ? <Check /> : <Copy />}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* WCAG Contrast Checker */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>WCAG Contrast Checker</CardTitle>
                <CardDescription>
                  Test legibility between foreground and background colors.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const prevFg = hex;
                  syncColor(contrastBg);
                  setContrastBg(prevFg);
                }}
              >
                <ArrowLeftRight data-icon="inline-start" />
                Swap
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="contrast-fg">Text Color</FieldLabel>
                <div className="flex items-center gap-2">
                  <input
                    id="contrast-fg"
                    type="color"
                    value={hex}
                    onChange={(e) => syncColor(e.target.value)}
                    className="h-9 w-10 cursor-pointer rounded-md border border-input bg-background p-1"
                  />
                  <Input
                    value={hex}
                    onChange={(e) => syncColor(e.target.value)}
                    className="font-mono text-xs uppercase"
                  />
                </div>
              </Field>
              <Field>
                <FieldLabel htmlFor="contrast-bg">Background Color</FieldLabel>
                <div className="flex items-center gap-2">
                  <input
                    id="contrast-bg"
                    type="color"
                    value={contrastBg}
                    onChange={(e) => setContrastBg(e.target.value.toUpperCase())}
                    className="h-9 w-10 cursor-pointer rounded-md border border-input bg-background p-1"
                  />
                  <Input
                    value={contrastBg}
                    onChange={(e) => {
                      const v = e.target.value.toUpperCase();
                      if (hexToRgb(v)) setContrastBg(v);
                    }}
                    className="font-mono text-xs uppercase"
                  />
                </div>
              </Field>
            </div>

            <div
              className="flex flex-col gap-1.5 rounded-xl border border-border p-5"
              style={{ backgroundColor: contrastBg, color: hex }}
            >
              <p className="text-lg font-bold">
                Large Heading Sample (18pt+)
              </p>
              <p className="text-sm leading-relaxed">
                The quick brown fox jumps over the lazy dog. Verify normal body
                text passes at least 4.5:1 for WCAG AA readability.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3">
              <div>
                <p className="text-xs text-muted-foreground">Contrast Ratio</p>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {ratio.toFixed(2)} : 1
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant={ratio >= 4.5 ? "default" : "destructive"}>
                  AA Normal {ratio >= 4.5 ? "Pass" : "Fail"}
                </Badge>
                <Badge variant={ratio >= 3 ? "default" : "destructive"}>
                  AA Large {ratio >= 3 ? "Pass" : "Fail"}
                </Badge>
                <Badge variant={ratio >= 7 ? "default" : "secondary"}>
                  AAA Normal {ratio >= 7 ? "Pass" : "Fail"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dominant Palette Extractor */}
      <Card>
        <CardHeader>
          <CardTitle>Image Palette Extractor</CardTitle>
          <CardDescription>
            Upload any photo, logo, or screenshot to extract its dominant HEX palette locally.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleImageUpload(e.dataTransfer.files?.[0]);
            }}
            className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/60"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageUpload(e.target.files?.[0])}
            />
            <Upload aria-hidden="true" className="size-6 text-primary" />
            <p className="text-sm font-medium text-foreground">
              Drop an image here or browse to extract dominant colors
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose Image
            </Button>
          </div>

          {palette.length > 0 && (
            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
              {palettePreview && (
                <div className="flex justify-center rounded-xl border border-border bg-muted/30 p-3 md:col-span-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={palettePreview}
                    alt="Palette source preview"
                    className="max-h-48 rounded-lg object-contain"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:col-span-8">
                {palette.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      syncColor(color);
                      copyValue(color, color);
                    }}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-all hover:border-primary"
                  >
                    <span
                      className="h-16 w-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="flex items-center justify-between px-2.5 py-2 font-mono text-xs font-medium text-foreground">
                      <span>{color}</span>
                      <Copy className="size-3 text-muted-foreground group-hover:text-primary" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
