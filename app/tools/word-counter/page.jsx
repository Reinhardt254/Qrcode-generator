import { WordCounterTool } from "@/components/tools/word-counter-tool";

export const metadata = {
  title: "Word & Reading Time Counter",
  description:
    "Count words, characters, sentences, paragraphs, reading time, and top keywords in real time.",
};

export default function WordCounterPage() {
  return <WordCounterTool />;
}
