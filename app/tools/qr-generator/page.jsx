import { QrGeneratorTool } from "@/components/tools/qr-generator-tool";

export const metadata = {
  title: "QR Code Generator",
  description:
    "Generate customizable QR codes for URLs, plain text, Wi-Fi networks, and WhatsApp links in PNG or SVG format.",
};

export default function QrGeneratorPage() {
  return <QrGeneratorTool />;
}
