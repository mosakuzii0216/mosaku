-- CreateTable
CREATE TABLE "letter_deliveries" (
    "id" TEXT NOT NULL,
    "letter_id" TEXT NOT NULL,
    "day" VARCHAR(10) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "letter_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "letter_deliveries_user_id_letter_id_key" ON "letter_deliveries"("user_id", "letter_id");

-- CreateIndex
CREATE UNIQUE INDEX "letter_deliveries_user_id_day_key" ON "letter_deliveries"("user_id", "day");

-- AddForeignKey
ALTER TABLE "letter_deliveries" ADD CONSTRAINT "letter_deliveries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
