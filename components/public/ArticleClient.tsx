"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "isomorphic-dompurify";
import { recordPostView } from "@/app/actions/public";

export function PostViewTracker({ slug }: { slug: string }) {
  const trackedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (trackedSlugRef.current === slug) return;
    trackedSlugRef.current = slug;
    void recordPostView(slug);
  }, [slug]);

  return null;
}

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className="reading-progress"
      id="reading-progress"
      style={{ width: `${progress}%` }}
    />
  );
}

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      className="font-mono text-[11px] text-muted-foreground bg-transparent border border-border rounded-[var(--radius)] px-3 py-1 cursor-pointer no-underline transition-colors duration-200 hover:border-primary hover:text-primary hover:bg-panel"
      onClick={handleCopy}
    >
      {copied ? "Copied!" : "Copy link"}
    </button>
  );
}

type TocItem = { id: string; text: string; tag: "H2" | "H3" };

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

function prepareArticleHtml(rawContent: string): {
  html: string;
  toc: TocItem[];
} {
  const sanitized = DOMPurify.sanitize(rawContent);
  const toc: TocItem[] = [];
  let index = 0;

  const html = sanitized.replace(
    /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (_full, rawTag: string, attrs: string, inner: string) => {
      const tag = rawTag.toUpperCase() as "H2" | "H3";
      const existingIdMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const id = existingIdMatch?.[1] || `heading-${index}`;
      index += 1;

      const text = stripHtmlTags(inner);
      if (text) {
        toc.push({ id, text, tag });
      }

      const nextAttrs = existingIdMatch ? attrs : `${attrs} id="${id}"`;
      return `<${rawTag}${nextAttrs}>${inner}</${rawTag}>`;
    }
  );

  return { html, toc };
}

export function ArticleBody({ content }: { content: string }) {
  const { html, toc } = useMemo(() => prepareArticleHtml(content), [content]);

  return (
    <>
      {toc.length > 1 && (
        <nav
          className="border border-border rounded-[var(--radius)] bg-surface/50 px-6 py-5 mb-8"
          id="toc"
          aria-label="Table of contents"
        >
          <div className="font-mono text-[10px] tracking-[1.5px] uppercase text-muted-foreground mb-3">
            Table of contents
          </div>
          <ul className="list-none space-y-1.5 m-0 p-0">
            {toc.map((item) => (
              <li
                key={item.id}
                className={item.tag === "H3" ? "pl-4" : undefined}
              >
                <a
                  href={`#${item.id}`}
                  className="font-mono text-xs text-muted-foreground no-underline hover:text-primary transition-colors"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div
        className="article-body"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
