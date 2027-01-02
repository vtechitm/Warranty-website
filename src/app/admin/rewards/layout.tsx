import { requireActor } from "@/server/auth/session";
import { rewardOverview } from "@/server/services/reward-admin";
import { Alert } from "@/components/ui/field";
import { RewardTabs } from "./reward-tabs";

export default async function RewardsLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor(["SUPER_ADMIN"]);
  const o = await rewardOverview(actor);
  return (
    <div className="space-y-6">
      <RewardTabs counts={{ redemptions: o.openRedemptions, disputes: o.openDisputes }} />
      {!o.enabled && <Alert tone="amber">Chương trình đang <b>tắt</b>: nha khoa và labo không thấy và không dùng được tính năng này.</Alert>}
      {o.enabled && !o.otp.real && (
        <Alert tone="red">
          {o.otp.ready ? "Mã đăng nhập đang ở chế độ thử (in ra nhật ký máy chủ), chưa gửi tin nhắn thật." : "Chưa cấu hình kênh gửi mã đăng nhập (CLINIC_OTP_PROVIDER và các biến ZALO_…). Nha khoa chưa đăng nhập được."}
        </Alert>
      )}
      {children}
    </div>
  );
}
