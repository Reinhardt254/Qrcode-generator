"use client";

import * as React from "react";
import { CaseSensitive, Copy, Check, Undo2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ToolHeader } from "@/components/tool-header";

function toWords(str) {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const CASE_ACTIONS = [
  {
    label: "UPPERCASE",
    fn: (t) => t.toUpperCase(),
  },
  {
    label: "lowercase",
    fn: (t) => t.toLowerCase(),
  },
  {
    label: "Title Case",
    fn: (t) =>
      t.replace(
        /\w\S*/g,
        (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
      ),
  },
  {
    label: "Sentence case",
    fn: (t) =>
      t
        .toLowerCase()
        .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase()),
  },
  {
    label: "camelCase",
    fn: (t) =>
      t
        .split("\n")
        .map((line) => {
          const words = toWords(line);
          return words
            .map((w, idx) =>
              idx === 0
                ? w.toLowerCase()
                : w[0].toUpperCase() + w.slice(1).toLowerCase()
            )
            .join("");
        })
        .join("\n"),
  },
  {
    label: "PascalCase",
    fn: (t) =>
      t
        .split("\n")
        .map((line) =>
          toWords(line)
            .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
            .join("")
        )
        .join("\n"),
  },
  {
    label: "snake_case",
    fn: (t) =>
      t
        .split("\n")
        .map((line) =>
          toWords(line)
            .map((w) => w.toLowerCase())
            .join("_")
        )
        .join("\n"),
  },
  {
    label: "kebab-case",
    fn: (t) =>
      t
        .split("\n")
        .map((line) =>
          toWords(line)
            .map((w) => w.toLowerCase())
            .join("-")
        )
        .join("\n"),
  },
  {
    label: "CONSTANT_CASE",
    fn: (t) =>
      t
        .split("\n")
        .map((line) =>
          toWords(line)
            .map((w) => w.toUpperCase())
            .join("_")
        )
        .join("\n"),
  },
];

const CLEANUP_ACTIONS = [
  {
    label: "Trim Extra Spaces",
    fn: (t) =>
      t
        .split("\n")
        .map((line) => line.trim().replace(/[ \t]{2,}/g, " "))
        .join("\n"),
  },
  {
    label: "Remove Empty Lines",
    fn: (t) =>
      t
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .join("\n"),
  },
  {
    label: "Deduplicate Lines",
    fn: (t) => {
      const seen = new Set();
      return t
        .split("\n")
        .filter((line) => {
          if (seen.has(line)) return false;
          seen.add(line);
          return true;
        })
        .join("\n");
    },
  },
  {
    label: "Sort A → Z",
    fn: (t) =>
      t
        .split("\n")
        .sort((a, b) => a.localeCompare(b))
        .join("\n"),
  },
  {
    label: "Sort Z → A",
    fn: (t) =>
      t
        .split("\n")
        .sort((a, b) => b.localeCompare(a))
        .join("\n"),
  },
  {
    label: "Reverse Lines",
    fn: (t) => t.split("\n").reverse().join("\n"),
  },
  {
    label: "Join Lines",
    fn: (t) =>
      t
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .join(" "),
  },
];

export function TextFormatterTool() {
  const [text, setText] = React.useState("");
  const [history, setHistory] = React.useState([]);
  const [copied, setCopied] = React.useState(false);

  const applyTransform = (label, fn) => {
    if (!text) {
      toast.info("Enter some text first");
      return;
    }
    setHistory((prev) => [text, ...prev].slice(0, 15));
    setText(fn(text));
    toast.success(`Applied ${label}`);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const [last, ...rest] = history;
    setText(last);
    setHistory(rest);
    toast.info("Reverted last change");
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Formatted text copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  const lineCount = text ? text.split("\n").length : 0;

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={CaseSensitive}
        category="Text & Writing"
        title="Case & Text Formatter"
        description="Switch text casing, clean messy whitespace, sort lists, and remove duplicate lines with one-click undo."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={history.length === 0}
              onClick={handleUndo}
            >
              <Undo2 data-icon="inline-start" />
              Undo
            </Button>
            <Button size="sm" disabled={!text} onClick={handleCopy}>
              {copied ? (
                <Check data-icon="inline-start" />
              ) : (
                <Copy data-icon="inline-start" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={!text}
              onClick={() => {
                setHistory((prev) => [text, ...prev].slice(0, 15));
                setText("");
              }}
            >
              <Trash2 data-icon="inline-start" />
              Clear
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Editor</CardTitle>
            <CardDescription>
              Paste your text below, then apply any case or cleanup transform.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono">
              {text.length} chars
            </Badge>
            <Badge variant="secondary" className="font-mono">
              {lineCount} {lineCount === 1 ? "line" : "lines"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <Textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste messy lists, variable names, headings, or paragraphs here..."
            aria-label="Text to format"
            className="min-h-56 font-mono text-sm"
          />

          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Case Conversions
            </p>
            <div className="flex flex-wrap gap-2">
              {CASE_ACTIONS.map((action) => (
                <Button
                  key={action.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyTransform(action.label, action.fn)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Line &amp; Whitespace Cleanup
            </p>
            <div className="flex flex-wrap gap-2">
              {CLEANUP_ACTIONS.map((action) => (
                <Button
                  key={action.label}
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => applyTransform(action.label, action.fn)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
