import { FilterXSS, getDefaultWhiteList, safeAttrValue, type IWhiteList } from "xss";

export type TocItem = {
  id: string;
  text: string;
  tag: "H2" | "H3";
};

const EXTRA_TAGS = [
  "figure",
  "figcaption",
  "kbd",
  "details",
  "summary",
  "mark",
] as const;

function buildAllowList(): IWhiteList {
  const base = getDefaultWhiteList();
  const allowList: IWhiteList = {};

  for (const [tag, attrs] of Object.entries(base)) {
    const merged = new Set([...(attrs ?? []), "id", "class"]);
    merged.delete("style");
    allowList[tag] = Array.from(merged);
  }

  for (const tag of EXTRA_TAGS) {
    allowList[tag] = Array.from(new Set([...(allowList[tag] ?? []), "id", "class"]));
  }

  allowList.a = ["id", "class", "href", "name", "target", "rel", "title"];
  allowList.img = ["id", "class", "src", "alt", "title", "width", "height", "loading"];
  allowList.th = ["id", "class", "colspan", "rowspan", "align"];
  allowList.td = ["id", "class", "colspan", "rowspan", "align"];

  return allowList;
}

const postSanitizer = new FilterXSS({
  whiteList: buildAllowList(),
  stripIgnoreTag: true,
  stripIgnoreTagBody: [
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "applet",
    "noscript",
  ],
  allowCommentTag: false,
  css: false,
  safeAttrValue(tag, name, value, cssFilter) {
    if ((name === "href" || name === "src") && value) {
      const trimmed = value.trim();
      const lower = trimmed.toLowerCase();
      const isRelativeOrAnchor =
        trimmed.startsWith("#") ||
        (trimmed.startsWith("/") && !trimmed.startsWith("//"));
      const isAllowedScheme =
        lower.startsWith("http://") ||
        lower.startsWith("https://") ||
        (name === "href" && lower.startsWith("mailto:"));

      if (!isRelativeOrAnchor && !isAllowedScheme) {
        return "";
      }
    }
    return safeAttrValue(tag, name, value, cssFilter);
  },
});

export function sanitizePostHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return "";
  return postSanitizer.process(dirtyHtml);
}

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

export function prepareArticleHtml(rawContent: string): {
  html: string;
  toc: TocItem[];
} {
  const sanitized = sanitizePostHtml(rawContent);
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
