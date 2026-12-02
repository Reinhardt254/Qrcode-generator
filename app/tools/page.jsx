"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Search, LayoutGrid } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToolHeader } from "@/components/tool-header";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

export default function ToolsHubPage() {
  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("all");

  const visibleTools = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCategory =
        selectedCategory === "all" || tool.category === selectedCategory;
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [query, selectedCategory]);

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={LayoutGrid}
        category="Workspace"
        title="All Everyday Tools"
        description="Pick a tool from the sidebar or jump straight in below. Every tool runs locally in your browser and has a clean, shareable URL."
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools by name or keyword..."
            aria-label="Search tools"
            className="pl-9"
          />
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          value={selectedCategory}
          onValueChange={(value) => {
            if (value) setSelectedCategory(value);
          }}
          className="flex flex-wrap justify-start"
        >
          <ToggleGroupItem value="all">All ({TOOLS.length})</ToggleGroupItem>
          {TOOL_CATEGORIES.map((category) => (
            <ToggleGroupItem key={category.id} value={category.id}>
              {category.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {visibleTools.length === 0 ? (
        <Empty className="border border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search />
            </EmptyMedia>
            <EmptyTitle>No tools match &ldquo;{query}&rdquo;</EmptyTitle>
            <EmptyDescription>
              Try searching for QR, PDF, password, color, unit, or timezone.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.slug}
                href={tool.href}
                className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full transition-all duration-150 group-hover:border-primary/60 group-hover:shadow-sm">
                  <CardHeader className="gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                      >
                        <Icon className="size-5" />
                      </span>
                      <div className="flex items-center gap-1.5">
                        {tool.badge && (
                          <Badge variant="secondary">{tool.badge}</Badge>
                        )}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <CardTitle className="text-base">{tool.name}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {tool.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{tool.categoryLabel}</span>
                      <span className="font-mono text-[11px]">{tool.href}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
