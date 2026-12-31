-- CreateEnum
CREATE TYPE "ClinicAccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "RewardEntryKind" AS ENUM ('EARN', 'REVERSE', 'REDEEM', 'REFUND', 'ADJUST', 'EXPIRE');

-- CreateEnum
CREATE TYPE "RewardClaimSource" AS ENUM ('SCAN', 'ORDER', 'DISPUTE');

-- CreateEnum
CREATE TYPE "RewardClaimStatus" AS ENUM ('ACTIVE', 'REJECTED');

-- CreateEnum
CREATE TYPE "RewardDisputeStatus" AS ENUM ('OPEN', 'UPHELD', 'DISMISSED');

-- CreateEnum
CREATE TYPE "RedemptionStatus" AS ENUM ('PENDING', 'SHIPPING', 'RECEIVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ClinicOrderStatus" AS ENUM ('SENT', 'ACCEPTED', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED', 'REJECTED', 'CANCELLED');

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "clinicAccountId" UUID;

-- CreateTable
CREATE TABLE "ClinicAccount" (
    "id" UUID NOT NULL,
    "clinicName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "phoneEnc" TEXT NOT NULL,
    "phoneHash" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "status" "ClinicAccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "suspendedAt" TIMESTAMP(3),
    "suspendedReason" TEXT,
    "termsAcceptedAt" TIMESTAMP(3) NOT NULL,
    "termsVersion" TEXT NOT NULL,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicSession" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userAgent" TEXT,
    "ip" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastUsedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClinicSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicOtpChallenge" (
    "id" UUID NOT NULL,
    "phoneHash" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClinicOtpChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicScanAttempt" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClinicScanAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardProgram" (
    "brandId" UUID NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "claimFrom" DATE,
    "waitDays" INTEGER NOT NULL DEFAULT 30,
    "expiryMonths" INTEGER,
    "monthlyCap" INTEGER,
    "termsVersion" TEXT NOT NULL DEFAULT '',
    "termsBody" TEXT NOT NULL DEFAULT '',
    "flagScanCount" INTEGER NOT NULL DEFAULT 10,
    "flagScanHours" INTEGER NOT NULL DEFAULT 24,
    "flagClinicNames" INTEGER NOT NULL DEFAULT 3,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardProgram_pkey" PRIMARY KEY ("brandId")
);

-- CreateTable
CREATE TABLE "RewardRule" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "pointsPerTooth" INTEGER NOT NULL,
    "effectiveFrom" DATE NOT NULL,
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RewardRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardClaim" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "warrantyCodeId" UUID NOT NULL,
    "activeCodeId" UUID,
    "restorationCaseId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "laboratoryId" UUID NOT NULL,
    "source" "RewardClaimSource" NOT NULL,
    "status" "RewardClaimStatus" NOT NULL DEFAULT 'ACTIVE',
    "ruleId" UUID NOT NULL,
    "pointsPerTooth" INTEGER NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "claimedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "availableAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "heldAt" TIMESTAMP(3),
    "expiredAt" TIMESTAMP(3),
    "keptPoints" INTEGER,
    "rejectedAt" TIMESTAMP(3),
    "rejectedById" UUID,
    "rejectReason" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardBalance" (
    "accountId" UUID NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardBalance_pkey" PRIMARY KEY ("accountId")
);

-- CreateTable
CREATE TABLE "RewardLedgerEntry" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "kind" "RewardEntryKind" NOT NULL,
    "delta" INTEGER NOT NULL,
    "balanceAfter" INTEGER NOT NULL,
    "claimId" UUID,
    "redemptionId" UUID,
    "ruleId" UUID,
    "pointsPerTooth" INTEGER,
    "unitCount" INTEGER,
    "idempotencyKey" TEXT NOT NULL,
    "reason" TEXT,
    "actorId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RewardLedgerEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardDispute" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "warrantyCodeId" UUID NOT NULL,
    "openKey" TEXT,
    "message" TEXT NOT NULL,
    "status" "RewardDisputeStatus" NOT NULL DEFAULT 'OPEN',
    "resolutionNote" TEXT,
    "resolvedById" UUID,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RewardDispute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardGift" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "pointsCost" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardGift_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardRedemption" (
    "id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "accountId" UUID NOT NULL,
    "giftId" UUID NOT NULL,
    "requestId" UUID NOT NULL,
    "giftName" TEXT NOT NULL,
    "pointsCost" INTEGER NOT NULL,
    "recipientName" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "note" TEXT,
    "status" "RedemptionStatus" NOT NULL DEFAULT 'PENDING',
    "statusNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardRedemptionEvent" (
    "id" UUID NOT NULL,
    "redemptionId" UUID NOT NULL,
    "fromStatus" "RedemptionStatus",
    "toStatus" "RedemptionStatus" NOT NULL,
    "note" TEXT,
    "actorId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RewardRedemptionEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabOrderSetting" (
    "laboratoryId" UUID NOT NULL,
    "acceptsOrders" BOOLEAN NOT NULL DEFAULT false,
    "publicNote" TEXT,
    "consentAt" TIMESTAMP(3),
    "consentById" UUID,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LabOrderSetting_pkey" PRIMARY KEY ("laboratoryId")
);

-- CreateTable
CREATE TABLE "ClinicOrder" (
    "id" UUID NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "accountId" UUID NOT NULL,
    "laboratoryId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "warrantyCodeId" UUID,
    "cardReleasedAt" TIMESTAMP(3),
    "status" "ClinicOrderStatus" NOT NULL DEFAULT 'SENT',
    "restorationType" TEXT NOT NULL,
    "teeth" INTEGER[],
    "shade" TEXT,
    "caseRef" TEXT,
    "dentistName" TEXT,
    "neededBy" DATE,
    "note" TEXT,
    "clinicName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "phoneEnc" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "closeReason" TEXT,
    "receivedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicOrderEvent" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "fromStatus" "ClinicOrderStatus",
    "toStatus" "ClinicOrderStatus" NOT NULL,
    "note" TEXT,
    "actorId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClinicOrderEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemSetting" (
    "key" TEXT NOT NULL,
    "valueEnc" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClinicAccount_phoneHash_key" ON "ClinicAccount"("phoneHash");

-- CreateIndex
CREATE INDEX "ClinicAccount_createdAt_idx" ON "ClinicAccount"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicSession_tokenHash_key" ON "ClinicSession"("tokenHash");

-- CreateIndex
CREATE INDEX "ClinicSession_accountId_idx" ON "ClinicSession"("accountId");

-- CreateIndex
CREATE INDEX "ClinicOtpChallenge_phoneHash_createdAt_idx" ON "ClinicOtpChallenge"("phoneHash", "createdAt");

-- CreateIndex
CREATE INDEX "ClinicScanAttempt_accountId_createdAt_idx" ON "ClinicScanAttempt"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "ClinicScanAttempt_ip_createdAt_idx" ON "ClinicScanAttempt"("ip", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RewardRule_productId_effectiveFrom_key" ON "RewardRule"("productId", "effectiveFrom");

-- CreateIndex
CREATE UNIQUE INDEX "RewardClaim_activeCodeId_key" ON "RewardClaim"("activeCodeId");

-- CreateIndex
CREATE INDEX "RewardClaim_accountId_claimedAt_idx" ON "RewardClaim"("accountId", "claimedAt");

-- CreateIndex
CREATE INDEX "RewardClaim_warrantyCodeId_idx" ON "RewardClaim"("warrantyCodeId");

-- CreateIndex
CREATE INDEX "RewardClaim_restorationCaseId_idx" ON "RewardClaim"("restorationCaseId");

-- CreateIndex
CREATE UNIQUE INDEX "RewardClaim_accountId_warrantyCodeId_key" ON "RewardClaim"("accountId", "warrantyCodeId");

-- CreateIndex
CREATE UNIQUE INDEX "RewardLedgerEntry_idempotencyKey_key" ON "RewardLedgerEntry"("idempotencyKey");

-- CreateIndex
CREATE INDEX "RewardLedgerEntry_accountId_createdAt_idx" ON "RewardLedgerEntry"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "RewardLedgerEntry_claimId_idx" ON "RewardLedgerEntry"("claimId");

-- CreateIndex
CREATE INDEX "RewardLedgerEntry_redemptionId_idx" ON "RewardLedgerEntry"("redemptionId");

-- CreateIndex
CREATE UNIQUE INDEX "RewardDispute_openKey_key" ON "RewardDispute"("openKey");

-- CreateIndex
CREATE INDEX "RewardDispute_status_createdAt_idx" ON "RewardDispute"("status", "createdAt");

-- CreateIndex
CREATE INDEX "RewardDispute_warrantyCodeId_idx" ON "RewardDispute"("warrantyCodeId");

-- CreateIndex
CREATE INDEX "RewardGift_isActive_sortOrder_idx" ON "RewardGift"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "RewardRedemption_number_key" ON "RewardRedemption"("number");

-- CreateIndex
CREATE INDEX "RewardRedemption_status_createdAt_idx" ON "RewardRedemption"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RewardRedemption_accountId_requestId_key" ON "RewardRedemption"("accountId", "requestId");

-- CreateIndex
CREATE INDEX "RewardRedemptionEvent_redemptionId_createdAt_idx" ON "RewardRedemptionEvent"("redemptionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicOrder_orderNumber_key" ON "ClinicOrder"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicOrder_warrantyCodeId_key" ON "ClinicOrder"("warrantyCodeId");

-- CreateIndex
CREATE INDEX "ClinicOrder_accountId_createdAt_idx" ON "ClinicOrder"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "ClinicOrder_laboratoryId_status_createdAt_idx" ON "ClinicOrder"("laboratoryId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "ClinicOrderEvent_orderId_createdAt_idx" ON "ClinicOrderEvent"("orderId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_clinicAccountId_createdAt_idx" ON "AuditLog"("clinicAccountId", "createdAt");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_clinicAccountId_fkey" FOREIGN KEY ("clinicAccountId") REFERENCES "ClinicAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicSession" ADD CONSTRAINT "ClinicSession_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicScanAttempt" ADD CONSTRAINT "ClinicScanAttempt_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardProgram" ADD CONSTRAINT "RewardProgram_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRule" ADD CONSTRAINT "RewardRule_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_warrantyCodeId_fkey" FOREIGN KEY ("warrantyCodeId") REFERENCES "WarrantyCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_restorationCaseId_fkey" FOREIGN KEY ("restorationCaseId") REFERENCES "RestorationCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_laboratoryId_fkey" FOREIGN KEY ("laboratoryId") REFERENCES "Laboratory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "RewardRule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardBalance" ADD CONSTRAINT "RewardBalance_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "RewardClaim"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardLedgerEntry" ADD CONSTRAINT "RewardLedgerEntry_redemptionId_fkey" FOREIGN KEY ("redemptionId") REFERENCES "RewardRedemption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardDispute" ADD CONSTRAINT "RewardDispute_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardDispute" ADD CONSTRAINT "RewardDispute_warrantyCodeId_fkey" FOREIGN KEY ("warrantyCodeId") REFERENCES "WarrantyCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemption" ADD CONSTRAINT "RewardRedemption_giftId_fkey" FOREIGN KEY ("giftId") REFERENCES "RewardGift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardRedemptionEvent" ADD CONSTRAINT "RewardRedemptionEvent_redemptionId_fkey" FOREIGN KEY ("redemptionId") REFERENCES "RewardRedemption"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabOrderSetting" ADD CONSTRAINT "LabOrderSetting_laboratoryId_fkey" FOREIGN KEY ("laboratoryId") REFERENCES "Laboratory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicOrder" ADD CONSTRAINT "ClinicOrder_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "ClinicAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicOrder" ADD CONSTRAINT "ClinicOrder_laboratoryId_fkey" FOREIGN KEY ("laboratoryId") REFERENCES "Laboratory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicOrder" ADD CONSTRAINT "ClinicOrder_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicOrder" ADD CONSTRAINT "ClinicOrder_warrantyCodeId_fkey" FOREIGN KEY ("warrantyCodeId") REFERENCES "WarrantyCode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicOrderEvent" ADD CONSTRAINT "ClinicOrderEvent_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ClinicOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- A claim is in force only for its own card, and never once rejected (activeCodeId is UNIQUE: one claim in force per card).
ALTER TABLE "RewardClaim" ADD CONSTRAINT "RewardClaim_active_code" CHECK (
  ("status" = 'ACTIVE' AND "activeCodeId" IS NOT NULL AND "activeCodeId" = "warrantyCodeId")
  OR ("status" = 'REJECTED' AND "activeCodeId" IS NULL));
ALTER TABLE "RewardRule" ADD CONSTRAINT "RewardRule_points_nonnegative" CHECK ("pointsPerTooth" >= 0);
-- Gifts can never be oversold (second guard behind the conditional UPDATE in the redemption transaction).
ALTER TABLE "RewardGift" ADD CONSTRAINT "RewardGift_stock_nonnegative" CHECK ("stock" >= 0);
ALTER TABLE "RewardGift" ADD CONSTRAINT "RewardGift_cost_positive" CHECK ("pointsCost" > 0);

-- The points ledger is append-only: mistakes are corrected with a new entry.
CREATE FUNCTION "reward_ledger_append_only"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'RewardLedgerEntry is append-only';
END $$;
CREATE TRIGGER "RewardLedgerEntry_append_only" BEFORE UPDATE OR DELETE ON "RewardLedgerEntry"
  FOR EACH ROW EXECUTE FUNCTION "reward_ledger_append_only"();
