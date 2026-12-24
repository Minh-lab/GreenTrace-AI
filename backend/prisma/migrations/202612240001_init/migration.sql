-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "orgMsp" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "unitName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BatchDetail" (
    "batchId" TEXT NOT NULL,
    "vegetableType" TEXT NOT NULL,
    "originLocation" TEXT NOT NULL,
    "sowingDate" TEXT NOT NULL,
    "fertilizerLog" TEXT NOT NULL,
    "pesticideWaitDays" INTEGER NOT NULL,
    "notes" TEXT NOT NULL,
    "gardenImageCid" TEXT NOT NULL,
    "cultivationHash" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BatchDetail_pkey" PRIMARY KEY ("batchId")
);

-- CreateTable
CREATE TABLE "BatchEventDetail" (
    "id" SERIAL NOT NULL,
    "batchId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "payloadJson" JSONB NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "createdByUnitId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BatchEventDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityInspectionDetail" (
    "id" SERIAL NOT NULL,
    "batchId" TEXT NOT NULL,
    "aiGrade" TEXT NOT NULL,
    "finalGrade" TEXT NOT NULL,
    "qualityScore" DOUBLE PRECISION NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "probabilitiesJson" JSONB NOT NULL,
    "modelName" TEXT NOT NULL,
    "modelVersion" TEXT NOT NULL,
    "weightsSha256" TEXT NOT NULL,
    "imageCid" TEXT NOT NULL,
    "gradcamCid" TEXT NOT NULL,
    "isOverridden" BOOLEAN NOT NULL,
    "overrideReason" TEXT,
    "detailHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QualityInspectionDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CertificateDetail" (
    "id" SERIAL NOT NULL,
    "batchId" TEXT NOT NULL,
    "certType" TEXT NOT NULL,
    "certNumber" TEXT NOT NULL,
    "validUntil" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "pdfCid" TEXT NOT NULL,
    "certHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CertificateDetail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_unitId_key" ON "User"("unitId");

-- CreateIndex
CREATE UNIQUE INDEX "QualityInspectionDetail_batchId_key" ON "QualityInspectionDetail"("batchId");

-- CreateIndex
CREATE UNIQUE INDEX "CertificateDetail_batchId_certNumber_key" ON "CertificateDetail"("batchId", "certNumber");

-- AddForeignKey
ALTER TABLE "BatchEventDetail" ADD CONSTRAINT "BatchEventDetail_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchDetail"("batchId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityInspectionDetail" ADD CONSTRAINT "QualityInspectionDetail_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchDetail"("batchId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificateDetail" ADD CONSTRAINT "CertificateDetail_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchDetail"("batchId") ON DELETE RESTRICT ON UPDATE CASCADE;
