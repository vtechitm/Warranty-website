import { clinicPublicMetadata, renderClinicPublic } from "@/components/clinic-public";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return clinicPublicMetadata();
}
export default function Page() {
  return renderClinicPublic();
}
