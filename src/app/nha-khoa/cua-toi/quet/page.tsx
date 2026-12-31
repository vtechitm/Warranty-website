import { requireClinic } from "@/server/auth/clinic-session";
import { ScanCard } from "./scan-card";

export const metadata = { title: "Quét thẻ" };

export default async function ScanPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  await requireClinic();
  const { code } = await searchParams;
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold">Quét thẻ</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Quét QR trên thẻ bảo hành đã được labo kích hoạt, hoặc nhập mã in trên thẻ.</p>
      <ScanCard initialCode={code?.slice(0, 40)} />
    </div>
  );
}
