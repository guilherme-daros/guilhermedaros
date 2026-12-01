import { prepareArticleHtml } from "@/lib/sanitize";

export default function ArticleBody({ content }: { content: string }) {
  const { html, toc } = prepareArticleHtml(content);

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
