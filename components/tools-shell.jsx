"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Search,
  Share2,
  Check,
  ShieldCheck,
  Home,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

export function ToolsShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarQuery, setSidebarQuery] = React.useState("");
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  const activeTool = React.useMemo(
    () => TOOLS.find((t) => t.href === pathname) || null,
    [pathname]
  );

  React.useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredTools = React.useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [sidebarQuery]);

  const handleShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      toast.success("Tool URL copied to clipboard");
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader className="gap-3 p-3">
          <div className="flex items-center justify-between px-1">
            <Link
              href="/"
              className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="DailyKit home"
            >
              <BrandLogo />
            </Link>
          </div>
          <div className="relative group-data-[collapsible=icon]:hidden">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <SidebarInput
              value={sidebarQuery}
              onChange={(e) => setSidebarQuery(e.target.value)}
              placeholder="Filter tools..."
              aria-label="Filter tools in sidebar"
              className="pl-8"
            />
          </div>
        </SidebarHeader>

        <SidebarSeparator />

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === "/tools"}
                    tooltip="All Tools"
                  >
                    <Link href="/tools">
                      <LayoutGrid />
                      <span>All Tools</span>
                    </Link>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{TOOLS.length}</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {TOOL_CATEGORIES.map((category) => {
            const items = filteredTools.filter(
              (t) => t.category === category.id
            );
            if (items.length === 0) return null;

            return (
              <SidebarGroup key={category.id}>
                <SidebarGroupLabel>{category.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.map((tool) => {
                      const Icon = tool.icon;
                      const isActive = pathname === tool.href;
                      return (
                        <SidebarMenuItem key={tool.slug}>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            tooltip={tool.name}
                          >
                            <Link href={tool.href}>
                              <Icon />
                              <span className="truncate">{tool.shortName}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          })}
        </SidebarContent>

        <SidebarSeparator />

        <SidebarFooter className="gap-2 p-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Back to Landing Page">
                <Link href="/">
                  <Home />
                  <span>Landing Page</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="flex items-center gap-2 rounded-lg border border-sidebar-border bg-background/60 px-2.5 py-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-primary" />
            <span className="truncate">Runs 100% locally in browser</span>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/90 px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm"
            >
              <Link
                href="/tools"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Tools
              </Link>
              {activeTool && (
                <>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                  <span className="truncate font-medium text-foreground">
                    {activeTool.name}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="hidden text-muted-foreground sm:inline-flex"
            >
              <Search data-icon="inline-start" />
              <span>Quick switch</span>
              <Badge variant="secondary" className="ml-2 font-mono text-[10px]">
                Ctrl K
              </Badge>
            </Button>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleShareUrl}>
                  {copiedUrl ? (
                    <Check data-icon="inline-start" />
                  ) : (
                    <Share2 data-icon="inline-start" />
                  )}
                  <span className="hidden sm:inline">
                    {copiedUrl ? "Copied" : "Share URL"}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy direct link to this tool</TooltipContent>
            </Tooltip>

            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Search any tool (e.g. QR, PDF, EMI, timezone)..." />
        <CommandList>
          <CommandEmpty>No matching tools found.</CommandEmpty>
          {TOOL_CATEGORIES.map((category) => (
            <CommandGroup key={category.id} heading={category.label}>
              {TOOLS.filter((t) => t.category === category.id).map((tool) => {
                const Icon = tool.icon;
                return (
                  <CommandItem
                    key={tool.slug}
                    value={`${tool.name} ${tool.keywords.join(" ")}`}
                    onSelect={() => {
                      setCommandOpen(false);
                      router.push(tool.href);
                    }}
                  >
                    <Icon />
                    <span>{tool.name}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  );
}
