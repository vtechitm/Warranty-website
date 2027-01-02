import { api } from "@/server/http/handler";
import { orderOptions } from "@/server/services/clinic-orders";

export const GET = api({ auth: "clinic" }, () => orderOptions());
