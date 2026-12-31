import { api } from "@/server/http/handler";
import { getOrderSetting, updateOrderSetting } from "@/server/services/clinic-orders";
import { labOrderSettingSchema } from "@/server/validation";

export const GET = api({ auth: "required", permission: "clinic-orders:handle" }, ({ actor }) => getOrderSetting(actor));
export const PUT = api({ auth: "required", permission: "clinic-orders:settings" }, async ({ actor, body }) => updateOrderSetting(actor, await body(labOrderSettingSchema)));
