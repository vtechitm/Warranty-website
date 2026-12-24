/**
 * Light article markup, written by the marketing team in a plain text box (no HTML, nothing executable):
 *   blank line      new paragraph
 *   ## Heading      heading (listed in the table of contents)
 *   ### Heading     sub-heading
 *   - item          list item (consecutive lines form one list)
 *   | a | b |       table row (consecutive lines form one table, the first row is the head)
 *   ![caption](url) image, url = an uploaded brand asset or an https link
 * Inside text: **bold** and [label](url), url = https link or a path on this brand's site (/bai-viet/...).
 * Shared by the admin preview and the public page, so both show the same thing.
 */
export type ArticleBlock =
  | { type: "h"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "img"; url: string; caption: string };

const IMAGE_LINE = /^!\[([^\]]*)\]\((\S+)\)$/;
const SAFE_URL = /^(https:\/\/\S+|\/api\/v1\/brand-assets\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp))$/;

const tableCells = (line: string) => line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function parseArticle(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let table: string[][] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    if (list.length) blocks.push({ type: "ul", items: list });
    if (table.length) {
      const [head, ...rows] = table;
      blocks.push({ type: "table", head, rows: rows.map((r) => head.map((_, i) => r[i] ?? "")) });
    }
    para = [];
    list = [];
    table = [];
  };
  for (const raw of body.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("### ")) { flush(); blocks.push({ type: "h3", text: line.slice(4).trim() }); continue; }
    if (line.startsWith("## ")) { flush(); blocks.push({ type: "h", text: line.slice(3).trim() }); continue; }
    const img = IMAGE_LINE.exec(line);
    if (img) {
      flush();
      if (SAFE_URL.test(img[2])) blocks.push({ type: "img", url: img[2], caption: img[1].trim() });
      continue;
    }
    if (/^\|.*\|$/.test(line) && line.length > 2) {
      if (para.length || list.length) flush();
      // The |---|---| rule some editors add under the head carries no content.
      if (!/^\|[\s:|-]+\|$/.test(line)) table.push(tableCells(line));
      continue;
    }
    if (/^[-•]\s+/.test(line)) {
      if (para.length || table.length) flush();
      list.push(line.replace(/^[-•]\s+/, ""));
      continue;
    }
    if (list.length || table.length) flush();
    para.push(line);
  }
  flush();
  return blocks;
}

export type InlineToken = { type: "text" | "b"; text: string } | { type: "a"; text: string; url: string };

/** Splits **bold** and [label](url) out of a line of text. A link with an unsafe address stays plain text. */
export function parseInline(text: string): InlineToken[] {
  const out: InlineToken[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^()\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    if (m[1]) out.push({ type: "b", text: m[1] });
    else if (/^(https:\/\/|\/(?![/\\]))/.test(m[3])) out.push({ type: "a", text: m[2], url: m[3] });
    else out.push({ type: "text", text: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

/** Headings of an article with the ids used as their anchors (unique within the article). */
export function articleHeadings(blocks: ArticleBlock[]) {
  const seen = new Map<string, number>();
  return blocks.flatMap((b, index) => {
    if (b.type !== "h") return [];
    const base = slugify(b.text) || "muc";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return [{ index, text: b.text, id: n === 1 ? base : `${base}-${n}` }];
  });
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
