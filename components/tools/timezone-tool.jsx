"use client";

import * as React from "react";
import { Globe, Plus, X, Clock, Sun, Moon, Copy } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

const TIMEZONES = [
  { id: "UTC", label: "UTC (Coordinated Universal Time)", city: "UTC" },
  { id: "America/New_York", label: "New York (EST/EDT)", city: "New York" },
  { id: "America/Chicago", label: "Chicago (CST/CDT)", city: "Chicago" },
  { id: "America/Denver", label: "Denver (MST/MDT)", city: "Denver" },
  { id: "America/Los_Angeles", label: "Los Angeles (PST/PDT)", city: "Los Angeles" },
  { id: "America/Toronto", label: "Toronto (EST/EDT)", city: "Toronto" },
  { id: "America/Sao_Paulo", label: "São Paulo (BRT)", city: "São Paulo" },
  { id: "Europe/London", label: "London (GMT/BST)", city: "London" },
  { id: "Europe/Paris", label: "Paris (CET/CEST)", city: "Paris" },
  { id: "Europe/Berlin", label: "Berlin (CET/CEST)", city: "Berlin" },
  { id: "Africa/Lagos", label: "Lagos (WAT)", city: "Lagos" },
  { id: "Africa/Cairo", label: "Cairo (EET)", city: "Cairo" },
  { id: "Africa/Nairobi", label: "Nairobi (EAT)", city: "Nairobi" },
  { id: "Africa/Johannesburg", label: "Johannesburg (SAST)", city: "Johannesburg" },
  { id: "Asia/Dubai", label: "Dubai (GST)", city: "Dubai" },
  { id: "Asia/Kolkata", label: "Mumbai / Delhi (IST)", city: "India (IST)" },
  { id: "Asia/Bangkok", label: "Bangkok (ICT)", city: "Bangkok" },
  { id: "Asia/Singapore", label: "Singapore (SGT)", city: "Singapore" },
  { id: "Asia/Shanghai", label: "Shanghai / Beijing (CST)", city: "Shanghai" },
  { id: "Asia/Tokyo", label: "Tokyo (JST)", city: "Tokyo" },
  { id: "Asia/Seoul", label: "Seoul (KST)", city: "Seoul" },
  { id: "Australia/Sydney", label: "Sydney (AEST/AEDT)", city: "Sydney" },
  { id: "Pacific/Auckland", label: "Auckland (NZST/NZDT)", city: "Auckland" },
];

// Convert a wall-clock date/time in a specific IANA timezone to a JS Date (UTC instant)
function wallTimeToDate(dateStr, timeStr, timeZone) {
  if (!dateStr || !timeStr) return new Date();
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  if ([y, m, d, hh, mm].some((n) => !Number.isFinite(n))) return new Date();

  const approxUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date(approxUtc));

  const get = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
  const tzHour = get("hour") === 24 ? 0 : get("hour");
  const asIfUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    tzHour,
    get("minute"),
    get("second")
  );
  const offsetMs = asIfUtc - approxUtc;
  return new Date(approxUtc - offsetMs);
}

function formatInZone(date, timeZone, use24h) {
  const timeFmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: !use24h,
  });
  const dateFmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const offsetFmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  });
  const hour24 = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      hour12: false,
    }).format(date)
  );

  const offsetPart =
    offsetFmt.formatToParts(date).find((p) => p.type === "timeZoneName")
      ?.value || "";

  const isDaytime = hour24 >= 7 && hour24 < 19;
  const isWorkHours = hour24 >= 9 && hour24 < 18;

  return {
    time: timeFmt.format(date),
    date: dateFmt.format(date),
    offset: offsetPart,
    isDaytime,
    isWorkHours,
  };
}

export function TimezoneTool() {
  const [now, setNow] = React.useState(() => new Date());
  const [liveMode, setLiveMode] = React.useState(true);
  const [use24h, setUse24h] = React.useState(false);

  const [sourceZone, setSourceZone] = React.useState("UTC");
  const [customDate, setCustomDate] = React.useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  });
  const [customTime, setCustomTime] = React.useState("09:00");

  const [pinnedZones, setPinnedZones] = React.useState([
    "America/New_York",
    "Europe/London",
    "Africa/Nairobi",
    "Asia/Dubai",
    "Asia/Kolkata",
    "Asia/Tokyo",
  ]);
  const [zoneToAdd, setZoneToAdd] = React.useState("Australia/Sydney");

  React.useEffect(() => {
    try {
      const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (localTz) {
        setSourceZone(localTz);
        setPinnedZones((prev) =>
          prev.includes(localTz) ? prev : [localTz, ...prev]
        );
      }
    } catch {
      // Fallback to UTC
    }
  }, []);

  React.useEffect(() => {
    if (!liveMode) return;
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [liveMode]);

  const referenceDate = React.useMemo(() => {
    if (liveMode) return now;
    return wallTimeToDate(customDate, customTime, sourceZone);
  }, [liveMode, now, customDate, customTime, sourceZone]);

  const addZone = () => {
    if (!zoneToAdd || pinnedZones.includes(zoneToAdd)) {
      toast.info("Timezone is already pinned");
      return;
    }
    setPinnedZones((prev) => [...prev, zoneToAdd]);
    toast.success("Timezone added");
  };

  const removeZone = (tz) => {
    setPinnedZones((prev) => prev.filter((item) => item !== tz));
  };

  const copySummary = async () => {
    const lines = pinnedZones.map((tz) => {
      const info = formatInZone(referenceDate, tz, use24h);
      const city = TIMEZONES.find((z) => z.id === tz)?.city || tz;
      return `${city}: ${info.time} (${info.date}, ${info.offset})`;
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast.success("Copied all converted times");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const availableOptions = React.useMemo(() => {
    const knownIds = new Set(TIMEZONES.map((z) => z.id));
    if (sourceZone && !knownIds.has(sourceZone)) {
      return [{ id: sourceZone, label: `${sourceZone} (Local)`, city: sourceZone }, ...TIMEZONES];
    }
    return TIMEZONES;
  }, [sourceZone]);

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={Globe}
        category="Utility & Finance"
        title="Timezone Converter"
        description="Track live world clocks or pick any meeting date and time to convert across global cities instantly."
        actions={
          <Button variant="outline" size="sm" onClick={copySummary}>
            <Copy data-icon="inline-start" />
            Copy Schedule
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle>Time Reference</CardTitle>
              <CardDescription>
                Toggle Live Clock off to plan a specific date &amp; time in any timezone.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="tz-live"
                  checked={liveMode}
                  onCheckedChange={setLiveMode}
                />
                <FieldLabel htmlFor="tz-live" className="cursor-pointer">
                  Live Clock
                </FieldLabel>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="tz-24h"
                  checked={use24h}
                  onCheckedChange={setUse24h}
                />
                <FieldLabel htmlFor="tz-24h" className="cursor-pointer">
                  24-Hour
                </FieldLabel>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            {!liveMode && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="tz-source">Source Timezone</FieldLabel>
                  <Select value={sourceZone} onValueChange={setSourceZone}>
                    <SelectTrigger id="tz-source">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {availableOptions.map((tz) => (
                          <SelectItem key={tz.id} value={tz.id}>
                            {tz.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="tz-date">Date</FieldLabel>
                  <Input
                    id="tz-date"
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="tz-time">Time</FieldLabel>
                  <Input
                    id="tz-time"
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                  />
                </Field>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Field className="flex-1">
                <FieldLabel htmlFor="tz-add">Add a City / Timezone</FieldLabel>
                <Select value={zoneToAdd} onValueChange={setZoneToAdd}>
                  <SelectTrigger id="tz-add">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.id} value={tz.id}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Button type="button" onClick={addZone}>
                <Plus data-icon="inline-start" />
                Add Clock
              </Button>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pinnedZones.map((tz) => {
          const info = formatInZone(referenceDate, tz, use24h);
          const meta = TIMEZONES.find((z) => z.id === tz);
          const cityName = meta?.city || tz.split("/").pop()?.replace(/_/g, " ") || tz;

          return (
            <Card key={tz} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CardTitle className="truncate text-base">{cityName}</CardTitle>
                    <CardDescription className="truncate font-mono text-xs">
                      {tz} · {info.offset}
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${cityName}`}
                    onClick={() => removeZone(tz)}
                  >
                    <X />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="font-mono text-2xl font-bold tracking-tight text-foreground">
                  {info.time}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock aria-hidden="true" className="size-3.5" />
                    {info.date}
                  </span>
                  <Badge variant={info.isWorkHours ? "default" : "secondary"}>
                    {info.isDaytime ? (
                      <Sun aria-hidden="true" className="mr-1 size-3" />
                    ) : (
                      <Moon aria-hidden="true" className="mr-1 size-3" />
                    )}
                    {info.isWorkHours ? "Work Hours" : info.isDaytime ? "Day" : "Night"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
