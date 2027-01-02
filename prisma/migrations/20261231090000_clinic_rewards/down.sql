-- Manual rollback of 20261231090000_clinic_rewards. Prisma never runs this file.
-- The previous app version works with these tables in place, so rolling the app back does NOT need this script.
-- Running it DELETES every clinic account, point, gift and order. Take a pg_dump first.
BEGIN;
DROP TRIGGER IF EXISTS "RewardLedgerEntry_append_only" ON "RewardLedgerEntry";

-- DropForeignKey
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_clinicAccountId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicSession" DROP CONSTRAINT "ClinicSession_accountId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicScanAttempt" DROP CONSTRAINT "ClinicScanAttempt_accountId_fkey";

-- DropForeignKey
ALTER TABLE "RewardProgram" DROP CONSTRAINT "RewardProgram_brandId_fkey";

-- DropForeignKey
ALTER TABLE "RewardRule" DROP CONSTRAINT "RewardRule_productId_fkey";

-- DropForeignKey
ALTER TABLE "RewardClaim" DROP CONSTRAINT "RewardClaim_accountId_fkey";

-- DropForeignKey
ALTER TABLE "RewardClaim" DROP CONSTRAINT "RewardClaim_warrantyCodeId_fkey";

-- DropForeignKey
ALTER TABLE "RewardClaim" DROP CONSTRAINT "RewardClaim_restorationCaseId_fkey";

-- DropForeignKey
ALTER TABLE "RewardClaim" DROP CONSTRAINT "RewardClaim_productId_fkey";

-- DropForeignKey
ALTER TABLE "RewardClaim" DROP CONSTRAINT "RewardClaim_laboratoryId_fkey";

-- DropForeignKey
ALTER TABLE "RewardClaim" DROP CONSTRAINT "RewardClaim_ruleId_fkey";

-- DropForeignKey
ALTER TABLE "RewardBalance" DROP CONSTRAINT "RewardBalance_accountId_fkey";

-- DropForeignKey
ALTER TABLE "RewardLedgerEntry" DROP CONSTRAINT "RewardLedgerEntry_accountId_fkey";

-- DropForeignKey
ALTER TABLE "RewardLedgerEntry" DROP CONSTRAINT "RewardLedgerEntry_claimId_fkey";

-- DropForeignKey
ALTER TABLE "RewardLedgerEntry" DROP CONSTRAINT "RewardLedgerEntry_redemptionId_fkey";

-- DropForeignKey
ALTER TABLE "RewardDispute" DROP CONSTRAINT "RewardDispute_accountId_fkey";

-- DropForeignKey
ALTER TABLE "RewardDispute" DROP CONSTRAINT "RewardDispute_warrantyCodeId_fkey";

-- DropForeignKey
ALTER TABLE "RewardRedemption" DROP CONSTRAINT "RewardRedemption_accountId_fkey";

-- DropForeignKey
ALTER TABLE "RewardRedemption" DROP CONSTRAINT "RewardRedemption_giftId_fkey";

-- DropForeignKey
ALTER TABLE "RewardRedemptionEvent" DROP CONSTRAINT "RewardRedemptionEvent_redemptionId_fkey";

-- DropForeignKey
ALTER TABLE "LabOrderSetting" DROP CONSTRAINT "LabOrderSetting_laboratoryId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicOrder" DROP CONSTRAINT "ClinicOrder_accountId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicOrder" DROP CONSTRAINT "ClinicOrder_laboratoryId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicOrder" DROP CONSTRAINT "ClinicOrder_productId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicOrder" DROP CONSTRAINT "ClinicOrder_warrantyCodeId_fkey";

-- DropForeignKey
ALTER TABLE "ClinicOrderEvent" DROP CONSTRAINT "ClinicOrderEvent_orderId_fkey";

-- DropIndex
DROP INDEX "AuditLog_clinicAccountId_createdAt_idx";

-- AlterTable
ALTER TABLE "AuditLog" DROP COLUMN "clinicAccountId";

-- DropTable
DROP TABLE "ClinicAccount";

-- DropTable
DROP TABLE "ClinicSession";

-- DropTable
DROP TABLE "ClinicOtpChallenge";

-- DropTable
DROP TABLE "ClinicScanAttempt";

-- DropTable
DROP TABLE "RewardProgram";

-- DropTable
DROP TABLE "RewardRule";

-- DropTable
DROP TABLE "RewardClaim";

-- DropTable
DROP TABLE "RewardBalance";

-- DropTable
DROP TABLE "RewardLedgerEntry";

-- DropTable
DROP TABLE "RewardDispute";

-- DropTable
DROP TABLE "RewardGift";

-- DropTable
DROP TABLE "RewardRedemption";

-- DropTable
DROP TABLE "RewardRedemptionEvent";

-- DropTable
DROP TABLE "LabOrderSetting";

-- DropTable
DROP TABLE "ClinicOrder";

-- DropTable
DROP TABLE "ClinicOrderEvent";

-- DropTable
DROP TABLE "SystemSetting";

-- DropEnum
DROP TYPE "ClinicAccountStatus";

-- DropEnum
DROP TYPE "RewardEntryKind";

-- DropEnum
DROP TYPE "RewardClaimSource";

-- DropEnum
DROP TYPE "RewardClaimStatus";

-- DropEnum
DROP TYPE "RewardDisputeStatus";

-- DropEnum
DROP TYPE "RedemptionStatus";

-- DropEnum
DROP TYPE "ClinicOrderStatus";


DROP FUNCTION IF EXISTS "reward_ledger_append_only"();
DELETE FROM "_prisma_migrations" WHERE migration_name = '20261231090000_clinic_rewards';
COMMIT;
