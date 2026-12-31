import { api } from "@/server/http/handler";
import { requestClinicOtp } from "@/server/services/clinic-accounts";
import { clinicOtpSchema } from "@/server/validation";

/** POST /api/v1/clinic/auth/otp — sends a sign-in code to a phone number. */
export const POST = api({ auth: "none" }, async ({ body, ip, userAgent }) => requestClinicOtp((await body(clinicOtpSchema)).phone, { ip, userAgent }));
