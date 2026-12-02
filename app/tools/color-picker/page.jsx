import { ColorPickerTool } from "@/components/tools/color-picker-tool";

export const metadata = {
  title: "Color Picker & Palette Extractor",
  description:
    "Convert HEX, RGB, and HSL colors, check WCAG contrast ratios, and extract palettes from images.",
};

export default function ColorPickerPage() {
  return <ColorPickerTool />;
}
