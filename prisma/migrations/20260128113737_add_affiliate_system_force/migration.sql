/*
  Warnings:

  - The required column `referral_code` was added to the `User` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "investor_id" TEXT NOT NULL,
    "kycStatus" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "referral_code" TEXT NOT NULL,
    "referred_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "User_referred_by_id_fkey" FOREIGN KEY ("referred_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("created_at", "email", "id", "investor_id", "kycStatus", "password_hash", "twoFactorEnabled", "updated_at", "username") SELECT "created_at", "email", "id", "investor_id", "kycStatus", "password_hash", "twoFactorEnabled", "updated_at", "username" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_investor_id_key" ON "User"("investor_id");
CREATE UNIQUE INDEX "User_referral_code_key" ON "User"("referral_code");
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_username_idx" ON "User"("username");
CREATE INDEX "User_investor_id_idx" ON "User"("investor_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
