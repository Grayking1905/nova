ALTER TABLE "User" ADD COLUMN "emailVerifiedAt" TIMESTAMP(3);

CREATE TABLE "EmailAction" (
    "userId" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "EmailAction_pkey" PRIMARY KEY ("userId", "purpose")
);

CREATE UNIQUE INDEX "EmailAction_tokenHash_key" ON "EmailAction"("tokenHash");
CREATE INDEX "EmailAction_expiresAt_idx" ON "EmailAction"("expiresAt");
ALTER TABLE "EmailAction" ADD CONSTRAINT "EmailAction_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
