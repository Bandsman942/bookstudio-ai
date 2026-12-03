-- Additive registry metadata; no content rewrite, binary promotion or scan bypass.
ALTER TABLE "source_security_records"
 ADD COLUMN "editorial_title" VARCHAR(180),
 ADD COLUMN "alt_text" VARCHAR(500),
 ADD COLUMN "credit" VARCHAR(300),
 ADD COLUMN "media_revision" INTEGER NOT NULL DEFAULT 0;
