"use client";

import * as React from "react";
import { KeyRound, RefreshCw, Copy, Check, Shield } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

const WORD_LIST = [
  "amber", "anchor", "apple", "arctic", "arrow", "atlas", "autumn", "badge",
  "bamboo", "beacon", "berry", "bison", "blaze", "bloom", "breeze", "bridge",
  "bronze", "canyon", "carbon", "castle", "cedar", "citrus", "cloud", "clover",
  "cobalt", "comet", "compass", "copper", "coral", "crater", "crest", "crimson",
  "crystal", "cypress", "dagger", "dawn", "delta", "desert", "dolphin", "dragon",
  "drift", "dune", "eagle", "echo", "ember", "emerald", "falcon", "fern",
  "fjord", "flame", "flint", "forest", "forge", "fossil", "frost", "galaxy",
  "garden", "garnet", "glacier", "granite", "grove", "harbor", "harvest", "haven",
  "hawk", "hazel", "helium", "horizon", "indigo", "island", "ivory", "jasper",
  "journey", "juniper", "kayak", "kernel", "kestrel", "kindle", "lagoon", "lantern",
  "laurel", "lemon", "lichen", "linden", "lotus", "lunar", "magnet", "mango",
  "maple", "marble", "meadow", "mercury", "meteor", "mineral", "mint", "mirror",
  "monarch", "moss", "nebula", "nectar", "nickel", "nimbus", "nordic", "nutmeg",
  "oasis", "obsidian", "ocean", "ochre", "olive", "onyx", "opal", "orbit",
  "orchid", "osprey", "otter", "ozark", "palace", "panther", "papaya", "pebble",
  "pelican", "pepper", "phantom", "phoenix", "pine", "pixel", "planet", "plasma",
  "plover", "pocket", "polar", "poplar", "prism", "pulsar", "quartz", "quiver",
  "radish", "rapids", "raven", "redwood", "reef", "ridge", "ripple", "river",
  "robin", "rocket", "saffron", "salmon", "sandal", "saturn", "scarlet", "sequoia",
  "shadow", "shield", "sierra", "signal", "silver", "slate", "solar", "sparrow",
  "spark", "spruce", "starling", "steel", "stone", "storm", "summit", "sunset",
  "tangerine", "tempo", "thistle", "thunder", "timber", "titan", "topaz", "torch",
  "torrent", "trail", "trident", "tropic", "tulip", "tundra", "turbine", "umber",
  "valley", "velvet", "vertex", "voyage", "walnut", "willow", "winter", "zephyr",
];

function secureRandomInt(max) {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value = 0;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % max;
}

function buildPassword({ length, upper, lower, numbers, symbols, excludeAmbiguous }) {
  let pool = "";
  const u = excludeAmbiguous ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const l = excludeAmbiguous ? "abcdefghijkmnopqrstuvwxyz" : "abcdefghijklmnopqrstuvwxyz";
  const n = excludeAmbiguous ? "23456789" : "0123456789";
  const s = "!@#$%^&*()-_=+[]{}|;:,.<>?";

  const required = [];
  if (upper) {
    pool += u;
    required.push(u[secureRandomInt(u.length)]);
  }
  if (lower) {
    pool += l;
    required.push(l[secureRandomInt(l.length)]);
  }
  if (numbers) {
    pool += n;
    required.push(n[secureRandomInt(n.length)]);
  }
  if (symbols) {
    pool += s;
    required.push(s[secureRandomInt(s.length)]);
  }
  if (!pool) {
    pool = l;
    required.push(l[secureRandomInt(l.length)]);
  }

  const chars = [...required];
  while (chars.length < length) {
    chars.push(pool[secureRandomInt(pool.length)]);
  }

  // Fisher-Yates shuffle with CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const entropy = Math.round(length * Math.log2(pool.length));
  return { value: chars.slice(0, length).join(""), entropy };
}

function buildPassphrase({ wordCount, separator, capitalize, addNumber }) {
  const words = [];
  for (let i = 0; i < wordCount; i++) {
    let w = WORD_LIST[secureRandomInt(WORD_LIST.length)];
    if (capitalize) w = w[0].toUpperCase() + w.slice(1);
    words.push(w);
  }
  if (addNumber) {
    const num = secureRandomInt(90) + 10;
    const idx = secureRandomInt(words.length);
    words[idx] = `${words[idx]}${num}`;
  }
  const entropy = Math.round(
    wordCount * Math.log2(WORD_LIST.length) + (addNumber ? Math.log2(90) : 0)
  );
  return { value: words.join(separator), entropy };
}

function strengthMeta(entropy) {
  if (entropy >= 80) return { label: "Very Strong", percent: 100, variant: "default" };
  if (entropy >= 60) return { label: "Strong", percent: 78, variant: "default" };
  if (entropy >= 45) return { label: "Good", percent: 55, variant: "secondary" };
  return { label: "Weak", percent: 28, variant: "destructive" };
}

export function PasswordTool() {
  const [mode, setMode] = React.useState("password");

  // Password options
  const [length, setLength] = React.useState(18);
  const [upper, setUpper] = React.useState(true);
  const [lower, setLower] = React.useState(true);
  const [numbers, setNumbers] = React.useState(true);
  const [symbols, setSymbols] = React.useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = React.useState(false);

  // Passphrase options
  const [wordCount, setWordCount] = React.useState(4);
  const [separator, setSeparator] = React.useState("-");
  const [capitalize, setCapitalize] = React.useState(true);
  const [addNumber, setAddNumber] = React.useState(true);

  const [primary, setPrimary] = React.useState({ value: "", entropy: 0 });
  const [batch, setBatch] = React.useState([]);
  const [copiedId, setCopiedId] = React.useState("");

  const regenerate = React.useCallback(() => {
    const makeOne = () =>
      mode === "password"
        ? buildPassword({ length, upper, lower, numbers, symbols, excludeAmbiguous })
        : buildPassphrase({ wordCount, separator, capitalize, addNumber });

    setPrimary(makeOne());
    setBatch([makeOne(), makeOne(), makeOne(), makeOne()]);
  }, [
    mode,
    length,
    upper,
    lower,
    numbers,
    symbols,
    excludeAmbiguous,
    wordCount,
    separator,
    capitalize,
    addNumber,
  ]);

  React.useEffect(() => {
    regenerate();
  }, [regenerate]);

  const copyValue = async (val, id) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(id);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedId(""), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  const strength = strengthMeta(primary.entropy);

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={KeyRound}
        category="Utility & Finance"
        title="Password & Passphrase Generator"
        description="Generate cryptographically secure passwords or easy-to-type passphrases locally via Web Crypto API."
        actions={
          <Button size="sm" onClick={regenerate}>
            <RefreshCw data-icon="inline-start" />
            Regenerate
          </Button>
        }
      />

      {/* Primary Generated Output */}
      <Card className="border-primary/30">
        <CardContent className="flex flex-col gap-4 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 rounded-xl border border-border bg-muted/50 px-4 py-3.5 font-mono text-lg font-semibold break-all text-foreground sm:text-xl">
              {primary.value || "Generating..."}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button onClick={() => copyValue(primary.value, "primary")}>
                {copiedId === "primary" ? (
                  <Check data-icon="inline-start" />
                ) : (
                  <Copy data-icon="inline-start" />
                )}
                {copiedId === "primary" ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={regenerate}
                aria-label="Generate new password"
              >
                <RefreshCw />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                <Shield aria-hidden="true" className="size-3.5 text-primary" />
                Estimated Entropy: <span className="font-mono text-foreground">{primary.entropy} bits</span>
              </span>
              <Badge variant={strength.variant}>{strength.label}</Badge>
            </div>
            <Progress value={strength.percent} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Generator Rules</CardTitle>
            <CardDescription>
              Switch between high-entropy character strings and memorable passphrases.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={mode} onValueChange={setMode}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="password">Random Password</TabsTrigger>
                <TabsTrigger value="passphrase">Passphrase</TabsTrigger>
              </TabsList>

              <TabsContent value="password" className="pt-4">
                <FieldGroup>
                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Password Length</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {length} chars
                      </Badge>
                    </div>
                    <Slider
                      min={8}
                      max={64}
                      step={1}
                      value={[length]}
                      onValueChange={([v]) => setLength(v)}
                    />
                  </Field>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                      <FieldLabel htmlFor="pw-upper">Uppercase (A–Z)</FieldLabel>
                      <Switch id="pw-upper" checked={upper} onCheckedChange={setUpper} />
                    </Field>
                    <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                      <FieldLabel htmlFor="pw-lower">Lowercase (a–z)</FieldLabel>
                      <Switch id="pw-lower" checked={lower} onCheckedChange={setLower} />
                    </Field>
                    <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                      <FieldLabel htmlFor="pw-num">Numbers (0–9)</FieldLabel>
                      <Switch id="pw-num" checked={numbers} onCheckedChange={setNumbers} />
                    </Field>
                    <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                      <FieldLabel htmlFor="pw-sym">Symbols (!@#$)</FieldLabel>
                      <Switch id="pw-sym" checked={symbols} onCheckedChange={setSymbols} />
                    </Field>
                  </div>

                  <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                    <FieldLabel htmlFor="pw-amb">
                      Exclude ambiguous characters (0, O, 1, l, I)
                    </FieldLabel>
                    <Switch
                      id="pw-amb"
                      checked={excludeAmbiguous}
                      onCheckedChange={setExcludeAmbiguous}
                    />
                  </Field>
                </FieldGroup>
              </TabsContent>

              <TabsContent value="passphrase" className="pt-4">
                <FieldGroup>
                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Number of Words</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {wordCount} words
                      </Badge>
                    </div>
                    <Slider
                      min={3}
                      max={8}
                      step={1}
                      value={[wordCount]}
                      onValueChange={([v]) => setWordCount(v)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="pp-sep">Word Separator</FieldLabel>
                    <Select value={separator} onValueChange={setSeparator}>
                      <SelectTrigger id="pp-sep">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="-">Hyphen (-)</SelectItem>
                          <SelectItem value="_">Underscore (_)</SelectItem>
                          <SelectItem value=".">Dot (.)</SelectItem>
                          <SelectItem value=" ">Space ( )</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                      <FieldLabel htmlFor="pp-cap">Capitalize Words</FieldLabel>
                      <Switch
                        id="pp-cap"
                        checked={capitalize}
                        onCheckedChange={setCapitalize}
                      />
                    </Field>
                    <Field orientation="horizontal" className="justify-between rounded-lg border border-border px-3 py-2.5">
                      <FieldLabel htmlFor="pp-num">Include a Number</FieldLabel>
                      <Switch
                        id="pp-num"
                        checked={addNumber}
                        onCheckedChange={setAddNumber}
                      />
                    </Field>
                  </div>
                </FieldGroup>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>More Options</CardTitle>
            <CardDescription>
              Click any alternative below to copy immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {batch.map((item, idx) => (
              <div
                key={`${idx}-${item.value}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5"
              >
                <span className="truncate font-mono text-xs text-foreground">
                  {item.value}
                </span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Copy option"
                  onClick={() => copyValue(item.value, `b-${idx}`)}
                >
                  {copiedId === `b-${idx}` ? <Check /> : <Copy />}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
