/**
 * Light article markup, written by the marketing team in a plain text box (no HTML, nothing executable):
 *   blank line      new paragraph
 *   ## Heading      sub-heading
 *   - item          list item (consecutive lines form one list)
 *   ![caption](url) image, url = an uploaded brand asset or an https link
 * Shared by the admin preview and the public page, so both show the same thing.
 */
export type ArticleBlock =
  | { type: "h"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "img"; url: string; caption: string };

const IMAGE_LINE = /^!\[([^\]]*)\]\((\S+)\)$/;
const SAFE_URL = /^(https:\/\/\S+|\/api\/v1\/brand-assets\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp))$/;

export function parseArticle(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    if (list.length) blocks.push({ type: "ul", items: list });
    para = [];
    list = [];
  };
  for (const raw of body.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("## ")) { flush(); blocks.push({ type: "h", text: line.slice(3).trim() }); continue; }
    const img = IMAGE_LINE.exec(line);
    if (img) {
      flush();
      if (SAFE_URL.test(img[2])) blocks.push({ type: "img", url: img[2], caption: img[1].trim() });
      continue;
    }
    if (/^[-•]\s+/.test(line)) {
      if (para.length) { blocks.push({ type: "p", text: para.join(" ") }); para = []; }
      list.push(line.replace(/^[-•]\s+/, ""));
      continue;
    }
    if (list.length) { blocks.push({ type: "ul", items: list }); list = []; }
    para.push(line);
  }
  flush();
  return blocks;
}

/** URL part from a Vietnamese title: "Răng sứ có bền không?" -> "rang-su-co-ben-khong". */
export function slugify(title: string) {
  return title
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** Reading time in minutes at ~200 words a minute (at least 1). */
export function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));
}
