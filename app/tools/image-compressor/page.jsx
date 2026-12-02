import { ImageCompressorTool } from "@/components/tools/image-compressor-tool";

export const metadata = {
  title: "Image Compressor & Resizer",
  description:
    "Resize and compress PNG, JPEG, and WebP images directly in your browser using HTML Canvas.",
};

export default function ImageCompressorPage() {
  return <ImageCompressorTool />;
}
