"use client";

import * as React from "react";
import jsQR from "jsqr";
import {
  ScanLine,
  Camera,
  CameraOff,
  Upload,
  Copy,
  ExternalLink,
  Check,
  Trash2,
  AlertCircle,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToolHeader } from "@/components/tool-header";

function isValidHttpUrl(text) {
  try {
    const parsed = new URL(text);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function QrScannerTool() {
  const [tab, setTab] = React.useState("upload");
  const [result, setResult] = React.useState("");
  const [history, setHistory] = React.useState([]);
  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState("");
  const [uploadError, setUploadError] = React.useState("");
  const [previewSrc, setPreviewSrc] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const rafRef = React.useRef(null);
  const fileInputRef = React.useRef(null);

  const recordScan = React.useCallback((data) => {
    setResult(data);
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.value !== data);
      return [
        { value: data, time: new Date().toLocaleTimeString() },
        ...filtered,
      ].slice(0, 8);
    });
    toast.success("QR code decoded!");
  }, []);

  const stopCamera = React.useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  React.useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("Camera access is not supported in this browser or context.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      const scanFrame = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = jsQR(
            imageData.data,
            imageData.width,
            imageData.height,
            { inversionAttempts: "attemptBoth" }
          );
          if (decoded && decoded.data) {
            recordScan(decoded.data);
            stopCamera();
            return;
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err) {
      setCameraError(
        err?.message ||
          "Could not access camera. Check browser permissions and try again."
      );
      stopCamera();
    }
  };

  const decodeFile = (file) => {
    if (!file) return;
    setUploadError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = String(event.target?.result || "");
      setPreviewSrc(src);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(
          imageData.data,
          imageData.width,
          imageData.height,
          { inversionAttempts: "attemptBoth" }
        );
        if (decoded && decoded.data) {
          recordScan(decoded.data);
        } else {
          setUploadError(
            "No QR code found in this image. Try a clearer crop or higher-contrast photo."
          );
          toast.error("No QR code detected in image");
        }
      };
      img.onerror = () => {
        setUploadError("Unable to read image file.");
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) decodeFile(file);
  };

  const copyResult = async (value = result) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied decoded text");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={ScanLine}
        category="QR & Links"
        title="QR Code Scanner"
        description="Scan QR codes straight from your webcam or decode an uploaded screenshot or image—processed completely on your device."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Scanner Input</CardTitle>
              <CardDescription>
                Upload a QR image or use your live camera feed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                value={tab}
                onValueChange={(next) => {
                  setTab(next);
                  if (next !== "camera") stopCamera();
                }}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upload">
                    <Upload className="mr-1.5 size-3.5" />
                    Upload Image
                  </TabsTrigger>
                  <TabsTrigger value="camera">
                    <Camera className="mr-1.5 size-3.5" />
                    Live Camera
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="flex flex-col gap-4 pt-4">
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-8 text-center transition-colors hover:border-primary/60"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => decodeFile(e.target.files?.[0])}
                    />
                    <span
                      aria-hidden="true"
                      className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
                    >
                      <Upload className="size-6" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium text-foreground">
                        Drop a QR image here or browse files
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Supports PNG, JPEG, WebP, and screenshots
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Choose Image
                    </Button>
                  </div>

                  {uploadError && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertTitle>Decode failed</AlertTitle>
                      <AlertDescription>{uploadError}</AlertDescription>
                    </Alert>
                  )}

                  {previewSrc && (
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-muted/30 p-4">
                      <span className="text-xs font-medium text-muted-foreground">
                        Uploaded Image Preview
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewSrc}
                        alt="Uploaded QR code preview"
                        className="max-h-56 rounded-lg object-contain"
                      />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="camera" className="flex flex-col gap-4 pt-4">
                  <div className="relative flex min-h-72 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={
                        cameraActive
                          ? "max-h-80 w-full object-cover"
                          : "hidden"
                      }
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {cameraActive && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <div className="size-48 rounded-xl border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                      </div>
                    )}

                    {!cameraActive && (
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia variant="icon">
                            <Camera />
                          </EmptyMedia>
                          <EmptyTitle>Camera is off</EmptyTitle>
                          <EmptyDescription>
                            Start your camera and point it at any QR code to decode automatically.
                          </EmptyDescription>
                        </EmptyHeader>
                      </Empty>
                    )}
                  </div>

                  {cameraError && (
                    <Alert variant="destructive">
                      <AlertCircle className="size-4" />
                      <AlertTitle>Camera error</AlertTitle>
                      <AlertDescription>{cameraError}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex items-center gap-2">
                    {!cameraActive ? (
                      <Button onClick={startCamera} className="w-full">
                        <Camera data-icon="inline-start" />
                        Start Camera Scan
                      </Button>
                    ) : (
                      <Button
                        variant="destructive"
                        onClick={stopCamera}
                        className="w-full"
                      >
                        <CameraOff data-icon="inline-start" />
                        Stop Camera
                      </Button>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Result & History */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Decoded Output</CardTitle>
                {result && (
                  <Badge variant="secondary">
                    {isValidHttpUrl(result)
                      ? "URL"
                      : result.startsWith("WIFI:")
                      ? "Wi-Fi"
                      : "Text"}
                  </Badge>
                )}
              </div>
              <CardDescription>
                Inspect scanned content before opening any external links.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {result ? (
                <div className="rounded-lg border border-border bg-muted/40 p-4 font-mono text-sm break-all text-foreground">
                  {result}
                </div>
              ) : (
                <Empty className="border border-border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <ScanLine />
                    </EmptyMedia>
                    <EmptyTitle>No scan yet</EmptyTitle>
                    <EmptyDescription>
                      Decoded text or links will appear here instantly.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
            {result && (
              <CardFooter className="flex flex-wrap gap-2">
                <Button onClick={() => copyResult()} className="flex-1">
                  {copied ? (
                    <Check data-icon="inline-start" />
                  ) : (
                    <Copy data-icon="inline-start" />
                  )}
                  {copied ? "Copied" : "Copy Text"}
                </Button>
                {isValidHttpUrl(result) && (
                  <Button asChild variant="outline" className="flex-1">
                    <a
                      href={result}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink data-icon="inline-start" />
                      Open Link
                    </a>
                  </Button>
                )}
              </CardFooter>
            )}
          </Card>

          {history.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Recent Scans</CardTitle>
                  <CardDescription>Stored only for this session</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Clear scan history"
                  onClick={() => setHistory([])}
                >
                  <Trash2 />
                </Button>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {history.map((item) => (
                  <div
                    key={item.value}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-foreground">
                        {item.value}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.time}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Copy item"
                      onClick={() => copyResult(item.value)}
                    >
                      <Copy />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
