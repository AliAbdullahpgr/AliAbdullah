"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

/** Indented HTML would otherwise be read as a Markdown code block. */
function dedent(text: string) {
  const indents = text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => line.search(/\S/));
  const shared = Math.min(...indents);
  return text
    .split("\n")
    .map((line) => line.slice(shared))
    .join("\n");
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
        {dedent(children)}
      </ReactMarkdown>
    </div>
  );
}
