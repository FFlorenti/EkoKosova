CREATE TYPE "UserRole" AS ENUM ('User', 'Admin');

CREATE TYPE "PollutionType" AS ENUM ('Air', 'Water', 'Soil', 'Waste', 'Noise');

CREATE TYPE "ReportStatus" AS ENUM ('Submitted', 'UnderReview', 'Verified', 'Resolved', 'Rejected');

CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'User',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PollutionReport" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" VARCHAR(2000) NOT NULL,
    "type" "PollutionType" NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'Submitted',
    "municipality" VARCHAR(60) NOT NULL,
    "address" VARCHAR(255) NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PollutionReport_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ReportImage" (
    "id" UUID NOT NULL,
    "reportId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "ReportImage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ContactMessage" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "subject" VARCHAR(150) NOT NULL,
    "message" VARCHAR(2000) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE INDEX "PollutionReport_status_createdAt_idx" ON "PollutionReport"("status", "createdAt");

CREATE INDEX "PollutionReport_municipality_idx" ON "PollutionReport"("municipality");

CREATE INDEX "PollutionReport_type_idx" ON "PollutionReport"("type");

CREATE INDEX "PollutionReport_userId_idx" ON "PollutionReport"("userId");

CREATE INDEX "ReportImage_reportId_idx" ON "ReportImage"("reportId");

ALTER TABLE "PollutionReport" ADD CONSTRAINT "PollutionReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ReportImage" ADD CONSTRAINT "ReportImage_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "PollutionReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
