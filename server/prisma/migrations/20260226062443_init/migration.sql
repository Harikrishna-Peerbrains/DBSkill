-- CreateTable
CREATE TABLE "UserAadhar" (
    "id" TEXT NOT NULL,
    "aadharNumber" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserAadhar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserAadhar_aadharNumber_key" ON "UserAadhar"("aadharNumber");
