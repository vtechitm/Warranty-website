import { api } from "@/server/http/handler";
import { claimCard } from "@/server/services/reward-claims";
import { cardCodeSchema } from "@/server/validation";

export const POST = api({ auth: "clinic" }, async ({ clinic, body }) => claimCard(clinic, (await body(cardCodeSchema)).code));
