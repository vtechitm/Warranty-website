import { api } from "@/server/http/handler";
import { checkCard } from "@/server/services/reward-claims";
import { cardCodeSchema } from "@/server/validation";

/** POST (not GET) so scanned codes stay out of URLs and logs. */
export const POST = api({ auth: "clinic" }, async ({ clinic, body }) => checkCard(clinic, (await body(cardCodeSchema)).code));
