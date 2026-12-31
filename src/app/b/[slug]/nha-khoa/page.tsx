import { clinicPublicMetadata, renderClinicPublic } from "@/components/clinic-public";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return clinicPublicMetadata((await params).slug);
}
export default async function Page({ params }: Props) {
  return renderClinicPublic((await params).slug);
}
