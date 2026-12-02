"use client";

import * as React from "react";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Copy,
  Check,
  Wifi,
  MessageCircle,
  Link as LinkIcon,
  RotateCcw,
} from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToolHeader } from "@/components/tool-header";

const COLOR_PRESETS = [
  { name: "Classic", fg: "#0A0A0A", bg: "#FFFFFF" },
  { name: "Signal Orange", fg: "#EA580C", bg: "#FFFFFF" },
  { name: "Dark Invert", fg: "#FFFFFF", bg: "#0A0A0A" },
  { name: "Carbon Orange", fg: "#F97316", bg: "#111111" },
];

export function QrGeneratorTool() {
  const [mode, setMode] = React.useState("text");
  const [textValue, setTextValue] = React.useState("https://dailykit.app");

  // Wi-Fi fields
  const [wifiSsid, setWifiSsid] = React.useState("");
  const [wifiPassword, setWifiPassword] = React.useState("");
  const [wifiEncryption, setWifiEncryption] = React.useState("WPA");
  const [wifiHidden, setWifiHidden] = React.useState(false);

  // WhatsApp fields
  const [waPhone, setWaPhone] = React.useState("");
  const [waMessage, setWaMessage] = React.useState("");

  // Styling options
  const [size, setSize] = React.useState(280);
  const [ecc, setEcc] = React.useState("M");
  const [fgColor, setFgColor] = React.useState("#0A0A0A");
  const [bgColor, setBgColor] = React.useState("#FFFFFF");

  const [pngUrl, setPngUrl] = React.useState("");
  const [svgMarkup, setSvgMarkup] = React.useState("");
  const [copiedPayload, setCopiedPayload] = React.useState(false);
  const canvasRef = React.useRef(null);

  const payload = React.useMemo(() => {
    if (mode === "text") return textValue.trim();
    if (mode === "wifi") {
      if (!wifiSsid.trim()) return "";
      const esc = (v) => v.replace(/([\\;,:"])/g, "\\$1");
      const pwd = wifiEncryption === "nopass" ? "" : esc(wifiPassword);
      return `WIFI:T:${wifiEncryption};S:${esc(wifiSsid.trim())};P:${pwd};H:${wifiHidden ? "true" : "false"};;`;
    }
    if (mode === "whatsapp") {
      const digits = waPhone.replace(/[^\d]/g, "");
      if (!digits) return "";
      const encodedMsg = waMessage.trim()
        ? `?text=${encodeURIComponent(waMessage.trim())}`
        : "";
      return `https://wa.me/${digits}${encodedMsg}`;
    }
    return "";
  }, [mode, textValue, wifiSsid, wifiPassword, wifiEncryption, wifiHidden, waPhone, waMessage]);

  React.useEffect(() => {
    let active = true;
    const render = async () => {
      if (!payload || !canvasRef.current) {
        if (active) {
          setPngUrl("");
          setSvgMarkup("");
        }
        return;
      }
      try {
        const options = {
          width: size,
          margin: 2,
          errorCorrectionLevel: ecc,
          color: { dark: fgColor, light: bgColor },
        };
        await QRCode.toCanvas(canvasRef.current, payload, options);
        const dataUrl = canvasRef.current.toDataURL("image/png");
        const svg = await QRCode.toString(payload, { ...options, type: "svg" });
        if (active) {
          setPngUrl(dataUrl);
          setSvgMarkup(svg);
        }
      } catch (err) {
        console.error("Failed to generate QR code:", err);
      }
    };
    render();
    return () => {
      active = false;
    };
  }, [payload, size, ecc, fgColor, bgColor]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `qr-${mode}-${Date.now()}.png`;
    link.click();
    toast.success("Downloaded PNG QR code");
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-${mode}-${Date.now()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded SVG QR code");
  };

  const copyPayload = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedPayload(true);
      toast.success("QR payload copied");
      setTimeout(() => setCopiedPayload(false), 1600);
    } catch {
      toast.error("Failed to copy payload");
    }
  };

  const handleReset = () => {
    setFgColor("#0A0A0A");
    setBgColor("#FFFFFF");
    setSize(280);
    setEcc("M");
    toast.info("QR appearance reset");
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={QrCode}
        category="QR & Links"
        title="QR Code Generator"
        description="Create high-contrast QR codes for URLs, plain text, Wi-Fi logins, or direct WhatsApp chats. Export sharp PNG or scalable SVG instantly."
        actions={
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw data-icon="inline-start" />
            Reset Style
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>QR Content</CardTitle>
              <CardDescription>
                Choose a preset format. The QR updates automatically as you type.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={setMode}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="text">
                    <LinkIcon className="mr-1.5 size-3.5" />
                    Text / URL
                  </TabsTrigger>
                  <TabsTrigger value="wifi">
                    <Wifi className="mr-1.5 size-3.5" />
                    Wi-Fi
                  </TabsTrigger>
                  <TabsTrigger value="whatsapp">
                    <MessageCircle className="mr-1.5 size-3.5" />
                    WhatsApp
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="pt-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="qr-text">URL or Text</FieldLabel>
                      <Textarea
                        id="qr-text"
                        rows={4}
                        value={textValue}
                        onChange={(e) => setTextValue(e.target.value)}
                        placeholder="https://example.com or any text message..."
                      />
                      <FieldDescription>
                        {textValue.length} characters encoded
                      </FieldDescription>
                    </Field>
                  </FieldGroup>
                </TabsContent>

                <TabsContent value="wifi" className="pt-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="wifi-ssid">Network Name (SSID)</FieldLabel>
                      <Input
                        id="wifi-ssid"
                        value={wifiSsid}
                        onChange={(e) => setWifiSsid(e.target.value)}
                        placeholder="MyHomeWiFi_5G"
                      />
                    </Field>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="wifi-sec">Security Type</FieldLabel>
                        <Select value={wifiEncryption} onValueChange={setWifiEncryption}>
                          <SelectTrigger id="wifi-sec">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="WPA">WPA / WPA2 / WPA3</SelectItem>
                              <SelectItem value="WEP">WEP</SelectItem>
                              <SelectItem value="nopass">None (Open)</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="wifi-pass">Password</FieldLabel>
                        <Input
                          id="wifi-pass"
                          type="text"
                          value={wifiPassword}
                          disabled={wifiEncryption === "nopass"}
                          onChange={(e) => setWifiPassword(e.target.value)}
                          placeholder="Network password"
                        />
                      </Field>
                    </div>
                    <Field orientation="horizontal">
                      <Switch
                        id="wifi-hidden"
                        checked={wifiHidden}
                        onCheckedChange={setWifiHidden}
                      />
                      <FieldLabel htmlFor="wifi-hidden">Hidden SSID network</FieldLabel>
                    </Field>
                  </FieldGroup>
                </TabsContent>

                <TabsContent value="whatsapp" className="pt-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="wa-phone">
                        Phone Number (with country code)
                      </FieldLabel>
                      <Input
                        id="wa-phone"
                        value={waPhone}
                        onChange={(e) => setWaPhone(e.target.value)}
                        placeholder="+1 555 123 4567"
                      />
                      <FieldDescription>
                        Include country code without leading zeros.
                      </FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="wa-msg">Pre-filled Message (optional)</FieldLabel>
                      <Textarea
                        id="wa-msg"
                        rows={3}
                        value={waMessage}
                        onChange={(e) => setWaMessage(e.target.value)}
                        placeholder="Hi! I scanned your QR code..."
                      />
                    </Field>
                  </FieldGroup>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Appearance &amp; Export Settings</CardTitle>
              <CardDescription>
                Keep strong foreground-to-background contrast so every phone camera scans reliably.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <Button
                      key={preset.name}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setFgColor(preset.fg);
                        setBgColor(preset.bg);
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="mr-1.5 inline-block size-3 rounded-full border border-border"
                        style={{ backgroundColor: preset.fg }}
                      />
                      {preset.name}
                    </Button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="qr-fg">Foreground Color</FieldLabel>
                    <div className="flex items-center gap-2">
                      <input
                        id="qr-fg"
                        type="color"
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded-md border border-input bg-background p-1"
                      />
                      <Input
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="font-mono uppercase"
                      />
                    </div>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="qr-bg">Background Color</FieldLabel>
                    <div className="flex items-center gap-2">
                      <input
                        id="qr-bg"
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded-md border border-input bg-background p-1"
                      />
                      <Input
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="font-mono uppercase"
                      />
                    </div>
                  </Field>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Export Size</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {size}px
                      </Badge>
                    </div>
                    <Slider
                      min={160}
                      max={512}
                      step={16}
                      value={[size]}
                      onValueChange={([val]) => setSize(val)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="qr-ecc">Error Correction</FieldLabel>
                    <Select value={ecc} onValueChange={setEcc}>
                      <SelectTrigger id="qr-ecc">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="L">Low (7%)</SelectItem>
                          <SelectItem value="M">Medium (15%)</SelectItem>
                          <SelectItem value="Q">Quartile (25%)</SelectItem>
                          <SelectItem value="H">High (30%)</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        {/* Right Preview */}
        <div className="lg:col-span-5">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
              <CardDescription>
                Scan with your phone camera to test before downloading.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="flex min-h-72 w-full items-center justify-center rounded-xl border border-border bg-muted/40 p-6">
                <canvas
                  ref={canvasRef}
                  className={payload ? "max-w-full rounded-lg shadow-sm" : "hidden"}
                />
                {!payload && (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <QrCode />
                      </EmptyMedia>
                      <EmptyTitle>Waiting for input</EmptyTitle>
                      <EmptyDescription>
                        Enter a URL, text, Wi-Fi SSID, or phone number to generate your QR code.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )}
              </div>

              {payload && (
                <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2">
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {payload}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={copyPayload}
                    aria-label="Copy encoded payload"
                  >
                    {copiedPayload ? <Check /> : <Copy />}
                  </Button>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-wrap gap-2">
              <Button
                className="flex-1"
                disabled={!pngUrl}
                onClick={downloadPng}
              >
                <Download data-icon="inline-start" />
                Download PNG
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                disabled={!svgMarkup}
                onClick={downloadSvg}
              >
                <Download data-icon="inline-start" />
                Download SVG
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
