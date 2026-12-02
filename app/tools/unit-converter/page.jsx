import { UnitConverterTool } from "@/components/tools/unit-converter-tool";

export const metadata = {
  title: "Unit Converter",
  description:
    "Convert length, weight, temperature, volume, speed, area, and data storage units instantaneously.",
};

export default function UnitConverterPage() {
  return <UnitConverterTool />;
}
