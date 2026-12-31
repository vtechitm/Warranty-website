import { requireClinic } from "@/server/auth/clinic-session";
import { clinicProfile } from "@/server/services/clinic-accounts";
import { fmtDateTimeVN } from "@/lib/format";
import { FormDialog } from "@/components/form-dialog";

export const metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const { clinic } = await requireClinic();
  const me = await clinicProfile(clinic);
  const rows = [["Tên nha khoa", me.clinicName], ["Người liên hệ", me.contactName], ["Địa chỉ nhận quà", me.address], ["Số điện thoại đăng nhập", me.phone], ["Điều khoản đã đồng ý", `Phiên bản ${me.termsVersion}, ${fmtDateTimeVN(me.termsAcceptedAt)}`]];
  return (
    <div className="mx-auto max-w-lg space-y-5">
      <h1 className="text-2xl font-bold">Tài khoản</h1>
      <section className="card p-5">
        <dl className="space-y-4 text-sm">{rows.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}</dl>
      </section>
      <FormDialog
        trigger="Sửa thông tin" title="Sửa thông tin nha khoa" endpoint="/clinic/me" method="PATCH"
        fields={[
          { name: "clinicName", label: "Tên nha khoa", required: true, defaultValue: me.clinicName },
          { name: "contactName", label: "Người liên hệ", required: true, defaultValue: me.contactName },
          { name: "address", label: "Địa chỉ nhận quà", required: true, defaultValue: me.address },
        ]}
      />
      <p className="text-sm text-muted">Muốn đổi số điện thoại đăng nhập, vui lòng liên hệ Vtech. <a className="underline" href="/nha-khoa/dieu-khoan">Điều khoản chương trình</a></p>
    </div>
  );
}
