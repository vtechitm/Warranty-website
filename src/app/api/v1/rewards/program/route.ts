import { api } from "@/server/http/handler";
import { getProgramSettings, updateProgram } from "@/server/services/reward-admin";
import { rewardProgramSchema } from "@/server/validation";

export const GET = api({ auth: "required", permission: "rewards:read" }, ({ actor }) => getProgramSettings(actor));
export const PUT = api({ auth: "required", permission: "rewards:manage" }, async ({ actor, body }) => updateProgram(actor, await body(rewardProgramSchema)));
