import { QrScannerTool } from "@/components/tools/qr-scanner-tool";

export const metadata = {
  title: "QR Code Scanner",
  description:
    "Decode QR codes from live camera or uploaded images completely in your browser.",
};

export default function QrScannerPage() {
  return <QrScannerTool />;
}
