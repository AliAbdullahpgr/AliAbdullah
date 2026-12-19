"use client";

import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

/** `base` is a repo: READMEs stored in the CMS link to files next to them. */
export function Markdown({
  children,
  base,
}: {
  children: string;
  base?: string;
}) {
  const link = (url: string) =>
    base && !/^([a-z]+:|\/|#)/i.test(url)
      ? `${base}/blob/main/${url.replace(/^\.\//, "")}`
      : defaultUrlTransform(url);
  return (
    <div className="md">
      <ReactMarkdown
        urlTransform={link}
        remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
