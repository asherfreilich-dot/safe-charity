-- CreateTable
CREATE TABLE "Jackpot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "currentAmount" REAL NOT NULL,
    "baseAmount" REAL NOT NULL,
    "growthPerDonation" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
