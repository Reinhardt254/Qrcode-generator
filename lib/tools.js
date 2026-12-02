import {
  QrCode,
  ScanLine,
  ArrowLeftRight,
  Landmark,
  Globe,
  KeyRound,
  FileText,
  CaseSensitive,
  Link2,
  ImageDown,
  Palette,
  FileStack,
  FileType2,
} from "lucide-react";

export const TOOL_CATEGORIES = [
  { id: "qr-links", label: "QR & Links" },
  { id: "utility-finance", label: "Utility & Finance" },
  { id: "text-writing", label: "Text & Writing" },
  { id: "images-files", label: "Images & Files" },
];

export const TOOLS = [
  {
    slug: "qr-generator",
    href: "/tools/qr-generator",
    name: "QR Code Generator",
    shortName: "QR Generator",
    category: "qr-links",
    categoryLabel: "QR & Links",
    description:
      "Generate crisp QR codes for URLs, plain text, Wi-Fi networks, or WhatsApp messages and export as PNG or SVG.",
    icon: QrCode,
    keywords: ["qr", "barcode", "wifi", "whatsapp", "link", "png", "svg"],
    badge: "Popular",
  },
  {
    slug: "qr-scanner",
    href: "/tools/qr-scanner",
    name: "QR Code Scanner",
    shortName: "QR Scanner",
    category: "qr-links",
    categoryLabel: "QR & Links",
    description:
      "Decode QR codes instantly using your webcam or by uploading any image or screenshot—100% locally.",
    icon: ScanLine,
    keywords: ["scan", "decode", "camera", "webcam", "qr", "reader"],
  },
  {
    slug: "url-cleaner",
    href: "/tools/url-cleaner",
    name: "Slug & URL Cleaner",
    shortName: "Slug & URL Cleaner",
    category: "qr-links",
    categoryLabel: "QR & Links",
    description:
      "Strip UTM, fbclid, gclid, and ad tracking parameters from messy links, or generate clean URL-safe slugs.",
    icon: Link2,
    keywords: ["url", "utm", "tracking", "clean", "slug", "seo", "link"],
  },
  {
    slug: "unit-converter",
    href: "/tools/unit-converter",
    name: "Unit Converter",
    shortName: "Unit Converter",
    category: "utility-finance",
    categoryLabel: "Utility & Finance",
    description:
      "Instant conversion across length, weight, temperature, volume, speed, area, and digital storage units.",
    icon: ArrowLeftRight,
    keywords: ["convert", "metric", "imperial", "length", "weight", "temp", "data"],
  },
  {
    slug: "loan-savings",
    href: "/tools/loan-savings",
    name: "Loan, EMI & Savings",
    shortName: "Loan & Savings",
    category: "utility-finance",
    categoryLabel: "Utility & Finance",
    description:
      "Estimate monthly loan EMIs with total interest breakdowns or forecast compound savings growth over time.",
    icon: Landmark,
    keywords: ["emi", "loan", "mortgage", "interest", "savings", "compound", "finance"],
  },
  {
    slug: "timezone",
    href: "/tools/timezone",
    name: "Timezone Converter",
    shortName: "Timezone Converter",
    category: "utility-finance",
    categoryLabel: "Utility & Finance",
    description:
      "Compare live world clocks and schedule across global cities without mental math or DST mistakes.",
    icon: Globe,
    keywords: ["time", "clock", "utc", "gmt", "world", "meeting", "schedule"],
  },
  {
    slug: "password",
    href: "/tools/password",
    name: "Password & Passphrase",
    shortName: "Password Generator",
    category: "utility-finance",
    categoryLabel: "Utility & Finance",
    description:
      "Generate cryptographically secure passwords or memorable multi-word passphrases with live entropy checks.",
    icon: KeyRound,
    keywords: ["password", "passphrase", "security", "crypto", "random", "entropy"],
  },
  {
    slug: "word-counter",
    href: "/tools/word-counter",
    name: "Word & Reading Counter",
    shortName: "Word Counter",
    category: "text-writing",
    categoryLabel: "Text & Writing",
    description:
      "Count words, characters, sentences, paragraphs, top keywords, and estimated reading or speaking time.",
    icon: FileText,
    keywords: ["words", "characters", "reading", "time", "essay", "copy", "count"],
  },
  {
    slug: "text-formatter",
    href: "/tools/text-formatter",
    name: "Case & Text Formatter",
    shortName: "Text Formatter",
    category: "text-writing",
    categoryLabel: "Text & Writing",
    description:
      "Convert text between cases (Title, camel, snake, kebab), clean extra spaces, sort, and deduplicate lines.",
    icon: CaseSensitive,
    keywords: ["case", "uppercase", "lowercase", "camel", "snake", "sort", "dedupe"],
  },
  {
    slug: "image-compressor",
    href: "/tools/image-compressor",
    name: "Image Compressor & Resizer",
    shortName: "Image Compressor",
    category: "images-files",
    categoryLabel: "Images & Files",
    description:
      "Resize and compress PNG, JPEG, or WebP images directly in your browser using HTML Canvas with live savings.",
    icon: ImageDown,
    keywords: ["image", "compress", "resize", "webp", "jpeg", "png", "optimize"],
    badge: "In-Browser",
  },
  {
    slug: "color-picker",
    href: "/tools/color-picker",
    name: "Color & Palette Extractor",
    shortName: "Color & Palette",
    category: "images-files",
    categoryLabel: "Images & Files",
    description:
      "Pick and convert HEX, RGB, and HSL colors, check WCAG contrast ratios, and extract dominant palettes from images.",
    icon: Palette,
    keywords: ["color", "hex", "rgb", "hsl", "contrast", "wcag", "palette", "eyedropper"],
  },
  {
    slug: "pdf-tools",
    href: "/tools/pdf-tools",
    name: "Image to PDF & Merge PDFs",
    shortName: "PDF Toolkit",
    category: "images-files",
    categoryLabel: "Images & Files",
    description:
      "Combine scans or photos into a clean PDF or merge multiple PDF files together—no server uploads required.",
    icon: FileStack,
    keywords: ["pdf", "merge", "combine", "receipts", "images", "document"],
    badge: "Private",
  },
  {
    slug: "pdf-word",
    href: "/tools/pdf-word",
    name: "PDF & Word Converter",
    shortName: "PDF ↔ Word",
    category: "images-files",
    categoryLabel: "Images & Files",
    description:
      "Convert PDF documents to editable Word (.docx) files or export Word (.docx) files to crisp multi-page PDFs locally.",
    icon: FileType2,
    keywords: ["pdf", "word", "docx", "doc", "convert", "document", "export"],
    badge: "New",
  },
];

export function getToolBySlug(slug) {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(categoryId) {
  return TOOLS.filter((tool) => tool.category === categoryId);
}
