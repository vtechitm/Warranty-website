import { AlertOctagon, BadgeCheck, Building2, CalendarClock, Clock, Download, Factory, Globe, Hash, Hourglass, Mail, Phone, QrCode, ShieldAlert, ShieldCheck } from "lucide-react";
import type { PrivatePassport, PublicPassport } from "@/server/services/passport";
import { fmtDate, fmtDateVN, fmtDuration, lastCoveredDay } from "@/lib/format";
import { ToothChart } from "@/components/tooth-chart";
import { VerifyPanel } from "./verify-panel";

const DEFAULT_CARE = [
  "Chải răng 2 lần/ngày bằng bàn chải lông mềm và kem đánh răng không chứa hạt mài.",
  "Dùng chỉ nha khoa hoặc tăm nước để làm sạch kẽ răng và vùng tiếp giáp phục hình.",
  "Tránh cắn vật cứng (đá lạnh, xương, vỏ cua…) và không dùng răng để mở nắp chai.",
  "Nếu có thói quen nghiến răng, hãy hỏi bác sĩ về máng bảo vệ khi ngủ.",
  "Tái khám định kỳ 6 tháng/lần để kiểm tra phục hình và vệ sinh chuyên sâu.",
];

const HEADLINE: Record<PublicPassport["state"], { title: string; sub: string; tone: "ok" | "warn" | "bad" | "muted" }> = {
  ACTIVE: { title: "CHỨNG NHẬN NGUỒN GỐC XUẤT XỨ", sub: "Phôi chính hãng, phục hình được chế tác bởi labo được ủy quyền", tone: "ok" },
  PENDING_INSTALLATION: { title: "CHỨNG NHẬN NGUỒN GỐC XUẤT XỨ", sub: "Phôi chính hãng. Bảo hành của labo bắt đầu khi ngày lắp được xác nhận", tone: "warn" },
  NOT_ACTIVATED: { title: "MÃ CHƯA ĐƯỢC KÍCH HOẠT", sub: "Mã hợp lệ do Vtech phát hành nhưng chưa được labo kích hoạt cho ca phục hình nào", tone: "muted" },
  EXPIRED: { title: "CHỨNG NHẬN NGUỒN GỐC XUẤT XỨ", sub: "Phôi chính hãng. Thời hạn bảo hành do labo cung cấp đã kết thúc", tone: "ok" },
  SUSPENDED: { title: "BẢO HÀNH ĐANG TẠM NGƯNG", sub: "Vui lòng liên hệ labo hoặc phòng khám để biết thêm chi tiết", tone: "warn" },
  REVOKED: { title: "CẢNH BÁO: MÃ ĐÃ BỊ THU HỒI", sub: "Mã này không còn hiệu lực và KHÔNG xác nhận được nguồn gốc sản phẩm", tone: "bad" },
};

function remaining(end: string | null) {
  if (!end) return null;
  const now = new Date();
  const e = new Date(end);
  let months = (e.getUTCFullYear() - now.getUTCFullYear()) * 12 + (e.getUTCMonth() - now.getUTCMonth());
  if (e.getUTCDate() < now.getUTCDate()) months -= 1;
  if (months <= 0) {
    const days = Math.max(0, Math.ceil((e.getTime() - now.getTime()) / 86_400_000));
    return `${days} ngày`;
  }
  return fmtDuration(months);
}

type ViewOptions = { otpEnabled: boolean };

export function PassportView({ passport: p, privateData, options }: { passport: PublicPassport; privateData: PrivatePassport | null; options?: ViewOptions }) {
  const primary = p.brand.primaryColor;
  const gold = p.brand.secondaryColor;
  const h = HEADLINE[p.state];
  const activated = p.state === "ACTIVE" || p.state === "PENDING_INSTALLATION" || p.state === "EXPIRED" || p.state === "SUSPENDED";
  const start = p.warrantyStartDate ? new Date(p.warrantyStartDate).getTime() : null;
  const end = p.warrantyEndDate ? new Date(p.warrantyEndDate).getTime() : null;
  const progress = start && end ? Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100)) : 0;
  const lastDay = lastCoveredDay(p.warrantyEndDate);
  const care = p.policy?.careInstructions?.split(/\r?\n/).filter(Boolean) ?? DEFAULT_CARE;

  return (
    <main className="min-h-dvh pb-16 text-white" style={{ background: `linear-gradient(180deg, ${primary} 0%, var(--color-navy-975) 55%, var(--color-navy-975) 100%)` }}>
      <div className="mx-auto max-w-md px-4 pt-6 sm:max-w-lg">
        {/* Brand bar */}
        <header className="flex items-center justify-between">
          {p.brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.brand.logoUrl} alt={p.brand.name} className="h-8 w-auto" />
          ) : (
            <div className="text-lg font-bold tracking-[0.3em]" style={{ color: gold }}>{p.brand.name.toUpperCase()}</div>
          )}
          <span className="text-xs font-medium text-white/60">Truy xuất nguồn gốc</span>
        </header>

        {/* Certificate card */}
        <section className="relative mt-6 overflow-hidden rounded-[28px] p-[1px]" style={{ background: `linear-gradient(140deg, ${gold}, ${gold}22 40%, ${gold}88)` }}>
          <div className="relative overflow-hidden rounded-[27px] px-5 pb-6 pt-6" style={{ background: `radial-gradient(120% 70% at 100% 0%, ${primary} 0%, var(--color-navy-925) 65%)` }}>
            <StateBanner tone={h.tone} title={h.title} sub={h.sub} gold={gold} />

            <div className="mt-6">
              <div className="text-xs font-medium text-white/60">Sản phẩm</div>
              <div className="mt-1 text-2xl font-bold leading-tight">{p.product.name}</div>
              {p.product.materialType && <div className="mt-0.5 text-sm text-white/60">{p.product.materialType}</div>}
              {p.product.origin && (
                <div className="mt-2 flex items-start gap-1.5 text-xs text-white/70">
                  <Factory className="mt-0.5 size-3.5 shrink-0" style={{ color: gold }} /> Xuất xứ: {p.product.origin}
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="text-xs font-medium text-white/60">Số chứng nhận</div>
              <div className="mono mt-1 text-xl font-bold" style={{ color: gold }}>{p.code}</div>
            </div>

            {activated && p.state !== "PENDING_INSTALLATION" && start && end && (
              <div className="mt-5">
                <div className="flex justify-between text-xs text-white/60">
                  <span>{fmtDate(p.warrantyStartDate)}</span>
                  <span>{lastDay ? fmtDate(lastDay) : "—"}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${progress}%`, background: p.state === "ACTIVE" ? `linear-gradient(90deg, ${gold}, var(--color-gold-100))` : "var(--color-calm-deep)" }} />
                </div>
                {p.state === "ACTIVE" && (
                  <div className="mt-2 text-right text-xs text-white/70">
                    Còn lại <span className="font-semibold" style={{ color: gold }}>{remaining(p.warrantyEndDate)}</span>
                  </div>
                )}
              </div>
            )}

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              {activated ? (
                <>
                  <Fact icon={<Building2 />} label="Labo chế tác" value={p.authorizedLaboratory ?? "—"} />
                  <Fact icon={<CalendarClock />} label="Ngày kích hoạt" value={fmtDateVN(p.activatedAt)} />
                  <Fact icon={<Hash />} label="Số đơn vị" value={p.unitCount ? `${p.unitCount} răng` : "—"} />
                  <Fact icon={<BadgeCheck />} label="Thương hiệu" value={p.brand.name} />
                </>
              ) : (
                <>
                  <Fact icon={<BadgeCheck />} label="Thương hiệu" value={p.brand.name} />
                  <Fact icon={<Hourglass />} label="Trạng thái" value={p.state === "REVOKED" ? "Đã thu hồi" : "Chưa kích hoạt"} />
                </>
              )}
            </dl>
            {activated && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="text-xs font-medium text-white/60">Bảo hành do labo cung cấp</div>
                <div className="mt-1 grid grid-cols-2 gap-3 text-sm">
                  <div><div className="text-white/60">Thời hạn</div><div className="font-semibold">{fmtDuration(p.durationMonths)}</div></div>
                  <div><div className="text-white/60">Hiệu lực đến hết</div><div className="font-semibold">{lastDay ? fmtDate(lastDay) : "Chờ xác nhận ngày lắp"}</div></div>
                </div>
                {p.authorizedLaboratory && <div className="mt-2 text-xs text-white/60"><Clock className="mr-1 inline size-3" />Bảo hành thuộc trách nhiệm của {p.authorizedLaboratory}. Vtech xác nhận nguồn gốc phôi.</div>}
              </div>
            )}
          </div>
        </section>

        {p.state === "REVOKED" && (
          <div className="mt-5 rounded-2xl border border-bad/40 bg-bad/10 p-4 text-sm text-bad-mist">
            <div className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-5" /> Không sử dụng chứng nhận này</div>
            <p className="mt-2 text-bad-mist/80">
              Mã đã bị Vtech thu hồi (có thể do thẻ bị thất lạc, sao chép hoặc phát hành sai) nên không xác nhận được nguồn gốc. Vui lòng liên hệ phòng khám hoặc hotline thương hiệu để được hỗ trợ.
            </p>
          </div>
        )}

        {p.state === "NOT_ACTIVATED" && (
          <Panel title="Thẻ bảo hành chưa được kích hoạt">
            <p className="text-sm text-white/70">
              Nếu bạn đã được lắp phục hình, vui lòng liên hệ phòng khám để labo kích hoạt mã. Sau khi kích hoạt, bạn có thể quét lại chính mã QR này để xem nguồn gốc phôi và bảo hành của labo (mã không thay đổi).
            </p>
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-sm font-semibold">Bạn là labo?</p>
              <p className="mt-1 text-sm text-white/70">Nhập thông tin bệnh nhân và kích hoạt thẻ này bằng tài khoản labo do Vtech cấp.</p>
              <a
                href={`/lab/activate/${encodeURIComponent(p.code)}`}
                rel="nofollow"
                className="mt-4 flex h-14 items-center justify-center gap-2 rounded-2xl text-base font-bold text-navy-925 shadow-lg transition-opacity hover:opacity-90"
                style={{ background: `linear-gradient(90deg, ${gold}, var(--color-gold-200))` }}
              >
                <QrCode className="size-5" /> Kích hoạt thẻ này
              </a>
            </div>
          </Panel>
        )}

        {/* Private section */}
        {activated && (
          <Panel title="Hồ sơ phục hình của bạn">
            {privateData ? (
              <div className="space-y-4">
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <PrivFact label="Bệnh nhân" value={privateData.patientName} />
                  <PrivFact label="Loại phục hình" value={privateData.restorationType} />
                  <PrivFact label="Phòng khám" value={privateData.clinicName ?? "—"} />
                  <PrivFact label="Bác sĩ" value={privateData.dentistName ?? "—"} />
                  <PrivFact label="Ngày lắp" value={fmtDate(privateData.installationDate)} />
                  <PrivFact label="Vị trí răng" value={privateData.teeth.length ? privateData.teeth.map((t) => t.toothNumber).join(", ") : "—"} />
                </dl>
                {privateData.teeth.length > 0 && (
                  <div className="rounded-2xl bg-white p-3">
                    <ToothChart selected={privateData.teeth.map((t) => t.toothNumber)} readOnly accent={primary} showPrimary={privateData.teeth.some((t) => t.toothNumber > 50)} />
                  </div>
                )}
              </div>
            ) : (
              <VerifyPanel code={p.code} gold={gold} otpEnabled={options?.otpEnabled} />
            )}
          </Panel>
        )}

        {activated && (
          <div className="mt-5 grid gap-3">
            <a
              href={`/api/v1/passports/${encodeURIComponent(p.code)}/certificate`}
              target="_blank"
              className="flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-[15px] font-bold text-navy-925 sm:text-base shadow-lg transition-opacity hover:opacity-90"
              style={{ background: `linear-gradient(90deg, ${gold}, var(--color-gold-200))` }}
            >
              <Download className="size-5" /> TẢI CHỨNG NHẬN NGUỒN GỐC (PDF)
            </a>
          </div>
        )}

        {p.state !== "REVOKED" && (
          <Panel title="Hướng dẫn chăm sóc phục hình">
            <ol className="space-y-2.5 text-sm text-white/80">
              {care.map((c, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-navy-925" style={{ background: gold }}>{i + 1}</span>
                  <span>{c}</span>
                </li>
              ))}
            </ol>
          </Panel>
        )}

        <Panel title="Liên hệ thương hiệu">
          <div className="space-y-2 text-sm text-white/80">
            {p.brand.supportPhone && <a href={`tel:${p.brand.supportPhone}`} className="flex items-center gap-2"><Phone className="size-4" style={{ color: gold }} /> {p.brand.supportPhone}</a>}
            {p.brand.supportEmail && <a href={`mailto:${p.brand.supportEmail}`} className="flex items-center gap-2"><Mail className="size-4" style={{ color: gold }} /> {p.brand.supportEmail}</a>}
            {p.brand.websiteUrl && <a href={p.brand.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2"><Globe className="size-4" style={{ color: gold }} /> {p.brand.websiteUrl.replace(/^https?:\/\//, "")}</a>}
            {activated && <p className="pt-1 text-white/60">Về bảo hành, sửa chữa phục hình: vui lòng liên hệ phòng khám đã lắp hoặc labo chế tác.</p>}
          </div>
        </Panel>

        <p className="mt-8 text-center text-xs leading-relaxed text-white/60">
          Mã QR là định danh chứng nhận nguồn gốc xuất xứ điện tử do Vtech phát hành. Thông tin luôn được xác thực trực tiếp tại trang này.
          <br />© Vtech Dental Supply, {p.brand.name}
        </p>
      </div>
    </main>
  );
}

function StateBanner({ tone, title, sub, gold }: { tone: "ok" | "warn" | "bad" | "muted"; title: string; sub: string; gold: string }) {
  const Icon = tone === "ok" ? ShieldCheck : tone === "bad" ? AlertOctagon : tone === "warn" ? Clock : BadgeCheck;
  const color = tone === "ok" ? "var(--color-ok)" : tone === "bad" ? "var(--color-bad)" : tone === "warn" ? "var(--color-warn)" : "var(--color-calm)";
  return (
    <div className="flex gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl" style={{ background: `color-mix(in srgb, ${color} 12%, transparent)`, color }}>
        <Icon className="size-6" />
      </div>
      <div>
        <div className="text-[15px] font-bold leading-snug tracking-wide" style={{ color: tone === "ok" ? gold : tone === "bad" ? "var(--color-bad-soft)" : "var(--color-white)" }}>{title}</div>
        <div className="mt-0.5 text-xs text-white/70">{sub}</div>
        {tone === "ok" && (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-ok/15 px-2 py-0.5 text-xs font-semibold text-ok-soft">
            <BadgeCheck className="size-3.5" /> Nguồn gốc đã xác thực bởi Vtech
          </div>
        )}
      </div>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-white/60 [&_svg]:size-3.5">{icon} {label}</dt>
      <dd className="mt-1 font-semibold text-white">{value}</dd>
    </div>
  );
}

function PrivFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-white/60">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 rounded-3xl border border-white/10 bg-navy-925/60 p-5">
      <h2 className="mb-4 text-base font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}
