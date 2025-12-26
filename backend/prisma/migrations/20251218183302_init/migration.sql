-- AlterTable
ALTER TABLE "Tasker" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "internalNotes" TEXT,
ADD COLUMN     "isApproved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "rejectedReason" TEXT;
