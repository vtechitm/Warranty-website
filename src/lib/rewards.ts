import type { ClinicOrderStatus, RedemptionStatus, RewardDisputeStatus, RewardEntryKind } from "@prisma/client";

/** Vietnamese labels of the clinic rewards programme, shared by the clinic area, the lab portal and the admin. */
export const CLINIC_ORDER_STATUS: Record<ClinicOrderStatus, string> = {
  SENT: "Đã gửi", ACCEPTED: "Labo đã nhận", IN_PROGRESS: "Đang làm", DELIVERED: "Đã giao", COMPLETED: "Hoàn thành", REJECTED: "Từ chối", CANCELLED: "Đã hủy",
};
export const REDEMPTION_STATUS: Record<RedemptionStatus, string> = { PENDING: "Chờ duyệt", SHIPPING: "Đang giao", RECEIVED: "Đã nhận", CANCELLED: "Đã hủy" };
export const DISPUTE_STATUS: Record<RewardDisputeStatus, string> = { OPEN: "Chờ xử lý", UPHELD: "Chấp nhận", DISMISSED: "Không chấp nhận" };
export const REWARD_ENTRY_KIND: Record<RewardEntryKind, string> = { EARN: "Cộng điểm", REVERSE: "Đảo điểm", REDEEM: "Đổi quà", REFUND: "Hoàn điểm", ADJUST: "Điều chỉnh", EXPIRE: "Hết hạn" };

export type Tone = "ok" | "wait" | "bad" | "off";
export const ORDER_TONE: Record<ClinicOrderStatus, Tone> = { SENT: "wait", ACCEPTED: "wait", IN_PROGRESS: "wait", DELIVERED: "wait", COMPLETED: "ok", REJECTED: "bad", CANCELLED: "off" };
export const REDEMPTION_TONE: Record<RedemptionStatus, Tone> = { PENDING: "wait", SHIPPING: "wait", RECEIVED: "ok", CANCELLED: "off" };

const nf = new Intl.NumberFormat("vi-VN");
export const fmtPoints = (n: number) => `${nf.format(n)} điểm`;
export const fmtDelta = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${nf.format(Math.abs(n))}`;
