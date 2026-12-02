"use client";

import * as React from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

const UNIT_GROUPS = {
  length: {
    label: "Length",
    defaultFrom: "km",
    defaultTo: "mi",
    units: {
      mm: { name: "Millimeter (mm)", factor: 0.001 },
      cm: { name: "Centimeter (cm)", factor: 0.01 },
      m: { name: "Meter (m)", factor: 1 },
      km: { name: "Kilometer (km)", factor: 1000 },
      in: { name: "Inch (in)", factor: 0.0254 },
      ft: { name: "Foot (ft)", factor: 0.3048 },
      yd: { name: "Yard (yd)", factor: 0.9144 },
      mi: { name: "Mile (mi)", factor: 1609.344 },
    },
  },
  weight: {
    label: "Weight",
    defaultFrom: "kg",
    defaultTo: "lb",
    units: {
      mg: { name: "Milligram (mg)", factor: 0.000001 },
      g: { name: "Gram (g)", factor: 0.001 },
      kg: { name: "Kilogram (kg)", factor: 1 },
      t: { name: "Metric Ton (t)", factor: 1000 },
      oz: { name: "Ounce (oz)", factor: 0.028349523125 },
      lb: { name: "Pound (lb)", factor: 0.45359237 },
      st: { name: "Stone (st)", factor: 6.35029318 },
    },
  },
  temperature: {
    label: "Temperature",
    defaultFrom: "c",
    defaultTo: "f",
    units: {
      c: { name: "Celsius (°C)" },
      f: { name: "Fahrenheit (°F)" },
      k: { name: "Kelvin (K)" },
    },
  },
  volume: {
    label: "Volume",
    defaultFrom: "l",
    defaultTo: "gal",
    units: {
      ml: { name: "Milliliter (mL)", factor: 0.001 },
      l: { name: "Liter (L)", factor: 1 },
      tsp: { name: "Teaspoon (US)", factor: 0.00492892 },
      tbsp: { name: "Tablespoon (US)", factor: 0.0147868 },
      cup: { name: "Cup (US)", factor: 0.236588 },
      pt: { name: "Pint (US)", factor: 0.473176 },
      gal: { name: "Gallon (US)", factor: 3.78541 },
    },
  },
  speed: {
    label: "Speed",
    defaultFrom: "kmh",
    defaultTo: "mph",
    units: {
      ms: { name: "Meters / sec (m/s)", factor: 1 },
      kmh: { name: "Kilometers / hr (km/h)", factor: 1 / 3.6 },
      mph: { name: "Miles / hr (mph)", factor: 0.44704 },
      kt: { name: "Knots (kn)", factor: 0.514444 },
    },
  },
  area: {
    label: "Area",
    defaultFrom: "sqm",
    defaultTo: "sqft",
    units: {
      sqm: { name: "Square Meter (m²)", factor: 1 },
      sqkm: { name: "Square Kilometer (km²)", factor: 1_000_000 },
      sqft: { name: "Square Foot (ft²)", factor: 0.09290304 },
      acre: { name: "Acre", factor: 4046.8564224 },
      ha: { name: "Hectare (ha)", factor: 10_000 },
    },
  },
  data: {
    label: "Data Size",
    defaultFrom: "gb",
    defaultTo: "mb",
    units: {
      b: { name: "Byte (B)", factor: 1 },
      kb: { name: "Kilobyte (KB)", factor: 1024 },
      mb: { name: "Megabyte (MB)", factor: 1024 ** 2 },
      gb: { name: "Gigabyte (GB)", factor: 1024 ** 3 },
      tb: { name: "Terabyte (TB)", factor: 1024 ** 4 },
    },
  },
};

function convertValue(groupKey, value, from, to) {
  const num = Number(value);
  if (!Number.isFinite(num)) return NaN;
  if (from === to) return num;

  if (groupKey === "temperature") {
    let celsius = num;
    if (from === "f") celsius = ((num - 32) * 5) / 9;
    if (from === "k") celsius = num - 273.15;

    if (to === "c") return celsius;
    if (to === "f") return (celsius * 9) / 5 + 32;
    if (to === "k") return celsius + 273.15;
    return celsius;
  }

  const units = UNIT_GROUPS[groupKey].units;
  const base = num * units[from].factor;
  return base / units[to].factor;
}

function formatNumber(n) {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) !== 0 && (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e9)) {
    return n.toExponential(4);
  }
  return Number(n.toFixed(6)).toString();
}

export function UnitConverterTool() {
  const [groupKey, setGroupKey] = React.useState("length");
  const [amount, setAmount] = React.useState("1");
  const [fromUnit, setFromUnit] = React.useState(UNIT_GROUPS.length.defaultFrom);
  const [toUnit, setToUnit] = React.useState(UNIT_GROUPS.length.defaultTo);
  const [copiedKey, setCopiedKey] = React.useState("");

  const group = UNIT_GROUPS[groupKey];

  const handleGroupChange = (next) => {
    if (!next || !UNIT_GROUPS[next]) return;
    setGroupKey(next);
    setFromUnit(UNIT_GROUPS[next].defaultFrom);
    setToUnit(UNIT_GROUPS[next].defaultTo);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const result = convertValue(groupKey, amount, fromUnit, toUnit);
  const formattedResult = formatNumber(result);

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success("Copied value");
      setTimeout(() => setCopiedKey(""), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={ArrowLeftRight}
        category="Utility & Finance"
        title="Unit Converter"
        description="Convert length, weight, temperature, volume, speed, area, and data storage units instantaneously as you type."
      />

      <ToggleGroup
        type="single"
        variant="outline"
        value={groupKey}
        onValueChange={handleGroupChange}
        className="flex flex-wrap justify-start"
      >
        {Object.entries(UNIT_GROUPS).map(([key, cfg]) => (
          <ToggleGroupItem key={key} value={key}>
            {cfg.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Card>
        <CardHeader>
          <CardTitle>{group.label} Conversion</CardTitle>
          <CardDescription>
            Type any number to update the target unit and full reference table.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-11">
              <div className="flex flex-col gap-3 md:col-span-5">
                <Field>
                  <FieldLabel htmlFor="unit-from-val">From Value</FieldLabel>
                  <Input
                    id="unit-from-val"
                    type="number"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="font-mono text-base"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="unit-from-select">From Unit</FieldLabel>
                  <Select value={fromUnit} onValueChange={setFromUnit}>
                    <SelectTrigger id="unit-from-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(group.units).map(([key, u]) => (
                          <SelectItem key={key} value={key}>
                            {u.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <div className="flex items-center justify-center md:col-span-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleSwap}
                  aria-label="Swap units"
                >
                  <ArrowLeftRight />
                </Button>
              </div>

              <div className="flex flex-col gap-3 md:col-span-5">
                <Field>
                  <FieldLabel htmlFor="unit-to-val">Converted Result</FieldLabel>
                  <div className="flex items-center gap-2">
                    <Input
                      id="unit-to-val"
                      readOnly
                      value={formattedResult}
                      className="bg-muted/50 font-mono text-base font-semibold text-primary"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Copy converted result"
                      onClick={() => copyText(formattedResult, "main")}
                    >
                      {copiedKey === "main" ? <Check /> : <Copy />}
                    </Button>
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="unit-to-select">To Unit</FieldLabel>
                  <Select value={toUnit} onValueChange={setToUnit}>
                    <SelectTrigger id="unit-to-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(group.units).map(([key, u]) => (
                          <SelectItem key={key} value={key}>
                            {u.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All {group.label} Equivalents</CardTitle>
          <CardDescription>
            {amount || "0"} {group.units[fromUnit]?.name} converted across every unit
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(group.units).map(([key, u]) => {
              const val = formatNumber(convertValue(groupKey, amount, fromUnit, key));
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => copyText(val, key)}
                  className="flex flex-col items-start gap-1 rounded-lg border border-border bg-muted/30 p-3 text-left transition-colors hover:border-primary/60 hover:bg-accent/50"
                >
                  <span className="text-xs text-muted-foreground">{u.name}</span>
                  <span className="w-full truncate font-mono text-sm font-semibold text-foreground">
                    {val}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
