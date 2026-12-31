/**
 * Adds a Ceramill brand to the E2E demo data: one product, Labo Răng Sứ Sài Gòn authorized with 100 tooth units,
 * six cards, the first one already activated (3 teeth) under another clinic's name. The rewards programme is left off.
 */
import { prisma } from "../src/server/db";
import type { Actor } from "../src/server/auth/permissions";
import { activateWarranty } from "../src/server/services/activation";
import { allocateUnits } from "../src/server/services/units";
import { createAndGenerateBatch } from "../src/server/services/warranty-codes";

async function main() {
  if (!/\/\w*e2e/.test(new URL(process.env.DATABASE_URL!).pathname)) throw new Error("Only for the E2E database");
  const actorOf = async (email: string): Promise<Actor> => {
    const u = await prisma.user.findUniqueOrThrow({ where: { email } });
    return { userId: u.id, role: u.role, name: u.name, email: u.email, laboratoryId: u.laboratoryId, clinicId: null, brandIds: [], sessionId: "seed" };
  };
  const admin = await actorOf((await prisma.user.findFirstOrThrow({ where: { role: "SUPER_ADMIN" } })).email);
  const lab = await actorOf("lab-a@vtech.local");
  const brand = await prisma.brand.create({ data: { name: "Ceramill", slug: "ceramill", codePrefix: "CE", primaryColor: "#17324d" } });
  const product = await prisma.product.create({ data: { brandId: brand.id, sku: "ZOLID", name: "Zolid Gen-X", materialType: "Zirconia", policies: { create: { version: 1, durationMonths: 120 } } } });
  await prisma.laboratoryBrand.create({ data: { laboratoryId: lab.laboratoryId!, brandId: brand.id } });
  await allocateUnits(admin, { laboratoryId: lab.laboratoryId!, productId: product.id, units: 100, kind: "ALLOCATION", reference: "HD-E2E-CE", note: null });
  const batch = await createAndGenerateBatch(admin, { productId: product.id, quantity: 6, notes: null });
  const first = await prisma.warrantyCode.findFirstOrThrow({ where: { batchId: batch.id }, orderBy: { serial: "asc" } });
  const day = (n: number) => new Date(new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10));
  await activateWarranty(lab, first.code, {
    patient: { fullName: "Bệnh Nhân Bí Mật", phone: "0933444555", birthYear: null, externalRef: null, consent: true },
    clinic: { clinicId: null, name: "Phòng khám Tên Khác", dentistName: "BS. Khác", phone: "0288888888" },
    restoration: { restorationType: "Mão đơn (Crown)", units: 3, teeth: [], completionDate: day(3), installationDate: null, warrantyMonths: 60, materialLotNumber: "LOT-E2E", notes: null },
  });
}
main().then(() => prisma.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
