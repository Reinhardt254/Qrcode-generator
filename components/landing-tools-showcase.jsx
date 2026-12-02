"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

export function LandingToolsShowcase() {
  const [category, setCategory] = React.useState("all");

  const items = React.useMemo(() => {
    if (category === "all") return TOOLS;
    return TOOLS.filter((t) => t.category === category);
  }, [category]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit">
            {TOOLS.length} Focused Utilities
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Every tool has its own direct URL
          </h2>
          <p className="max-w-2xl text-base text-muted-foreground">
            Bookmark your favorites or send a teammate straight to the exact
            utility they need. No popups, no paywalls, no file uploads.
          </p>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          value={category}
          onValueChange={(value) => {
            if (value) setCategory(value);
          }}
          className="flex flex-wrap justify-start"
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          {TOOL_CATEGORIES.map((cat) => (
            <ToggleGroupItem key={cat.id} value={cat.id}>
              {cat.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.slug}
              href={tool.href}
              className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full transition-all duration-150 group-hover:border-primary/60 group-hover:shadow-md">
                <CardHeader className="gap-3">
                  <div className="flex items-center justify-between">
                    <span
                      aria-hidden="true"
                      className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      <Icon className="size-5" />
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-base">{tool.name}</CardTitle>
                    <CardDescription>{tool.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span>{tool.categoryLabel}</span>
                    <span className="font-mono text-[11px] text-foreground/70">
                      {tool.href}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
