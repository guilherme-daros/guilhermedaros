import { describe, expect, it } from "vitest";
import { prepareArticleHtml, sanitizePostHtml } from "../sanitize";

describe("sanitizePostHtml & prepareArticleHtml", () => {
  it("strips script, style, and iframe tags along with their inner payloads", () => {
    const dirty =
      '<p>Hello</p><script>alert("xss")</script><style>body{display:none}</style><iframe src="https://evil.test">bad</iframe>';
    expect(sanitizePostHtml(dirty)).toBe("<p>Hello</p>");
  });

  it("strips inline event handlers, style attributes, and unsafe URL schemes", () => {
    const dirty =
      '<a href="javascript:alert(1)" onclick="steal()">Bad</a> <img src="data:text/html,evil" onerror="alert(2)" alt="pic" />';
    const sanitized = sanitizePostHtml(dirty);
    expect(sanitized).not.toContain("javascript:");
    expect(sanitized).not.toContain("onclick");
    expect(sanitized).not.toContain("onerror");
    expect(sanitized).not.toContain("data:text/html");
  });

  it("preserves safe blog prose, code blocks, links, and formatting", () => {
    const valid =
      '<h2 id="intro">Intro</h2><p>Read <a href="https://guilhermedaros.com.br" target="_blank" rel="noopener noreferrer">more</a>.</p><pre><code class="language-ts">const x = 1;</code></pre>';
    expect(sanitizePostHtml(valid)).toBe(valid);
  });

  it("extracts h2/h3 table-of-contents items and injects deterministic ids when missing", () => {
    const raw =
      '<h2>First Section</h2><p>Body</p><h3 id="custom-sub"><strong>Sub</strong> Heading</h3>';
    const { html, toc } = prepareArticleHtml(raw);

    expect(toc).toEqual([
      { id: "heading-0", text: "First Section", tag: "H2" },
      { id: "custom-sub", text: "Sub Heading", tag: "H3" },
    ]);
    expect(html).toContain('<h2 id="heading-0">First Section</h2>');
    expect(html).toContain('<h3 id="custom-sub"><strong>Sub</strong> Heading</h3>');
  });
});
