-- Migration: Add poster_url column to jobs table
-- Date: 2026-03-08
-- Description: Adds poster_url field to support job poster image uploads

ALTER TABLE jobs ADD COLUMN IF NOT EXISTS poster_url TEXT;

-- Optional: Add comment for documentation
COMMENT ON COLUMN jobs.poster_url IS 'URL of the uploaded job poster image';
