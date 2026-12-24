"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EyeOff, ExternalLink, Heading2, ImagePlus, Link2, Table2, List, Loader2, Save, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, Input, Textarea } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { apiFetch, ApiError } from "@/lib/api-client";
import { slugify } from "@/lib/article-markup";
import { ArticleBody } from "@/components/brand-articles";
import { ImageField } from "../../landing/landing-editor";

type Article = { id: string; slug: string; title: string; excerpt: string | null; coverUrl: string | null; body: string; status: "DRAFT" | "PUBLISHED"; publishedAt: string | null };
type Colors = { primaryColor: string; secondaryColor: string; accentColor: string };

const LIMITS = { title: 120, excerpt: 300, body: 30_000 };

/** Article form: write on the left, see the finished article on the right, as it will look on the brand page. */
export function ArticleEditor({ brandId, brandSlug, palette, colors, initial, justCreated }: {
  brandId: string; brandSlug: string; palette: "atelier" | "brand"; colors: Colors; initial: Article | null; justCreated?: boolean;
}) {
  const router = useRouter();
  const [a, setA] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    excerpt: initial?.excerpt ?? "",
    coverUrl: initial?.coverUrl ?? null as string | null,
    body: initial?.body ?? "",
  });
  const [status, setStatus] = useState<Article["status"]>(initial?.status ?? "DRAFT");
  const [saving, setSaving] = useState<null | "DRAFT" | "PUBLISHED" | "delete">(null);
  const [msg, setMsg] = useState<{ tone: "green" | "red"; text: string } | null>(
    justCreated ? { tone: "green", text: initial?.status === "PUBLISHED" ? "Đã đăng. Bài viết đang hiển thị trên trang thương hiệu." : "Đã lưu bản nháp. Bài chưa hiển thị với khách." } : null,
  );
  const [inserting, setInserting] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<typeof a>) => setA((p) => ({ ...p, ...patch }));
  const autoSlug = slugify(a.title);

  /** Inserts text at the cursor of the body box, on its own lines. */
  function insert(snippet: string) {
    const el = body.current;
    const at = el ? el.selectionStart : a.body.length;
    const before = a.body.slice(0, at);
    const after = a.body.slice(at);
    const lead = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
    const next = `${before}${lead}${snippet}\n\n${after.replace(/^\n+/, "")}`;
    set({ body: next });
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = before.length + lead.length + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function insertImages(files: FileList) {
    setInserting(true);
    setMsg(null);
    const lines: string[] = [];
    for (const f of Array.from(files)) {
      try {
        const fd = new FormData();
        fd.append("file", f);
        const r = await apiFetch<{ url: string }>(`/brands/${brandId}/assets`, { body: fd });
        lines.push(`![Chú thích ảnh](${r.url})`);
      } catch (e) {
        setMsg({ tone: "red", text: `${f.name}: ${(e as Error).message}` });
      }
    }
    if (lines.length) insert(lines.join("\n\n"));
    setInserting(false);
    if (picker.current) picker.current.value = "";
  }

  async function save(next: Article["status"]) {
    setSaving(next);
    setMsg(null);
    try {
      const payload = { ...a, slug: a.slug || null, excerpt: a.excerpt || null, status: next };
      const saved = initial
        ? await apiFetch<Article>(`/brands/${brandId}/articles/${initial.id}`, { method: "PUT", body: payload })
        : await apiFetch<Article>(`/brands/${brandId}/articles`, { method: "POST", body: payload });
      setStatus(saved.status);
      set({ slug: saved.slug });
      setMsg({ tone: "green", text: next === "PUBLISHED" ? "Đã đăng. Bài viết đang hiển thị trên trang thương hiệu." : "Đã lưu bản nháp. Bài chưa hiển thị với khách." });
      if (!initial) router.replace(`/admin/brands/${brandId}/articles/${saved.id}?moi=1`);
      else router.refresh();
    } catch (e) {
      const details = e instanceof ApiError && Array.isArray(e.details) ? (e.details as { path: string; message: string }[]).map((d) => `${d.path}: ${d.message}`).join("; ") : "";
      setMsg({ tone: "red", text: `${(e as Error).message}${details ? ` (${details})` : ""}` });
    } finally {
      setSaving(null);
    }
  }

  async function remove() {
    if (!initial || !window.confirm("Xoá bài viết này? Bài sẽ biến mất khỏi trang thương hiệu.")) return;
    setSaving("delete");
    try {
      await apiFetch(`/brands/${brandId}/articles/${initial.id}`, { method: "DELETE" });
      router.replace(`/admin/brands/${brandId}/articles`);
      router.refresh();
    } catch (e) {
      setMsg({ tone: "red", text: (e as Error).message });
      setSaving(null);
    }
  }

  const paper = colors.accentColor.toLowerCase() !== "#f5f5f7" ? colors.accentColor : undefined;
  const previewStyle = {
    ["--bp-brand" as string]: colors.primaryColor,
    ["--bp-brand-2" as string]: colors.secondaryColor,
    ...(paper ? { ["--bp-paper-brand" as string]: paper } : {}),
  };
  const publicUrl = `/b/${brandSlug}/bai-viet/${a.slug || autoSlug}`;

  return (
    <div className="pb-24">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card space-y-4 p-5">
          <div className="flex items-center gap-2 text-sm">
            Trạng thái: {status === "PUBLISHED" ? <Badge tone="green">Đã đăng</Badge> : <Badge tone="amber">Bản nháp</Badge>}
          </div>
          <Labeled label="Tiêu đề bài viết" count={`${a.title.length}/${LIMITS.title}`}>
            <Input value={a.title} maxLength={LIMITS.title} onChange={(e) => set({ title: e.target.value })} placeholder="Răng sứ zirconia có bền không?" />
          </Labeled>
          <Labeled label="Đường dẫn (tự tạo từ tiêu đề nếu để trống)">
            <Input value={a.slug} maxLength={80} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder={autoSlug || "rang-su-zirconia-co-ben-khong"} />
            <p className="mt-1 break-all text-xs text-muted">{publicUrl}</p>
          </Labeled>
          <Labeled label="Tóm tắt (hiện trên thẻ bài viết và khi chia sẻ link)" count={`${a.excerpt.length}/${LIMITS.excerpt}`}>
            <Textarea rows={3} value={a.excerpt} maxLength={LIMITS.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
          </Labeled>
          <ImageField brandId={brandId} label="Ảnh bìa, ngang 3:2 (1500×1000 px)" value={a.coverUrl} onChange={(v) => set({ coverUrl: v })} />

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="label mb-0">Nội dung</span>
              <div className="flex flex-wrap gap-1.5">
                <Button type="button" size="sm" variant="outline" onClick={() => insert("## Tiêu đề phụ")}><Heading2 /> Tiêu đề phụ</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => insert("- Ý thứ nhất\n- Ý thứ hai")}><List /> Danh sách</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => insert("| Cột 1 | Cột 2 |\n| Nội dung | Nội dung |")}><Table2 /> Bảng</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => insert("Xem thêm: [chữ hiển thị](/bai-viet/duong-dan-bai)")}><Link2 /> Liên kết</Button>
                <Button type="button" size="sm" variant="outline" disabled={inserting} onClick={() => picker.current?.click()}>
                  {inserting ? <Loader2 className="animate-spin" /> : <ImagePlus />} Chèn ảnh
                </Button>
                <input ref={picker} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.length && insertImages(e.target.files)} />
              </div>
            </div>
            <Textarea
              ref={body}
              rows={22}
              value={a.body}
              maxLength={LIMITS.body}
              onChange={(e) => set({ body: e.target.value })}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); insertImages(e.dataTransfer.files); } }}
              className="font-mono text-[14px] leading-6"
              placeholder={"Viết nội dung ở đây. Cách trình bày:\n\nĐể một dòng trống giữa hai đoạn văn.\n\n## Dòng bắt đầu bằng ## là tiêu đề phụ\n\n- Dòng bắt đầu bằng gạch ngang là một ý trong danh sách\n\nBấm “Chèn ảnh” hoặc kéo ảnh thả vào khung này để thêm ảnh; sửa chữ “Chú thích ảnh” thành chú thích bạn muốn."}
            />
            <p className="mt-1 text-xs text-muted">{a.body.length.toLocaleString("vi-VN")}/{LIMITS.body.toLocaleString("vi-VN")} ký tự. Có thể kéo thả ảnh trực tiếp vào khung soạn.</p>
          </div>
        </div>

        <div className="xl:sticky xl:top-4 xl:self-start">
          <div className="mb-2 text-sm font-semibold text-muted">Xem trước</div>
          <div className="card max-h-[calc(100dvh-8rem)] overflow-auto">
            <div className={palette === "brand" ? "bp bp--brand bp-embed" : "bp bp-embed"} style={previewStyle}>
              <article className="bp-article" style={{ padding: "2rem 1.5rem 3rem" }}>
                <h1 className="bp-page-title" style={{ marginTop: 0 }}>{a.title || "Tiêu đề bài viết"}</h1>
                {a.excerpt && <p className="bp-lead bp-article__lead">{a.excerpt}</p>}
                {a.coverUrl && (
                  <figure className="bp-print bp-article__cover">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <div className="bp-print__mat"><img src={a.coverUrl} alt="" /></div>
                  </figure>
                )}
                <ArticleBody body={a.body || "Nội dung bài viết sẽ hiện ở đây."} />
              </article>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">{msg && <Alert tone={msg.tone}>{msg.text}</Alert>}</div>
          {initial && (
            <Button variant="ghost" onClick={remove} loading={saving === "delete"} className="text-red-600"><Trash2 /> Xoá</Button>
          )}
          {status === "PUBLISHED" && (
            <a href={publicUrl} target="_blank" rel="noopener noreferrer"><Button variant="outline"><ExternalLink /> Xem trên trang</Button></a>
          )}
          {status === "PUBLISHED" ? (
            <Button variant="outline" onClick={() => save("DRAFT")} loading={saving === "DRAFT"}><EyeOff /> Gỡ xuống nháp</Button>
          ) : (
            <Button variant="outline" onClick={() => save("DRAFT")} loading={saving === "DRAFT"} disabled={!a.title.trim()}><Save /> Lưu nháp</Button>
          )}
          <Button onClick={() => save("PUBLISHED")} loading={saving === "PUBLISHED"} disabled={!a.title.trim()}>
            <Send /> {status === "PUBLISHED" ? "Cập nhật bài" : "Đăng bài"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Labeled({ label, count, children }: { label: string; count?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="label mb-0">{label}</span>
        {count && <span className="text-xs text-muted">{count}</span>}
      </div>
      {children}
    </div>
  );
}
