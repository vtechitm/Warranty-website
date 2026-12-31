import { api } from "@/server/http/handler";
import { clinicProfile, updateClinicProfile } from "@/server/services/clinic-accounts";
import { clinicProfileSchema } from "@/server/validation";

export const GET = api({ auth: "clinic" }, ({ clinic }) => clinicProfile(clinic));
export const PATCH = api({ auth: "clinic" }, async ({ clinic, body }) => updateClinicProfile(clinic, await body(clinicProfileSchema)));
