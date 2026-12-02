import { TimezoneTool } from "@/components/tools/timezone-tool";

export const metadata = {
  title: "Timezone Converter",
  description:
    "Live world clocks and instant meeting time converter across global IANA timezones.",
};

export default function TimezonePage() {
  return <TimezoneTool />;
}
