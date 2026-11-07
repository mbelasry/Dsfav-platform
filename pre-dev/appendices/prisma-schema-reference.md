📁 apps/api-nestjs/prisma/schema.prisma (Full PostgreSQL Schema)

// apps/api-nestjs/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  NURSE
  NEPHROLOGIST
  INTERN
  ADMIN
}

enum FistulaType {
  RADIO_CEPHALIC
  BRACHIO_CEPHALIC
  BRACHIO_BASILIC
}

enum AlertStatus {
  NORMAL
  UNUSUAL_EVOLUTION
  REJECTED_QUALITY
}

model User {
  id           String         @id @default(uuid())
  email        String         @unique
  passwordHash String
  fullName     String
  role         UserRole       @default(NURSE)
  measurements Measurement[]
  benchLogs    BenchSession[]
  createdAt    DateTime       @default(now())
}

model PatientPseudo {
  id             String        @id @default(uuid())
  idPseudo       String        @unique // e.g., PT-CAS-8841 (FC1 Pseudonymization)
  fistulaType    FistulaType   @default(RADIO_CEPHALIC)
  armSide        String        @default("LEFT")
  baselineVector Json?         // { rms_mean, rms_std, stenosis_ratio_mean, stenosis_ratio_std, threshold_sigma }
  baselineLocked Boolean       @default(false)
  measurements   Measurement[]
  createdAt      DateTime      @default(now())

  @@index([idPseudo])
}

model Device {
  id                   String        @id @default(uuid())
  serialNumber         String        @unique // e.g., DSFAV-UNIT-01
  macAddress           String        @unique
  calibrationOffsetRms Float         @default(0.0) // FP5 Inter-device consistency
  lastBatteryPct       Int           @default(100) // FC3 / UC13
  lastSeenAt           DateTime      @default(now())
  measurements         Measurement[]
}

model Measurement {
  id                     String         @id @default(uuid())
  patientId              String
  patient                PatientPseudo  @relation(fields: [patientId], references: [id])
  deviceSerial           String
  device                 Device         @relation(fields: [deviceSerial], references: [serialNumber])
  operatorId             String
  operator               User           @relation(fields: [operatorId], references: [id])
  durationSec            Float          // 20 to 30s (FP1)
  avgPressureKpa         Float          // UC2 Contact Pressure
  pressureCompliant      Boolean        @default(true)
  artifactRatioPct       Float          // UC4 LIS2DW12 Arm Motion %
  rmsValue               Float          // UC6 Time-domain energy
  peakAmplitude          Float          // UC6 Amplitude
  dominantFreqHz         Float          // UC6 Welch FFT peak
  highLowEnergyRatio     Float          // UC6 100-350Hz / 20-80Hz ratio
  baselineDeviationScore Float          // UC7 Ecart vs personal baseline
  alertStatus            AlertStatus    @default(NORMAL) // UC9
  rawSignalUri           String?
  spectrogramJson        Json?
  benchSession           BenchSession?
  recordedAt             DateTime       @default(now())

  @@index([patientId, recordedAt(sort: Desc)])
}

model BenchSession {
  id               String      @id @default(uuid())
  internId         String
  intern           User        @relation(fields: [internId], references: [id])
  measurementId    String      @unique
  measurement      Measurement @relation(fields: [measurementId], references: [id])
  pumpFlowMlMin    Float       // UC10 e.g., 450 mL/min
  clampStenosisPct Int         // UC10: 0, 30, 50, 75%
  perceivedThrill  String      // UC11 Intern palpation note
  concordanceScore Float       // UC11 0-100% agreement
  internNotes      String?
  createdAt        DateTime    @default(now())
}


