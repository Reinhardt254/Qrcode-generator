"use client";

import * as React from "react";
import { Link2, Copy, Check, ExternalLink, Sparkles, Eraser } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

const TRACKING_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id",
  "utm_name", "utm_reader", "utm_viz_id", "utm_pubreferrer", "utm_swu",
  "fbclid", "gclid", "gbraid", "wbraid", "dclid", "msclkid", "twclid", "ttclid",
  "yclid", "igshid", "mc_cid", "mc_eid", "mkt_tok", "ref", "ref_src", "ref_url",
  "si", "s", "feature", "spm", "vero_id", "oly_enc_id", "oly_anon_id",
  "_hsenc", "_hsmi", "hsctatracking", "hsa_acc", "hsa_cam", "hsa_grp", "hsa_ad",
  "hsa_src", "hsa_tgt", "hsa_kw", "hsa_mt", "hsa_net", "hsa_ver",
  "irclickid", "scid", "epik", "pp", "srsltid",
]);

const SLUG_STOP_WORDS = new Set([
  "a", "an", "and", "the", "of", "in", "on", "to", "for", "with", "at", "by", "from", "is", "are",
]);

function cleanSingleUrl(raw, stripAllQuery) {
  const input = raw.trim();
  if (!input) return { cleaned: "", removed: [], error: "" };

  const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  try {
    const url = new URL(normalized);
    const removed = [];
    const keys = Array.from(url.searchParams.keys());
    for (const key of keys) {
      const lower = key.toLowerCase();
      if (
        stripAllQuery ||
        TRACKING_PARAMS.has(lower) ||
        lower.startsWith("utm_") ||
        lower.startsWith("hsa_") ||
        lower.startsWith("mtm_")
      ) {
        removed.push(`${key}=${url.searchParams.get(key)}`);
        url.searchParams.delete(key);
      }
    }
    return { cleaned: url.toString(), removed, error: "" };
  } catch {
    return { cleaned: "", removed: [], error: "Enter a valid URL (e.g. https://example.com/?utm_source=x)" };
  }
}

function makeSlug(text, { separator, lowercase, removeStopWords, maxLength }) {
  let base = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "");

  if (lowercase) base = base.toLowerCase();

  let parts = base
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (removeStopWords) {
    parts = parts.filter((word) => !SLUG_STOP_WORDS.has(word.toLowerCase()));
  }

  let slug = parts.join(separator);
  if (maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength).replace(new RegExp(`\\${separator}+$`), "");
  }
  return slug;
}

const SAMPLE_DIRTY_URL =
  "https://example.com/articles/daily-productivity-tips?id=42&utm_source=twitter&utm_medium=social&utm_campaign=launch_2026&fbclid=IwAR3x9aBcDeFgH";

export function UrlCleanerTool() {
  const [rawUrl, setRawUrl] = React.useState(SAMPLE_DIRTY_URL);
  const [stripAllQuery, setStripAllQuery] = React.useState(false);

  const [slugInput, setSlugInput] = React.useState(
    "10 Simple Everyday Mini-Tools for 2026 & Beyond!"
  );
  const [separator, setSeparator] = React.useState("-");
  const [lowercase, setLowercase] = React.useState(true);
  const [removeStopWords, setRemoveStopWords] = React.useState(false);
  const [maxLength, setMaxLength] = React.useState(80);
  const [copiedKey, setCopiedKey] = React.useState("");

  const cleanResult = React.useMemo(
    () => cleanSingleUrl(rawUrl, stripAllQuery),
    [rawUrl, stripAllQuery]
  );

  const slugOutput = React.useMemo(
    () => makeSlug(slugInput, { separator, lowercase, removeStopWords, maxLength }),
    [slugInput, separator, lowercase, removeStopWords, maxLength]
  );

  const copyText = async (val, key) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedKey(""), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={Link2}
        category="QR & Links"
        title="Slug & URL Cleaner"
        description="Strip tracking parameters like utm_*, fbclid, and gclid from links before sharing, or generate clean SEO-friendly URL slugs."
      />

      <Tabs defaultValue="cleaner">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="cleaner">
            <Eraser className="mr-1.5 size-3.5" />
            URL Cleaner
          </TabsTrigger>
          <TabsTrigger value="slug">
            <Sparkles className="mr-1.5 size-3.5" />
            Slug Generator
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cleaner" className="pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Messy URL</CardTitle>
                <CardDescription>
                  Paste any copied link with ad or analytics trackers.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="dirty-url">Original Link</FieldLabel>
                    <Textarea
                      id="dirty-url"
                      rows={5}
                      value={rawUrl}
                      onChange={(e) => setRawUrl(e.target.value)}
                      placeholder="https://example.com/page?utm_source=..."
                      className="font-mono text-xs"
                    />
                  </Field>
                  <Field
                    orientation="horizontal"
                    className="justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    <FieldLabel htmlFor="strip-all">
                      Remove ALL query parameters (not just trackers)
                    </FieldLabel>
                    <Switch
                      id="strip-all"
                      checked={stripAllQuery}
                      onCheckedChange={setStripAllQuery}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRawUrl(SAMPLE_DIRTY_URL)}
                >
                  Load Example
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRawUrl("")}
                >
                  Clear
                </Button>
              </CardFooter>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>Clean Shareable URL</CardTitle>
                  <Badge variant={cleanResult.removed.length > 0 ? "default" : "secondary"}>
                    {cleanResult.removed.length} stripped
                  </Badge>
                </div>
                <CardDescription>
                  Functional query params (like ?id=42) are preserved unless Strip All is on.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {cleanResult.error ? (
                  <p className="text-sm text-destructive">{cleanResult.error}</p>
                ) : (
                  <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 font-mono text-sm break-all text-foreground">
                    {cleanResult.cleaned || "Paste a URL on the left to clean it."}
                  </div>
                )}

                {cleanResult.removed.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Removed Tracking Parameters:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {cleanResult.removed.map((param, idx) => (
                        <Badge
                          key={`${param}-${idx}`}
                          variant="outline"
                          className="max-w-full truncate font-mono text-[11px]"
                        >
                          {param}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex flex-wrap gap-2">
                <Button
                  className="flex-1"
                  disabled={!cleanResult.cleaned}
                  onClick={() => copyText(cleanResult.cleaned, "url")}
                >
                  {copiedKey === "url" ? (
                    <Check data-icon="inline-start" />
                  ) : (
                    <Copy data-icon="inline-start" />
                  )}
                  {copiedKey === "url" ? "Copied" : "Copy Clean URL"}
                </Button>
                {cleanResult.cleaned && (
                  <Button asChild variant="outline">
                    <a
                      href={cleanResult.cleaned}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink data-icon="inline-start" />
                      Open
                    </a>
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="slug" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>URL Slug Generator</CardTitle>
              <CardDescription>
                Turn titles, filenames, or article headings into clean URL paths.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="slug-source">Title or Phrase</FieldLabel>
                  <Input
                    id="slug-source"
                    value={slugInput}
                    onChange={(e) => setSlugInput(e.target.value)}
                    placeholder="Enter a title to turn into a URL slug..."
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor="slug-sep">Separator</FieldLabel>
                    <Select value={separator} onValueChange={setSeparator}>
                      <SelectTrigger id="slug-sep">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="-">Hyphen (-)</SelectItem>
                          <SelectItem value="_">Underscore (_)</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="slug-max">Max Length</FieldLabel>
                    <Input
                      id="slug-max"
                      type="number"
                      min={10}
                      max={200}
                      value={maxLength}
                      onChange={(e) => setMaxLength(Number(e.target.value) || 0)}
                    />
                  </Field>

                  <div className="flex flex-col justify-end gap-2">
                    <Field orientation="horizontal">
                      <Switch
                        id="slug-lower"
                        checked={lowercase}
                        onCheckedChange={setLowercase}
                      />
                      <FieldLabel htmlFor="slug-lower">Lowercase</FieldLabel>
                    </Field>
                    <Field orientation="horizontal">
                      <Switch
                        id="slug-stop"
                        checked={removeStopWords}
                        onCheckedChange={setRemoveStopWords}
                      />
                      <FieldLabel htmlFor="slug-stop">Remove stop words</FieldLabel>
                    </Field>
                  </div>
                </div>

                <Field>
                  <FieldLabel htmlFor="slug-output">Generated Slug</FieldLabel>
                  <div className="flex items-center gap-2">
                    <Input
                      id="slug-output"
                      readOnly
                      value={slugOutput}
                      className="bg-muted/50 font-mono text-sm font-semibold text-primary"
                    />
                    <Button
                      disabled={!slugOutput}
                      onClick={() => copyText(slugOutput, "slug")}
                    >
                      {copiedKey === "slug" ? (
                        <Check data-icon="inline-start" />
                      ) : (
                        <Copy data-icon="inline-start" />
                      )}
                      {copiedKey === "slug" ? "Copied" : "Copy"}
                    </Button>
                  </div>
                  <FieldDescription>
                    Preview URL: <span className="font-mono">https://yoursite.com/{slugOutput || "your-slug"}</span>
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
