"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, Field, Input, Select, Textarea } from "@/components/ui/field";
import { QUICK_SELECTIONS, ToothChart } from "@/components/tooth-chart";
import { apiFetch } from "@/lib/api-client";

type Lab = { id: string; name: string; address: string | null; note: string | null };
type Product = { id: string; name: string; materialType: string | null };

const today = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);

export function OrderForm({ labs, products, types, accent }: { labs: Lab[]; products: Product[]; types: string[]; accent: string }) {
  const router = useRouter();
  const [labId, setLabId] = useState(labs.length === 1 ? labs[0].id : "");
  const [teeth, setTeeth] = useState<number[]>([]);
  const [primary, setPrimary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lab = labs.find((l) => l.id === labId);
  const add = (list: number[]) => setTeeth((t) => [...new Set([...t, ...list])].sort((a, b) => a - b));

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (!teeth.length) return setError("Vui lòng chọn ít nhất một răng trên sơ đồ");
        setBusy(true);
        setError(null);
        try {
          const o = await apiFetch<{ id: string }>("/clinic/orders", {
            body: { laboratoryId: labId, teeth, ...Object.fromEntries(["productId", "restorationType", "shade", "caseRef", "dentistName", "neededBy", "note"].map((k) => [k, String(f.get(k) ?? "").trim() || null])) },
          });
          router.push(`/nha-khoa/cua-toi/don/${o.id}`);
        } catch (err) {
          setError((err as Error).message);
          setBusy(false);
        }
      }}
    >
      <section className="card space-y-4 p-5">
        <Field label="Labo" hint={lab ? [lab.address, lab.note].filter(Boolean).join(" · ") || undefined : undefined}>
          <Select value={labId} onChange={(e) => setLabId(e.target.value)} required>
            <option value="">Chọn labo</option>
            {labs.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </Select>
        </Field>
        <Field label="Sản phẩm">
          <Select name="productId" defaultValue={products.length === 1 ? products[0].id : ""} required>
            <option value="">Chọn sản phẩm</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.materialType ? ` (${p.materialType})` : ""}</option>)}
          </Select>
        </Field>
        <Field label="Loại phục hình">
          <Select name="restorationType" required>{types.map((t) => <option key={t}>{t}</option>)}</Select>
        </Field>
      </section>

      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-semibold">Răng cần làm</h2><span className="text-sm text-muted">{teeth.length} răng</span></div>
        <ToothChart selected={teeth} onToggle={(n) => (teeth.includes(n) ? setTeeth(teeth.filter((t) => t !== n)) : add([n]))} showPrimary={primary} accent={accent} />
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_SELECTIONS.map((q) => <button key={q.label} type="button" onClick={() => add(q.teeth)} className="rounded-full px-3 py-2 text-xs font-medium ring-1 ring-line">+ {q.label}</button>)}
          <button type="button" onClick={() => setPrimary(!primary)} className="rounded-full px-3 py-2 text-xs font-medium ring-1 ring-line">{primary ? "Ẩn răng sữa" : "Hiện răng sữa"}</button>
          {teeth.length > 0 && <button type="button" onClick={() => setTeeth([])} className="rounded-full px-3 py-2 text-xs font-medium text-red-700">Bỏ chọn tất cả</button>}
        </div>
        {teeth.length > 0 && <p className="mt-2 text-sm text-muted">Đã chọn: {teeth.join(", ")}</p>}
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <Field label="Màu răng"><Input name="shade" placeholder="A2" maxLength={30} /></Field>
        <Field label="Ngày cần"><Input name="neededBy" type="date" min={today()} /></Field>
        <Field label="Mã ca nội bộ" hint="Mã của nha khoa để đối chiếu"><Input name="caseRef" maxLength={60} /></Field>
        <Field label="Bác sĩ"><Input name="dentistName" maxLength={150} /></Field>
        <Field label="Ghi chú cho labo" hint="Không ghi tên hoặc số điện thoại bệnh nhân." className="sm:col-span-2"><Textarea name="note" rows={3} maxLength={1000} /></Field>
      </section>

      {error && <Alert>{error}</Alert>}
      <Button type="submit" size="xl" className="w-full" loading={busy}>Gửi đơn cho labo</Button>
    </form>
  );
}
