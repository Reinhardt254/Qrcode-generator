import { PdfWordTool } from "@/components/tools/pdf-word-tool";

export const metadata = {
  title: "PDF & Word Converter",
  description:
    "Convert PDF documents to editable Word (.docx) files or convert Word (.docx) files to crisp PDFs directly in your browser.",
};

export default function PdfWordPage() {
  return <PdfWordTool />;
}
