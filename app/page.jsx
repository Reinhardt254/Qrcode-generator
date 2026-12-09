import Link from "next/link";
import {
  ArrowRight,
  Lock,
  Zap,
  Share2,
  QrCode,
  ScanLine,
  ImageDown,
  FileStack,
  KeyRound,
  Palette,
  Globe,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LandingToolsShowcase } from "@/components/landing-tools-showcase";
import { TOOLS } from "@/lib/tools";

const PREVIEW_SIDEBAR_ITEMS = [
  { name: "QR Generator", icon: QrCode, active: true },
  { name: "QR Scanner", icon: ScanLine, active: false },
  { name: "Image Compressor", icon: ImageDown, active: false },
  { name: "PDF Toolkit", icon: FileStack, active: false },
  { name: "Color & Palette", icon: Palette, active: false },
  { name: "Password Generator", icon: KeyRound, active: false },
  { name: "Timezone Converter", icon: Globe, active: false },
];

const HIGHLIGHTS = [
  {
    icon: Lock,
    title: "Zero Uploads. 100% Private.",
    description:
      "Images, PDFs, QR scans, and passwords are processed strictly inside your browser. Nothing ever touches an external server.",
  },
  {
    icon: Share2,
    title: "Clean, Shareable Tool URLs",
    description:
      "Every mini-tool lives at its own dedicated route like /tools/qr-scanner or /tools/pdf-tools so you can bookmark or share in one click.",
  },
  {
    icon: Zap,
    title: "Built Like a Micro-SaaS",
    description:
      "Fast sidebar navigation, Ctrl+K instant command switcher, crisp light & dark mode, and keyboard-accessible controls.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandLogo />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
          >
            <a
              href="#tools"
              className="transition-colors hover:text-foreground"
            >
              Tools
            </a>
            <a
              href="#features"
              className="transition-colors hover:text-foreground"
            >
              Why DailyKit
            </a>
            <Link
              href="/tools/qr-generator"
              className="transition-colors hover:text-foreground"
            >
              QR Generator
            </Link>
            <Link
              href="/tools/pdf-tools"
              className="transition-colors hover:text-foreground"
            >
              PDF Toolkit
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild size="sm">
              <Link href="/tools">
                Open Workspace
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-80 max-w-3xl rounded-full bg-primary/15 blur-3xl"
          />

          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-6">
              {/* <Badge variant="outline" className="w-fit gap-2 py-1 pr-3 pl-2">
                <span className="size-2 rounded-full bg-primary" />
                <span>{TOOLS.length} everyday tools · 100% in-browser · free forever</span>
              </Badge> */}

              <h1 className="text-4xl font-bold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
                Simple daily tools,{" "}
                <span className="text-primary">engineered for speed.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Stop hunting through ad-ridden websites for a quick QR code,
                image resize, PDF merge, or timezone check. DailyKit brings all
                your everyday utilities into one sharp, private workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/tools">
                    Launch Workspace
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/tools/qr-generator">
                    <QrCode data-icon="inline-start" />
                    Try QR Generator
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  No account required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  Works offline once loaded
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  Dark &amp; light mode
                </span>
              </div>
            </div>

            {/* Micro-SaaS App Window Preview */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                {/* Mockup Top Chrome */}
                <div className="flex items-center justify-between border-b border-border bg-muted/60 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-primary" />
                    <span className="size-2.5 rounded-full bg-foreground/25" />
                    <span className="size-2.5 rounded-full bg-foreground/25" />
                  </div>
                  <div className="rounded-md border border-border bg-background px-3 py-0.5 font-mono text-[11px] text-muted-foreground">
                    dailykit.app/tools/qr-generator
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    Local
                  </Badge>
                </div>

                {/* Mockup Workspace Body */}
                <div className="grid grid-cols-12">
                  <div className="col-span-5 border-r border-border bg-sidebar p-3">
                    <div className="mb-2 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                      Tools
                    </div>
                    <div className="flex flex-col gap-1">
                      {PREVIEW_SIDEBAR_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.name}
                            className={
                              item.active
                                ? "flex items-center gap-2 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground"
                                : "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground"
                            }
                          >
                            <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                            <span className="truncate">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="col-span-7 flex flex-col justify-between gap-4 p-4">
                    <div className="flex flex-col gap-1">
                      <Badge variant="secondary" className="w-fit text-[10px]">
                        QR &amp; Links
                      </Badge>
                      <p className="text-sm font-semibold text-foreground">
                        QR Code Generator
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Instant URL, Wi-Fi, or WhatsApp QR export.
                      </p>
                    </div>

                    <div className="flex items-center justify-center rounded-xl border border-border bg-background p-4">
                      <div className="grid grid-cols-5 gap-1 rounded-lg bg-foreground p-2.5">
                        {[
                          1, 1, 1, 0, 1,
                          1, 0, 1, 1, 0,
                          1, 1, 1, 0, 1,
                          0, 1, 0, 1, 1,
                          1, 0, 1, 1, 1,
                        ].map((cell, i) => (
                          <span
                            key={i}
                            className={
                              cell
                                ? "size-3 rounded-[2px] bg-background"
                                : "size-3 rounded-[2px] bg-primary"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        PNG · SVG ready
                      </span>
                      <Button asChild size="xs">
                        <Link href="/tools/qr-generator">Open</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Metrics Strip */}
        <section className="border-b border-border bg-muted/40">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {TOOLS.length}
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                Everyday mini-tools
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                0 KB
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                Files sent to any server
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                100%
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                Direct shareable URLs
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                &lt; 50ms
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                Instant client calculations
              </span>
            </div>
          </div>
        </section>

        {/* Tool Directory */}
        <section id="tools" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <LandingToolsShowcase />
        </section>

        <Separator />

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-2">
              <Badge variant="secondary" className="w-fit">
                Built for daily flow
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Designed like software you actually enjoy opening
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title}>
                    <CardHeader className="gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"
                      >
                        <Icon className="size-5" />
                      </span>
                      <CardTitle>{item.title}</CardTitle>
                      <CardDescription className="text-sm leading-relaxed">
                        {item.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <Card className="overflow-hidden border-primary/30 bg-card">
            <CardContent className="flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Ready to get things done faster?
                </h2>
                <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
                  Jump into the sidebar workspace and bookmark the tools you use
                  every single day.
                </p>
              </div>
              <Button asChild size="lg" className="shrink-0">
                <Link href="/tools">
                  Open DailyKit Workspace
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <BrandLogo />
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/tools" className="hover:text-foreground">
              All Tools
            </Link>
            <Link href="/tools/qr-generator" className="hover:text-foreground">
              QR Generator
            </Link>
            <Link href="/tools/qr-scanner" className="hover:text-foreground">
              QR Scanner
            </Link>
            <Link href="/tools/image-compressor" className="hover:text-foreground">
              Image Compressor
            </Link>
            <Link href="/tools/pdf-tools" className="hover:text-foreground">
              PDF Toolkit
            </Link>
          </div>
          <span>All calculations run privately on your device.</span>
        </div>
      </footer>
    </div>
  );
}
