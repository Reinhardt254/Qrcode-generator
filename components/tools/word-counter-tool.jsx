"use client";

import * as React from "react";
import { FileText, Copy, Trash2, Sparkles, Clock, Mic } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Field, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "have", "are",
  "was", "were", "will", "would", "could", "should", "into", "about", "there",
  "their", "they", "them", "been", "being", "also", "just", "more", "some",
  "than", "then", "when", "what", "which", "while", "where", "over", "such",
  "only", "very", "here", "each", "other", "does", "make", "made",
]);

const SAMPLE_TEXT = `Good everyday software stays out of your way. Whether you are drafting an email, polishing a landing page headline, or checking how long a short talk will take to deliver, immediate clarity beats bloated menus every time.

Paste any draft here to inspect word count, sentence structure, reading time, and top repeated keywords in real time.`;

function formatDuration(minutes) {
  if (minutes <= 0) return "0 sec";
  const totalSec = Math.ceil(minutes * 60);
  if (totalSec < 60) return `${totalSec} sec`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
}

export function WordCounterTool() {
  const [text, setText] = React.useState("");
  const [wpm, setWpm] = React.useState(200);

  const stats = React.useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const lines = text ? text.split(/\n/).length : 0;

    const readingMinutes = wordCount / Math.max(80, wpm);
    const speakingMinutes = wordCount / 130;

    // Keyword frequency
    const freq = new Map();
    for (const raw of words) {
      const clean = raw.toLowerCase().replace(/[^a-z0-9'-]/g, "");
      if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }
    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({
        word,
        count,
        density: wordCount > 0 ? ((count / wordCount) * 100).toFixed(1) : "0.0",
      }));

    return {
      wordCount,
      charsWithSpaces,
      charsNoSpaces,
      sentences,
      paragraphs,
      lines,
      readingTime: formatDuration(readingMinutes),
      speakingTime: formatDuration(speakingMinutes),
      topKeywords,
    };
  }, [text, wpm]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Text copied");
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={FileText}
        category="Text & Writing"
        title="Word, Character & Reading Time Counter"
        description="Analyze word counts, characters, paragraphs, reading/speaking durations, and top repeated keywords live."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setText(SAMPLE_TEXT)}
            >
              <Sparkles data-icon="inline-start" />
              Load Sample
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!text}
              onClick={handleCopy}
            >
              <Copy data-icon="inline-start" />
              Copy
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={!text}
              onClick={() => setText("")}
            >
              <Trash2 data-icon="inline-start" />
              Clear
            </Button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Words", value: stats.wordCount, accent: true },
          { label: "Characters", value: stats.charsWithSpaces },
          { label: "No Spaces", value: stats.charsNoSpaces },
          { label: "Sentences", value: stats.sentences },
          { label: "Paragraphs", value: stats.paragraphs },
          { label: "Lines", value: stats.lines },
        ].map((metric) => (
          <Card key={metric.label}>
            <CardContent className="flex flex-col gap-1 p-4">
              <span className="text-xs text-muted-foreground">
                {metric.label}
              </span>
              <span
                className={
                  metric.accent
                    ? "font-mono text-2xl font-bold text-primary"
                    : "font-mono text-2xl font-bold text-foreground"
                }
              >
                {metric.value.toLocaleString()}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Your Text</CardTitle>
            <CardDescription>
              Type or paste any article, essay, caption, or speech below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={14}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing or paste text here..."
              aria-label="Text to analyze"
              className="min-h-72 resize-y text-sm leading-relaxed"
            />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Estimated Time</CardTitle>
              <CardDescription>Adjust reading speed as needed.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
                <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock aria-hidden="true" className="size-4 text-primary" />
                  Reading Time
                </span>
                <span className="font-mono text-sm font-semibold text-foreground">
                  {stats.readingTime}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
                <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <Mic aria-hidden="true" className="size-4 text-primary" />
                  Speaking Time
                </span>
                <span className="font-mono text-sm font-semibold text-foreground">
                  {stats.speakingTime}
                </span>
              </div>
              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel>Reading Speed</FieldLabel>
                  <Badge variant="secondary" className="font-mono">
                    {wpm} WPM
                  </Badge>
                </div>
                <Slider
                  min={100}
                  max={400}
                  step={10}
                  value={[wpm]}
                  onValueChange={([v]) => setWpm(v)}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Keywords</CardTitle>
              <CardDescription>
                Most frequent non-common words (3+ chars).
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats.topKeywords.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Enter some text to see keyword frequency.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {stats.topKeywords.map((item) => (
                    <div
                      key={item.word}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-foreground">
                        {item.word}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-muted-foreground">
                          {item.density}%
                        </span>
                        <Badge variant="secondary" className="font-mono">
                          {item.count}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
