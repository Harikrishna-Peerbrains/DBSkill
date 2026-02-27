/*
  Warnings:

  - You are about to drop the `UserAadhar` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "OtpRequest" DROP CONSTRAINT "OtpRequest_aadharNumber_fkey";

-- DropTable
DROP TABLE "UserAadhar";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "aadharNumber" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_aadharNumber_key" ON "User"("aadharNumber");
